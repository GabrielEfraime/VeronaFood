#!/usr/bin/env python3
"""Gera a narração a partir de audio/roteiro.js com o Google Cloud Text-to-Speech.

Requer uma chave de API com a Cloud Text-to-Speech API ativada, enviada no cabeçalho
x-goog-api-key (variável GOOGLE_TTS_KEY, ou injetada pelo proxy do ambiente).

Uso: python3 audio/locucao_google.py --listar            # vozes pt-BR disponíveis
     python3 audio/locucao_google.py [voz] [velocidade]  # padrão: pt-BR-Chirp3-HD-Leda, 1.0

A gravação real, quando existir em audio/narracao/NN.wav, tem prioridade sobre estes arquivos.
"""
import base64, io, json, os, sys, urllib.request
import numpy as np
import soundfile as sf

API = "https://texttospeech.googleapis.com/v1"
here = os.path.dirname(os.path.abspath(__file__))
txt = open(os.path.join(here, "roteiro.js"), encoding="utf-8").read()
roteiro = json.loads(txt[txt.index("{"):txt.rindex("}") + 1])
# grafias fonéticas feitas para o Kokoro; o Google lê a palavra original
FONETICA = {"Tchéquilists": "Checklists"}

def req(path, body=None):
    h = {"Content-Type": "application/json"}
    if os.environ.get("GOOGLE_TTS_KEY"): h["x-goog-api-key"] = os.environ["GOOGLE_TTS_KEY"]
    r = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None, headers=h)
    try:
        return json.load(urllib.request.urlopen(r, timeout=60))
    except urllib.error.HTTPError as e:
        sys.exit(f"Google TTS {e.code}: {e.read().decode()[:400]}")

if sys.argv[1:2] == ["--listar"]:
    for v in sorted(req("/voices?languageCode=pt-BR")["voices"], key=lambda v: v["name"]):
        print(v["name"], v["ssmlGender"])
    sys.exit()

voz = sys.argv[1] if len(sys.argv) > 1 else "pt-BR-Chirp3-HD-Leda"
vel = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
out = os.path.join(here, "guia"); os.makedirs(out, exist_ok=True)
SR = 24000

def apara(a, lim=0.006):
    """corta silêncio no início e deixa no máximo 0,15 s no fim"""
    idx = np.where(np.abs(a) > lim)[0]
    if not len(idx): return a
    return a[max(0, idx[0] - int(0.01 * SR)): min(len(a), idx[-1] + int(0.15 * SR))]

def fala(texto):
    for a, b in FONETICA.items(): texto = texto.replace(a, b)
    cfg = {"audioEncoding": "LINEAR16", "sampleRateHertz": SR}
    if vel != 1.0: cfg["speakingRate"] = vel
    r = req("/text:synthesize", {"input": {"text": texto},
                                 "voice": {"languageCode": "pt-BR", "name": voz}, "audioConfig": cfg})
    a, _ = sf.read(io.BytesIO(base64.b64decode(r["audioContent"])), dtype="float32")
    return apara(a)

for seg in roteiro["segmentos"]:
    a = fala(seg["texto_fala"])
    # marcas: o início de cada palavra-chave = duração falada do trecho anterior a ela
    for m in seg.get("marcas", {}):
        prefixo = seg["texto_fala"][:seg["texto_fala"].find(m)].strip()
        seg["marcas"][m] = round(max(0.0, len(fala(prefixo)) / SR - 0.12), 2) if prefixo else 0.0
    sf.write(os.path.join(out, f'{seg["id"]}.wav'), a, SR, subtype="PCM_16")
    jan = seg["fim"] - seg["inicio"]
    print(f'{seg["id"]}  {len(a)/SR:5.2f} s  (janela {jan:.2f} s){"  << PASSA" if len(a)/SR > jan else ""}  {seg.get("marcas", "")}')

roteiro["voz"], roteiro["velocidade"] = voz, vel
cab = txt[:txt.index("{")]
open(os.path.join(here, "roteiro.js"), "w", encoding="utf-8").write(cab + json.dumps(roteiro, ensure_ascii=False, indent=2) + ";\n")
