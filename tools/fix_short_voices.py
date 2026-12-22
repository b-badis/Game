#!/usr/bin/env python3
"""Mots courts : essaie plusieurs variantes (2 moteurs, même locutrice) et garde la première que Whisper comprend exactement.
Usage : fix_short_voices.py <dossier avec kokoro, piper siwis et whisper> part nb"""
import json, os, re, subprocess, sys, unicodedata, difflib
import numpy as np, sherpa_onnx as so
W = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app/src/main/assets/www'))
D = sys.argv[1].rstrip('/') + '/'; part, parts = int(sys.argv[2]), int(sys.argv[3])
K, P, R = D + 'kokoro-multi-lang-v1_0/', D + 'vits-piper-fr_FR-siwis-medium/', D + 'sherpa-onnx-whisper-small/small-'
DATA = json.loads(subprocess.check_output(['node', '-e', f"require('{W}/js/data.js');console.log(JSON.stringify(DATA))"])); V, NUM = DATA['VOICE'], DATA['NUM']
r = so.OfflineRecognizer.from_whisper(encoder=R + 'encoder.int8.onnx', decoder=R + 'decoder.int8.onnx', tokens=R + 'tokens.txt', language='fr', num_threads=1, tail_paddings=800)
kok = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, kokoro=so.OfflineTtsKokoroModelConfig(model=K + 'model.onnx', voices=K + 'voices.bin', tokens=K + 'tokens.txt', data_dir=K + 'espeak-ng-data', dict_dir=K + 'dict', lexicon=K + 'lexicon-us-en.txt,' + K + 'lexicon-zh.txt', lang='fr'))))
pip = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, vits=so.OfflineTtsVitsModelConfig(model=P + 'fr_FR-siwis-medium.onnx', tokens=P + 'tokens.txt', data_dir=P + 'espeak-ng-data'))))
def norm(s):
    s = re.sub(r'\d+', lambda m: NUM[int(m[0])] if int(m[0]) <= 30 else m[0], s)
    return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
def hear(x, sr):
    s = r.create_stream(); s.accept_waveform(sr, np.concatenate([np.zeros(sr // 4, 'f'), x, np.zeros(sr // 2, 'f')])); r.decode_stream(s); return s.result.text.strip()
def clean(a):
    x, sr = np.array(a.samples, dtype='float32'), a.sample_rate; nz = np.nonzero(np.abs(x) > .01 * np.abs(x).max())[0]
    x = x[max(0, nz[0] - int(.04 * sr)): nz[-1] + int(.12 * sr)]; act = x[np.abs(x) > .05 * np.abs(x).max()]
    return np.tanh(x * (.17 / np.sqrt((act ** 2).mean()))), sr
ids = [k for k in V if re.match(r'n\d+$|a_|h_|ok|no\d|[gw]_|simon_go', k)]
for k in ids[part::parts]:
    t = V[k]; f = f'{W}/voice/{k}.ogg'; base = t.rstrip(' .!'); best = (0, None, '')
    x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-ar', '16000', '-ac', '1', '-f', 'f32le', '-']), dtype='float32')
    h0 = hear(x, 16000)
    if norm(h0) == norm(t): continue
    q0 = difflib.SequenceMatcher(None, norm(t), norm(h0)).ratio(); best = (q0, None, h0)
    for e, sid, txt, sp in [(kok, 30, base + ' !', .8), (kok, 30, base, .9), (pip, 0, base + '.', .85), (kok, 30, base + '...', .75), (pip, 0, base + ' !', .95), (pip, 0, base, .75), (kok, 30, base + ',', 1.0), (pip, 0, base + '.', 1.05), (pip, 0, base + '...', .8)]:
        y, sr = clean(e.generate(txt, sid=sid, speed=sp)); h = hear(y, sr); q = difflib.SequenceMatcher(None, norm(t), norm(h)).ratio()
        if q > best[0]: best = (q, (y, sr), h)
        if q == 1: break
    if best[1]: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(best[1][1]), '-ac', '1', '-i', '-', '-c:a', 'libopus', '-b:a', '40k', f], input=best[1][0].tobytes(), check=True)
    print(f'{q0:.2f}->{best[0]:.2f} {t} : {h0} => {best[2]}', flush=True)
print('fin', flush=True)
