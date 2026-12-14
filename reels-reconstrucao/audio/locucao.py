#!/usr/bin/env python3
"""Gera a narração a partir de audio/roteiro.js com as vozes neurais da Microsoft (edge-tts, sem chave).

Instalação: pip install edge-tts soundfile   (usa o ffmpeg do sistema para decodificar)
Uso: python3 audio/locucao.py [voz] [velocidade]
     padrão: pt-BR-ThalitaMultilingualNeural, -5%   (outras: pt-BR-FranciscaNeural, pt-BR-AntonioNeural)
     Atrás de um proxy HTTPS, defina HTTPS_PROXY.

As marcas das palavras-chave vêm dos eventos WordBoundary do próprio serviço.
A gravação real, quando existir em audio/narracao/NN.wav, tem prioridade sobre estes arquivos.
"""
import asyncio, json, os, re, subprocess, sys
import numpy as np
import edge_tts

here = os.path.dirname(os.path.abspath(__file__))
txt = open(os.path.join(here, "roteiro.js"), encoding="utf-8").read()
roteiro = json.loads(txt[txt.index("{"):txt.rindex("}") + 1])
voz = sys.argv[1] if len(sys.argv) > 1 else "pt-BR-FranciscaNeural"
vel = sys.argv[2] if len(sys.argv) > 2 else "+0%"
proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
# grafias para a voz ler em português
FONETICA = {"VeronaFood": "Verona Food"}
SR = 24000
out = os.path.join(here, "voz"); os.makedirs(out, exist_ok=True)
palavras = lambda s: re.findall(r"[\wÀ-ÿ]+", s)

async def fala(texto, rate):
    mp3, bounds = b"", []
    c = edge_tts.Communicate(texto, voz, rate=rate, boundary="WordBoundary", proxy=proxy)
    async for ch in c.stream():
        if ch["type"] == "audio": mp3 += ch["data"]
        elif ch["type"] == "WordBoundary": bounds.append(ch["offset"] / 1e7)
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-f", "s16le", "-ac", "1", "-ar", str(SR), "pipe:1"],
                         input=mp3, capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.int16).astype(np.float32) / 32768, bounds

async def main():
    import soundfile as sf
    for seg in roteiro["segmentos"]:
        texto = seg["texto_fala"]
        for a, b in FONETICA.items(): texto = texto.replace(a, b)
        a, bounds = await fala(texto, seg.get("velocidade", vel))  # velocidade por fala, se houver
        idx = np.where(np.abs(a) > 0.006)[0]
        ini = max(0, idx[0] - int(0.01 * SR)); a = a[ini: min(len(a), idx[-1] + int(0.15 * SR))]
        for m in seg.get("marcas", {}):
            n = len(palavras(texto[:texto.find(m.replace("VeronaFood", "Verona Food"))]))
            seg["marcas"][m] = float(round(max(0.0, bounds[n] - ini / SR - 0.05), 2))
        sf.write(os.path.join(out, f'{seg["id"]}.wav'), a, SR, subtype="PCM_16")
        segs = roteiro["segmentos"]; i = segs.index(seg)
        jan = (segs[i + 1]["inicio"] if i + 1 < len(segs) else roteiro["duracao"] - 0.8) - seg["inicio"] - 0.1
        print(f'{seg["id"]}  {len(a)/SR:5.2f} s  (janela {jan:.2f} s){"  << PASSA" if len(a)/SR > jan else ""}  {seg.get("marcas", "")}')
    roteiro["voz"] = voz
    open(os.path.join(here, "roteiro.js"), "w", encoding="utf-8").write(
        txt[:txt.index("{")] + json.dumps(roteiro, ensure_ascii=False, indent=2) + ";\n")

asyncio.run(main())
