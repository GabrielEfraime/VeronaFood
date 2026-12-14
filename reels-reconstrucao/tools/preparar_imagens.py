#!/usr/bin/env python3
"""Prepara as fotos do vídeo: recorte 9:16, gradação de cor única e exportação em assets/fotos/.

Uso: python3 tools/preparar_imagens.py PASTA_ORIGINAIS [PNG_RECORTE_BARBARA]
  PASTA_ORIGINAIS: pasta com orig_<id>.jpg baixados do Pexels (ver docs/CREDITOS.md)
  PNG_RECORTE_BARBARA: recorte (fundo transparente) gerado com rembg/u2net_human_seg
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "fotos")

# nome no projeto: (id Pexels, centro x, centro y, zoom 0–1: fração da altura útil usada)
FOTOS = {
    "cozinha":       (6375558, 0.50, 0.50, 1.00),
    "temperatura":   (32673814, 0.50, 0.45, 0.80),
    "higiene":       (545013, 0.36, 0.55, 1.00),
    "armazenamento": (12193823, 0.30, 0.58, 0.80),
    "manipulacao":   (15476266, 0.40, 0.42, 0.85),
    "qualidade":     (6755611, 0.45, 0.48, 0.90),
    "sanitaria":     (8629127, 0.56, 0.52, 1.00),
    "equipe":        (28805273, 0.58, 0.52, 1.00),
}
ALTURA = 2400  # px de saída (folga para movimentos de câmera sobre 1920)

def recorte_vertical(im, cx, cy, zoom):
    w, h = im.size
    ch = h * zoom; cw = ch * 9 / 16
    if cw > w: cw = w; ch = cw * 16 / 9
    x = min(max(cx * w - cw / 2, 0), w - cw); y = min(max(cy * h - ch / 2, 0), h - ch)
    return im.crop((round(x), round(y), round(x + cw), round(y + ch)))

def gradacao(im):
    """mesma cor para todas as fotos: menos saturação, contraste em S, sombras puxadas para o vinho
    e altas luzes para o creme da marca"""
    a = np.asarray(im.convert("RGB"), np.float32) / 255
    lum = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    a = lum[..., None] + (a - lum[..., None]) * 0.78                     # saturação 78 %
    a = np.clip(a, 0, 1); a = a * a * (3 - 2 * a) * 0.55 + a * 0.45      # curva em S suave
    sombra = np.array([0.20, 0.05, 0.09], np.float32)                    # vinho escuro
    luz = np.array([0.96, 0.92, 0.88], np.float32)                       # creme
    l = (a @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    a = a + (sombra - a) * 0.22 * (1 - l) ** 2 + (luz - a) * 0.10 * l ** 2
    a = a * 0.94 + 0.012                                                  # pretos levemente lavados
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))

def main():
    src = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    for nome, (pid, cx, cy, zoom) in FOTOS.items():
        im = Image.open(os.path.join(src, f"orig_{pid}.jpg"))
        im = recorte_vertical(im, cx, cy, zoom)
        if im.height > ALTURA: im = im.resize((round(ALTURA * 9 / 16), ALTURA), Image.LANCZOS)
        gradacao(im).save(os.path.join(OUT, f"{nome}.jpg"), quality=90, optimize=True, progressive=True)
        print(nome, im.size)
    if len(sys.argv) > 2:
        cut = Image.open(sys.argv[2]).convert("RGBA")
        a = np.array(cut)
        a[380:600, 650:, 3] = 0            # resto de fundo ao lado da orelha
        a[1090:, 668:, 3] = 0              # braço pixelizado no canto inferior direito (a composição esconde a base com degradê)
        cut = Image.fromarray(a)
        rgb = gradacao(cut.convert("RGB")); rgb.putalpha(cut.getchannel("A").filter(ImageFilter.GaussianBlur(0.8)))
        rgb = rgb.resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
        rgb.save(os.path.join(OUT, "barbara-recorte.png"), optimize=True)
        print("barbara-recorte.png")

main()
