#!/usr/bin/env python3
"""Génère les voix françaises (www/voice/*.ogg) à partir de js/data.js.
Usage : build_voices.py <dossier kokoro-multi-lang-v1_0> [part] [nb_parts]
Nécessite : pip install "sherpa-onnx==1.12.26" soundfile numpy ; node ; ffmpeg.
Ne régénère que les fichiers absents."""
import json, os, subprocess, sys
import numpy as np, sherpa_onnx as so
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app/src/main/assets/www')
K = sys.argv[1].rstrip('/') + '/'
part, parts = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, 1)
V = json.loads(subprocess.check_output(['node', '-e', f"require('{os.path.abspath(W)}/js/data.js');console.log(JSON.stringify(DATA.VOICE))"]))
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=max(1, 4 // parts), kokoro=so.OfflineTtsKokoroModelConfig(
    model=K + 'model.onnx', voices=K + 'voices.bin', tokens=K + 'tokens.txt', data_dir=K + 'espeak-ng-data', dict_dir=K + 'dict',
    lexicon=K + 'lexicon-us-en.txt,' + K + 'lexicon-zh.txt', lang='fr'))))
for i, (k, text) in enumerate(V.items()):
    out = f'{W}/voice/{k}.ogg'
    if i % parts != part or os.path.exists(out): continue
    a = tts.generate(text, sid=30, speed=0.88); x = np.array(a.samples, dtype='float32'); sr = a.sample_rate
    nz = np.nonzero(np.abs(x) > 0.01 * np.abs(x).max())[0]
    x = x[max(0, nz[0] - int(.04 * sr)): nz[-1] + int(.12 * sr)]
    act = x[np.abs(x) > .05 * np.abs(x).max()]
    x = np.tanh(x * (0.17 / np.sqrt((act ** 2).mean()))) 
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libopus', '-b:a', '40k', out], input=x.tobytes(), check=True)
