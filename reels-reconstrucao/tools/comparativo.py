#!/usr/bin/env python3
"""Comparativo lado a lado: versão original (45 s) × reconstruída (25 s), cena equivalente por coluna.
Uso: python3 tools/comparativo.py ORIGINAL.mp4 NOVO.mp4 saida.jpg"""
import subprocess, sys, io
from PIL import Image, ImageDraw, ImageFont

orig, novo, out = sys.argv[1:4]
# (rótulo, segundo no original, segundo no novo)
PARES = [("Abertura", 1.6, 2.6), ("Problema", None, 5.6), ("Autoridade", 9.5, 9.6), ("Qualidade", 19.5, 12.6),
         ("Sanitária", 27.5, 15.2), ("Equipes", 35.0, 18.0), ("Fechamento", 44.5, 24.8)]
W, H = 270, 480

def quadro(arq, t):
    png = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", arq, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"],
                         capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGB").resize((W, H), Image.LANCZOS)

folha = Image.new("RGB", (90 + len(PARES) * (W + 10), 40 + 2 * (H + 10)), "white")
d = ImageDraw.Draw(folha)
try: f = ImageFont.truetype("DejaVuSans.ttf", 18)
except OSError: f = ImageFont.load_default()
d.text((8, 40 + H // 2), "Original", fill="black", font=f); d.text((8, 50 + H + H // 2), "Nova", fill="black", font=f)
for i, (rot, a, b) in enumerate(PARES):
    x = 90 + i * (W + 10)
    d.text((x, 10), rot, fill="black", font=f)
    if a is None:
        d.rectangle((x, 40, x + W, 40 + H), fill=(230, 230, 230)); d.text((x + 20, 40 + H // 2), "(não existia)", fill="black", font=f)
    else:
        folha.paste(quadro(orig, a), (x, 40))
    folha.paste(quadro(novo, b), (x, 50 + H))
folha.save(out, quality=88)
print(out)
