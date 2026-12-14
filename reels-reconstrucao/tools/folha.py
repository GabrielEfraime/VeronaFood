#!/usr/bin/env python3
"""Folha de quadros: python3 tools/folha.py saida.jpg quadro1 quadro2 ... (lê output/stills/fNNNN.png)"""
import sys
from PIL import Image, ImageDraw
out, ns = sys.argv[1], [int(x) for x in sys.argv[2:]]
w, h = 324, 576; cols = min(len(ns), 6); rows = (len(ns) + cols - 1) // cols
W = Image.new("RGB", (cols * (w + 8), rows * (h + 34)), "white"); d = ImageDraw.Draw(W)
for i, n in enumerate(ns):
    im = Image.open(f"output/stills/f{n:04d}.png").convert("RGB").resize((w, h), Image.LANCZOS)
    x, y = (i % cols) * (w + 8), (i // cols) * (h + 34); W.paste(im, (x, y)); d.text((x + 4, y + h + 8), f"{n/60:.2f}s  #{n}", fill="black")
W.save(out, quality=88)
