#!/usr/bin/env python3
"""Voix du jeu, en français et en arabe, à partir de js/data.js, js/data-ar.js et js/data-plus.js. Plusieurs prises par phrase, la mieux notée est gardée :
 - la phrase est réécoutée par Whisper turbo (français : comparaison des sons ; arabe : comparaison des lettres) ;
 - en arabe, Allosaurus vérifie en plus les voyelles et surtout la fin des mots.
Usage : build_voices.py fr|ar <dossier> <sortie> part nb [ids séparés par des virgules]   (ne refait que les fichiers absents, ou les ids donnés)
<dossier> contient les paquets sherpa-onnx supertonic-3 et whisper-turbo et whisper-small. Nécessite : pip install sherpa-onnx==1.13.8 soundfile allosaurus phonemizer-fork espeakng-loader ; ffmpeg ; node."""
import json, os, re, subprocess, sys, unicodedata, difflib
import numpy as np, sherpa_onnx as so, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.abspath(HERE + '/../app/src/main/assets/www')
lang, D, OUT, part, parts = sys.argv[1], sys.argv[2].rstrip('/') + '/', sys.argv[3], int(sys.argv[4]), int(sys.argv[5]); only = ' '.join(sys.argv[6:]).replace(',', ' ').split() if len(sys.argv) > 6 else None
DATA = json.loads(subprocess.check_output(['node', '-e', f"require('{W}/js/data.js');require('{W}/js/data-ar.js');require('{W}/js/data-plus.js');console.log(JSON.stringify({{fr:DATA.VOICE,ar:DATA.AR.VOICE}}))"])); V = DATA[lang]
S, R = D + 'sherpa-onnx-supertonic-3-tts-int8-2026-05-11/', D + 'sherpa-onnx-whisper-turbo/turbo-'
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=S + 'duration_predictor.int8.onnx',
    text_encoder=S + 'text_encoder.int8.onnx', vector_estimator=S + 'vector_estimator.int8.onnx', vocoder=S + 'vocoder.int8.onnx', tts_json=S + 'tts.json', unicode_indexer=S + 'unicode_indexer.bin', voice_style=S + 'voice.bin'))))
def model(p): return so.OfflineRecognizer.from_whisper(encoder=p + 'encoder.int8.onnx', decoder=p + 'decoder.int8.onnx', tokens=p + 'tokens.txt', language=lang, num_threads=1, tail_paddings=800)
big, small = model(R), model(D + 'sherpa-onnx-whisper-small/small-')
REP = [False]
def judge(f, x, sr):  # le petit modèle est moins bon : s'il comprend tout juste, c'est que c'est clair ; sinon le grand décide
    a = f(hear(x, sr, small)); return a if a[0] == 1 else max(a, f(hear(x, sr, big)), key=lambda q: q[0])
def hear(x, sr, rec):
    s = rec.create_stream(); s.accept_waveform(sr, np.concatenate([np.zeros(sr // 4, 'f'), x, np.zeros(sr // 2, 'f')])); rec.decode_stream(s)
    return ''.join(t or '?' for t in s.result.tokens)
def clean(a):  # coupe les silences sans rogner l'attaque ni la fin des mots, puis égalise le volume
    x, sr = np.array(a.samples, dtype='float32'), a.sample_rate; w = sr // 100; e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); nz = np.nonzero(e > .006 * e.max())[0]
    x = x[max(0, nz[0] - int(.07 * sr)): nz[-1] + int(.16 * sr)].copy(); f = int(.03 * sr); x[-f:] *= np.linspace(1, 0, f); act = x[np.abs(x) > .05 * np.abs(x).max()]
    return np.tanh(x * (.17 / np.sqrt((act ** 2).mean()))), sr
def number(t): return re.sub(r'\d+', lambda m: ' ' + DATA[lang][f'n{int(m[0])}'] + ' ' if f'n{int(m[0])}' in V else m[0], t)

if lang == 'fr':
    import espeakng_loader
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    from phonemizer.backend import EspeakBackend
    P = EspeakBackend('fr-fr')
    def sound(t):  # sons de la phrase ; les nuances o/ɔ, e/ɛ, a/ɑ dépendent des régions et ne comptent pas
        t = re.sub(r'[!?.,…-]', ' ', number(t.replace('?', ' '))); return P.phonemize([t], strip=True)[0].translate(str.maketrans({'ɔ': 'o', 'ɛ': 'e', 'ɑ': 'a', 'œ': 'ø', 'ə': 'ø', ' ': None, 'ː': None, '-': None, '‿': None}))
    RESPELL = [('intrus', 'intru'), ('Le cerf', 'Le serre'), ('le cerf', 'le serre'), ('écureuil', 'écureuille'), ('Un.', 'Hein.'), ('hibou', 'ibou'), ("'ours ", "'ourse "), ('Six.', 'Sisse.'), ('six ?', 'sisse ?'), ('Dix.', 'Disse.'), ('dix ?', 'disse ?'), ('Huit.', 'Uite !'), ('huit ?', 'uite ?'), ('Moins.', 'Moins !'), ('Essaie', 'Essaye'), ('Sept.', 'Sète.'), ('vaut x', 'vaut ixe'), ('maintenant x', 'maintenant ixe'), ('X.', 'Ixe.')]
    def spoken(t):
        o = [t]
        for a, b in RESPELL:
            if a in t: o.insert(0, t.replace(a, b))
        return o + [re.sub(r' ?!$', '.', t)]
    def rate(t, u, x, sr):
        a = sound(t)
        def f(h):
            b = sound(h)
            if a and len(b) > len(a) and ((a * 9).startswith(b) or REP[0] and b.replace(a, '') == ''): b = a  # Whisper répète souvent une phrase courte
            return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio(), f'{h}|{b}'
        c, h = judge(f, x, sr); return c, c == 1, h
else:
    sys.path.insert(0, HERE); from phon import phones
    def spoken(t):  # Forme de pause : on arrête net chaque mot sans voyelle finale, sinon la voix en invente une
        o = []; t = t.replace('x', 'إِكْسْ')
        for w in re.split(r'([\s!؟.،:…]+)', t):
            if not re.search('[\u0621-\u064a]', w): o.append(w); continue
            if w.endswith('ًا'): w = w[:-2] + 'َنْ'  # tanwin : « jiddan », jamais « jiddana »
            elif w[-1] == 'ة': w = w[:-1] + 'هْ'
            elif w[-1] == 'ّ': w = w[:-1] + 'ْ'
            elif w[-1] in 'بتثجحخدذرزسشصضطظعغفقكلمنهءئؤ' or w[-1] in 'يو' and w[-2] == 'َ': w += 'ْ'
            o.append(w)
        p = ''.join(o); alt = p
        # Lettres doublées que la voix avale, et chiffre collé à la question
        for x, y in (('إِلَّا', 'إِلْلَا'), ('نَعُدُّ', 'نَعُدْدُ'), ('نَعُدَّ', 'نَعُدْدَ'), ('الذِّئْبْ', 'الذِّيبْ'), ('هْ. كَمْ', 'هْ، كَمْ')): alt = alt.replace(x, y)
        return list(dict.fromkeys([alt, alt.replace('هْ، كَمْ', 'هْ كَمْ'), p, p, re.sub('!$', '.', p), re.sub(r'([^!؟.])$', r'\1.', p.rstrip('!؟.'))]))
    def norm(s):
        s = ''.join(c for c in unicodedata.normalize('NFKD', number(s.replace('+', ' زائد ').replace('-', ' ناقص '))) if not unicodedata.combining(c))
        return re.sub(r'[^\u0621-\u064a?]', '', re.sub('[أإآٱ]', 'ا', s).replace('ى', 'ي').replace('ؤ', 'و').replace('ئ', 'ي').replace('ـ', '').replace('ة', 'ه').replace('ء', ''))
    def dist(a, b):  # « ? » = lettre rare que le décodeur ne sait pas afficher : compte comme juste
        p = [0]
        for c in b: p.append(p[-1] + (c != '?'))
        for x in a:
            q = [p[0] + 1]
            for j, y in enumerate(b): q.append(min(p[j] + (x != y and y != '?'), p[j + 1] + 1, q[j] + (y != '?')))
            p = q
        return p[-1]
    sim = lambda a, b: 1 - dist(a, b) / max(1, len(a), len(b))
    def vowels(t):
        M = {'َ': 'a', 'ً': 'a', 'ٰ': 'a', 'ُ': 'u', 'ٌ': 'u', 'ِ': 'i', 'ٍ': 'i'}; o = []
        for w in re.split(r'[^\u0621-\u0670]+', t):
            w = w.replace('ّ', '')
            if w.startswith('ا') and w[1:2] not in M and not o: o.append('a')
            for i, c in enumerate(w):
                if c in M: o.append(M[c])
                elif c in 'يو' and w[i + 1:i + 2] == 'ْ' and i and w[i - 1] == 'َ': o.append('i' if c == 'ي' else 'u')
        return ''.join(o)
    HV = {**dict.fromkeys('aæɑɐəɛʌ', 'a'), **dict.fromkeys('iɪeyɨj', 'i'), **dict.fromkeys('uʊoɔʉw', 'u')}
    def rate(t, u, x, sr):
        a = norm(t)
        def g(h):
            b = norm(h)
            if a and len(b) > len(a) and (a * 9).startswith(b): b = a
            return sim(a, b), h
        c, h = judge(g, x, sr); f = f'{OUT}/.{os.getpid()}.wav'; sf.write(f, x, sr); ph = phones(f); e = vowels(u) * (3 if REP[0] else 1); g = ''.join(HV[p[0]] for p in ph.split() if p[0] in HV); g = re.sub(r'(.)\1+', r'\1\1', g)
        v = sim(e, g); end = g[-1:] == e[-1:]
        return 2 * c + .6 * v + .8 * end, c > .97 and end and v >= .6, f'{h}|{c:.2f} v{v:.2f} {"fin ok" if end else "FIN ?"}|{ph}'

# Mot isolé : trop court pour être jugé seul, chaque prise est donc réécoutée trois fois de suite ; davantage d'essais
seul = lambda k: k.startswith('m_')
MOTS = {'pain': 'Pin. Pain. Pains. Peint.', 'oeil': 'Euil.', 'loup': 'Lou.', 'mais': 'Ma-ïsse.', 'bus': 'Busse.', 'ours': 'Ourse.', 'ananas': 'Anana.', 'oeuf': 'Euf.', 'avion': 'Avion.', 'nid': 'Ni.', 'main': 'Main. Mains. Maint. Mein.'}
MOTSAR = {'chat': 'قِط. قط. قِطْ.', 'train': 'قطار. قِطارْ. قِطَارٌ.', 'singe': 'قرد. قِرْدْ. قِرْدٌ.', 'renard': 'ثعلب. ثَعلَبْ. ثَعْلَبٌ.', 'raisin': 'عنب. عِنَبْ. عِنَبٌ.', 'nid': 'عش. عُشْ. عُشٌّ.', 'grenouille': 'ضفدع. ضِفدَعْ. ضِفْدَعٌ.'}
if lang == 'ar': MOTS = MOTSAR
os.makedirs(OUT, exist_ok=True); ids = only or list(V)
TAKES = ((.95, 10), (.88, 12), (1.0, 12), (.92, 16), (.84, 12), (.95, 20)) + (((.8, 14), (.9, 10), (1.05, 14), (.86, 16), (.95, 12), (.9, 18)) if only else ())
if os.environ.get('INVERSE'): ids = ids[::-1]  # deux processus peuvent se rejoindre au milieu
def apres(t, g):
    """Le mot dit à la fin d'une petite phrase, puis isolé au plus long silence : articulation plus nette que le mot seul."""
    a = tts.generate('اِسْمَعْ جَيِّدًا! ' + t, g); x = np.array(a.samples, 'f'); sr = a.sample_rate; w = sr // 100
    e = np.array([np.abs(x[i:i + w]).max() for i in range(0, len(x) - w, w)]) > .02 * np.abs(x).max()
    on = np.flatnonzero(e); gaps = [(q - p, q) for p, q in zip(on, on[1:]) if q - p > 12 and q > len(e) * .35]
    if not gaps: return []
    y = x[max(0, max(gaps)[1] * w - sr // 25):]
    class A: samples = y; sample_rate = sr
    return [clean(A)]
for k in ids[part::parts]:
    f = f'{OUT}/{k}.ogg'; t = V[k]; best = None
    if os.path.exists(f) and not only: continue
    U = spoken(t)
    if seul(k):
        U = (re.findall(r'[^.]+\.', MOTS[k[2:]].replace('. ', '.')) if k[2:] in MOTS else []) + U; U = list(dict.fromkeys([q for u in U for q in (u, u.rstrip('.') + ' !', u.rstrip('.') + ',')]))
    for i, (speed, steps) in enumerate(TAKES * 2 if seul(k) and only else TAKES):
        u = U[i % len(U)]; g = so.GenerationConfig(); g.sid, g.speed, g.num_steps, g.extra = 1, speed, steps, {'lang': lang}
        REP[0] = seul(k)
        cands = [clean(tts.generate(u, g))]
        if seul(k) and lang == 'ar' and only: cands += apres(t, g)
        for x, sr in cands:
            r = rate(t, u, np.concatenate([x, np.zeros(sr // 3, 'f')] * 3) if seul(k) else x, sr)
            if not best or r[0] > best[0][0]: best = (r, x, sr)
            if r[1]: break
        if best and best[0][1]: break
    if not best: print(f'??|0|{k}|{t}|aucune prise', flush=True); continue
    r, x, sr = best
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libopus', '-b:a', '40k', f], input=x.tobytes(), check=True)
    print(f'{"ok" if r[1] else "??"}|{r[0]:.2f}|{k}|{t}|{r[2]}', flush=True)
print('fin', flush=True)
