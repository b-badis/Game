#!/usr/bin/env python3
"""Relit les voix avec Whisper et liste celles qui s'éloignent du texte. Usage : check_voices.py <dossier whisper-small> part nb"""
import json, os, re, subprocess, sys, unicodedata, difflib
import numpy as np, sherpa_onnx as so
W = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app/src/main/assets/www'))
R = sys.argv[1].rstrip('/') + '/small-'; part, parts = int(sys.argv[2]), int(sys.argv[3])
V = json.loads(subprocess.check_output(['node', '-e', f"require('{W}/js/data.js');console.log(JSON.stringify(DATA.VOICE))"]))
r = so.OfflineRecognizer.from_whisper(encoder=R + 'encoder.int8.onnx', decoder=R + 'decoder.int8.onnx', tokens=R + 'tokens.txt', language='fr', num_threads=1, tail_paddings=800)
N = 'zero un deux trois quatre cinq six sept huit neuf dix'.split()
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()
    s = re.sub(r'\d+', lambda m: N[int(m[0])] if int(m[0]) < 11 else m[0], s.replace('+', ' plus ').replace('=', ' '))
    return re.sub(r'[^a-z0-9]', '', s)
for i, (k, t) in enumerate(V.items()):
    if i % parts != part or re.match(r'q_[ps]_\d', k) and i % 3: continue
    x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f'{W}/voice/{k}.ogg', '-ar', '16000', '-ac', '1', '-f', 'f32le', '-']), dtype='float32')
    s = r.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(4000, 'f'), x, np.zeros(8000, 'f')])); r.decode_stream(s)
    q = difflib.SequenceMatcher(None, norm(t), norm(s.result.text)).ratio()
    if q < .8: print(f'{q:.2f} {k}: {t} => {s.result.text}', flush=True)
print('fin', flush=True)
