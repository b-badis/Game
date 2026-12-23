#!/usr/bin/env python3
"""Voix arabes (www/voice/ar/*.ogg) à partir de js/data-ar.js. Pour chaque phrase, plusieurs prises sont notées puis la meilleure est gardée :
 - consonnes : transcription Whisper turbo comparée au texte ; - voyelles : phonèmes (Allosaurus) comparés aux signes de vocalisation.
Usage : build_voices_ar.py <dossier> part nb [ids séparés par des virgules]
<dossier> contient supertonic-3, whisper-turbo (paquets sherpa-onnx). Nécessite sherpa-onnx==1.13.8, allosaurus, ffmpeg, node."""
import json, os, re, subprocess, sys, unicodedata
import numpy as np, sherpa_onnx as so, soundfile as sf
W = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app/src/main/assets/www'))
D = sys.argv[1].rstrip('/') + '/'; part, parts = int(sys.argv[2]), int(sys.argv[3]); only = sys.argv[4].split(',') if len(sys.argv) > 4 else None
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from phon import phones
V = json.loads(subprocess.check_output(['node', '-e', f"require('{W}/js/data.js');require('{W}/js/data-ar.js');console.log(JSON.stringify(DATA.AR.VOICE))"]))
S, R = D + 'sherpa-onnx-supertonic-3-tts-int8-2026-05-11/', D + 'sherpa-onnx-whisper-turbo/turbo-'
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=S + 'duration_predictor.int8.onnx',
    text_encoder=S + 'text_encoder.int8.onnx', vector_estimator=S + 'vector_estimator.int8.onnx', vocoder=S + 'vocoder.int8.onnx', tts_json=S + 'tts.json', unicode_indexer=S + 'unicode_indexer.bin', voice_style=S + 'voice.bin'))))
rec = so.OfflineRecognizer.from_whisper(encoder=R + 'encoder.int8.onnx', decoder=R + 'decoder.int8.onnx', tokens=R + 'tokens.txt', language='ar', num_threads=1, tail_paddings=800)

def norm(s):
    s = re.sub(r'\d+', lambda m: ' ' + V['n' + str(int(m[0]))] if int(m[0]) <= 30 else m[0], s.replace('+', ' زائد ').replace('-', ' ناقص '))
    s = ''.join(c for c in unicodedata.normalize('NFKD', s) if not unicodedata.combining(c))
    return re.sub(r'[^\u0621-\u064a?]', '', re.sub('[أإآٱ]', 'ا', s).replace('ى', 'ي').replace('ؤ', 'و').replace('ئ', 'ي').replace('ـ', '').replace('ة', 'ه').replace('ء', ''))
def dist(a, b):  # « ? » = lettre rare que le décodeur ne sait pas afficher : compte comme juste
    p = [0]
    for c in b: p.append(p[-1] + (c != '?'))
    for x in a:
        q = [p[0] + 1]
        for j, y in enumerate(b): q.append(min(p[j] + (x != y and y != '?'), p[j + 1] + 1, q[j] + (y != '?')))
        p = q
    return p[-1]
sim = lambda a, b: 1 - dist(a, b) / max(1, len(a))
def spoken(t):  # Écritures équivalentes à faire lire : la voix ajoute parfois une voyelle après une consonne finale doublée
    P = r'(?=[!؟.،]|$)'; o = [t, re.sub('ّ' + P, '', t), re.sub('ّ?' + P, 'ْ', t), re.sub('[!؟.]$', '', t) + '،', re.sub('[!؟.]$', '.', t)]
    o += [re.sub('ّ' + P, '', t).replace('الْآن', 'اَلْأٰن').replace('ًا', 'اً'), re.sub('([^ا])' + P, r'\1ُ', re.sub('ّ' + P, 'ّ', t))]
    return list(dict.fromkeys(o))
def hear(x, sr):
    s = rec.create_stream(); s.accept_waveform(sr, np.concatenate([np.zeros(sr // 4, 'f'), x, np.zeros(sr // 2, 'f')])); rec.decode_stream(s)
    return ''.join(t if t else '?' for t in s.result.tokens)
def score(t, x, sr):  # Deux écoutes (son d'origine, puis son réduit à 16 kHz) : on garde la moins bonne note
    h = hear(x, sr); c = sim(norm(t), norm(h))
    if c > .97:
        n = int(len(x) * 16000 / sr); h2 = hear(np.interp(np.arange(n) * sr / 16000, np.arange(len(x)), np.convolve(x, np.ones(3) / 3, 'same')).astype('f'), 16000); c2 = sim(norm(t), norm(h2))
        if c2 < c: return h2, c2
    return h, c
def vowels(t):
    M = {'َ': 'a', 'ً': 'a', 'ٰ': 'a', 'ُ': 'u', 'ٌ': 'u', 'ِ': 'i', 'ٍ': 'i'}; o = []
    for w in re.split(r'[^\u0621-\u0670]+', t):
        w = w.replace('ّ', '')
        if w.startswith('ا') and w[1:2] not in M and (not o or o[-1] == '.'): o.append('a')
        for i, c in enumerate(w):
            if c in M: o.append(M[c])
            elif c in 'يو' and w[i + 1:i + 2] == 'ْ' and i and w[i - 1] == 'َ': o.append('i' if c == 'ي' else 'u')
    return ''.join(o)
def heard_vowels(ph):
    M = {**dict.fromkeys('aæɑɐəɛʌ', 'a'), **dict.fromkeys('iɪeyɨ', 'i'), **dict.fromkeys('uʊoɔʉ', 'u')}
    return ''.join(M[p[0]] for p in ph.split() if p[0] in M)
def clean(a):
    x, sr = np.array(a.samples, dtype='float32'), a.sample_rate; nz = np.nonzero(np.abs(x) > .015 * np.abs(x).max())[0]
    x = x[max(0, nz[0] - int(.05 * sr)): nz[-1] + int(.12 * sr)]; act = x[np.abs(x) > .05 * np.abs(x).max()]
    return np.tanh(x * (.17 / np.sqrt((act ** 2).mean()))), sr
os.makedirs(W + '/voice/ar', exist_ok=True); tmp = f'{D}g{part}.wav'
ids = only or list(V)
for k in ids[part::parts]:
    out = f'{W}/voice/ar/{k}.ogg'; t = V[k]
    if os.path.exists(out) and not only: continue
    best = None
    P = ((.92, 10), (.86, 10), (1.0, 12), (.8, 12), (.92, 16))
    for u, speed, steps in [(u, *q) for q in ((.9, 14), (.8, 12), (1.0, 16)) for u in spoken(t)] if only else [(t, *q) for q in P]:
        g = so.GenerationConfig(); g.sid, g.speed, g.num_steps, g.extra = 1, speed, steps, {'lang': 'ar'}
        x, sr = clean(tts.generate(u, g)); h, c = score(t, x, sr); sf.write(tmp, x, sr)
        ph = phones(tmp); e = vowels(t); v = sim(e, heard_vowels(ph)); s = 2 * c + v
        if not best or s > best[0]: best = (s, c, v, h, ph, x, sr)
        if c > .97 and v >= .7: break
    s, c, v, h, ph, x, sr = best
    if only and os.path.exists(out):  # ne remplace l'ancienne prise que si la nouvelle est mieux notée
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-ar', str(sr), '-ac', '1', tmp], check=True); y = sf.read(tmp, dtype='float32')[0]
        (h0, c0), ph0 = score(t, y, sr), phones(tmp); v0 = sim(vowels(t), heard_vowels(ph0))
        if 2 * c0 + v0 >= s: print(f'{c0:.2f}|{v0:.2f}|{k}|{t}|{h0}|{ph0}|gardée', flush=True); continue
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libopus', '-b:a', '40k', out], input=x.tobytes(), check=True)
    print(f'{c:.2f}|{v:.2f}|{k}|{t}|{h}|{ph}', flush=True)
print('fin', flush=True)
