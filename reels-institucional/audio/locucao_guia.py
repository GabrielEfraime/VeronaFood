#!/usr/bin/env python3
"""Gera a LOCUÇÃO GUIA (sintética, provisória) a partir de audio/roteiro.js.

Serve para marcar tempo e ritmo. Não é a voz final: substitua pelos arquivos
gravados em audio/narracao/NN.wav (ver README).

Uso: python3 audio/locucao_guia.py caminho/para/pt-br-edresson-low.onnx
"""
import json, sys, wave, os
import numpy as np
from piper_tts import PiperVoice  # pip install piper-tts
from piper_tts.config import SynthesisConfig

here = os.path.dirname(os.path.abspath(__file__))
txt = open(os.path.join(here, "roteiro.js"), encoding="utf-8").read()
roteiro = json.loads(txt[txt.index("{"):txt.rindex("}") + 1])
voice = PiperVoice.load(sys.argv[1])
out = os.path.join(here, "guia"); os.makedirs(out, exist_ok=True)
idmap = voice.config.phoneme_id_map

def fala(texto, length_scale):
    pcm = []
    for frase in voice.phonemize(texto):
        ph = []
        for p in frase:
            # a voz não tem o til combinante: vogal nasal vira vogal + ŋ
            if p == "̃": ph.append("ŋ"); continue
            if p in idmap: ph.append(p)
        ids = voice.phonemes_to_ids(ph)
        a = voice.phoneme_ids_to_audio(ids, SynthesisConfig(length_scale=length_scale, noise_scale=0.5, noise_w_scale=0.7))
        pcm.append(np.asarray(a, dtype=np.float32))
        pcm.append(np.zeros(int(voice.config.sample_rate * 0.12), np.float32))
    return np.concatenate(pcm)

for seg in roteiro["segmentos"]:
    a = fala(seg["texto_fala"], roteiro.get("ritmo_guia", 1.0))
    f = os.path.join(out, f'{seg["id"]}.wav')
    with wave.open(f, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(voice.config.sample_rate)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{seg["id"]}  {len(a)/voice.config.sample_rate:5.2f} s  (janela {seg["fim"]-seg["inicio"]:.2f} s)  {seg["texto_fala"]}')
