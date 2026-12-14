#!/usr/bin/env python3
"""Gera a narração sintética a partir de audio/roteiro.js com o Kokoro (modelo aberto, Apache 2.0).

Instalação:
  pip install kokoro-onnx soundfile
  baixe kokoro-v1.0.onnx e voices-v1.0.bin em
  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

Uso: python3 audio/locucao_guia.py pasta/do/modelo [voz] [velocidade]
     voz: pf_dora (feminina, padrão), pm_alex ou pm_santa (masculinas)

A gravação real, quando existir em audio/narracao/NN.wav, tem prioridade sobre estes arquivos.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

here = os.path.dirname(os.path.abspath(__file__))
txt = open(os.path.join(here, "roteiro.js"), encoding="utf-8").read()
roteiro = json.loads(txt[txt.index("{"):txt.rindex("}") + 1])
modelo = sys.argv[1]
voz = sys.argv[2] if len(sys.argv) > 2 else roteiro.get("voz", "pf_dora")
vel = float(sys.argv[3]) if len(sys.argv) > 3 else roteiro.get("velocidade", 1.0)
k = Kokoro(os.path.join(modelo, "kokoro-v1.0.onnx"), os.path.join(modelo, "voices-v1.0.bin"))
out = os.path.join(here, "guia"); os.makedirs(out, exist_ok=True)

def apara(a, sr, lim=0.006):
    """corta silêncio no início e deixa no máximo 0,15 s no fim"""
    idx = np.where(np.abs(a) > lim)[0]
    if not len(idx): return a
    return a[max(0, idx[0] - int(0.01 * sr)): min(len(a), idx[-1] + int(0.15 * sr))]

def fala(texto):
    a, sr = k.create(texto, voice=voz, speed=vel, lang="pt-br")
    return apara(np.asarray(a, np.float32), sr), sr

for seg in roteiro["segmentos"]:
    a, sr = fala(seg["texto_fala"])
    # marcas: o início de cada palavra-chave = duração falada do trecho anterior a ela
    for m in seg.get("marcas", {}):
        i = seg["texto_fala"].find(m)
        prefixo = seg["texto_fala"][:i].strip()
        p, _ = fala(prefixo) if prefixo else (np.zeros(0), sr)
        seg["marcas"][m] = round(max(0.0, len(p) / sr - 0.12), 2)
    sf.write(os.path.join(out, f'{seg["id"]}.wav'), a, sr, subtype="PCM_16")
    jan = seg["fim"] - seg["inicio"]
    print(f'{seg["id"]}  {len(a)/sr:5.2f} s  (janela {jan:.2f} s){"  << PASSA" if len(a)/sr > jan else ""}  {seg["texto_fala"]}  {seg.get("marcas", "")}')

# grava as marcas no roteiro (a animação as usa)
cab = txt[:txt.index("{")]
open(os.path.join(here, "roteiro.js"), "w", encoding="utf-8").write(cab + json.dumps(roteiro, ensure_ascii=False, indent=2) + ";\n")
