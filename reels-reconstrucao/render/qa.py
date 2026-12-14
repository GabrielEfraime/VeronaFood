#!/usr/bin/env python3
"""Controle de qualidade do MP4 exportado.

Uso: python3 render/qa.py output/verona-food-reels-45s.mp4 [duração em s, padrão 45]

Confere resolução, fps, duração, número de quadros, codec e formato de pixel;
decodifica todos os quadros e aponta quadros vazios e saltos bruscos fora das
transições previstas; gera uma folha de contato (output/qa/contato.png).
"""
import json, subprocess, sys, os
from PIL import Image, ImageDraw

src = sys.argv[1] if len(sys.argv) > 1 else "output/verona-food-reels-45s.mp4"
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 45.0
NF = int(round(DUR * 60))
out = os.path.join(os.path.dirname(src) or ".", "qa"); os.makedirs(out, exist_ok=True)

probe = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", src]))
v = next(s for s in probe["streams"] if s["codec_type"] == "video")
a = [s for s in probe["streams"] if s["codec_type"] == "audio"]
num, den = map(int, v["r_frame_rate"].split("/"))
checks = {
    "codec H.264": v["codec_name"] == "h264",
    "pix_fmt yuv420p": v["pix_fmt"] == "yuv420p",
    "1080 x 1920": (v["width"], v["height"]) == (1080, 1920),
    "60 fps": num / den == 60,
    f"{NF} quadros": int(v["nb_read_frames"]) == NF,
    f"{DUR:.3f} s": abs(float(v["duration"]) - DUR) < 1e-3,
}
print(f"arquivo: {src}  ({os.path.getsize(src)/1e6:.1f} MB)")
for k, ok in checks.items(): print(("OK   " if ok else "FALHA"), k)
print("áudio:", f"{a[0]['codec_name']} {a[0]['sample_rate']} Hz, {float(a[0]['duration']):.3f} s" if a else "sem faixa de áudio")

# decodifica todos os quadros em 108 x 192 (cinza) para medir variação
W, H = 108, 192
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"])
n = len(raw) // (W * H)
frames = [raw[i*W*H:(i+1)*W*H] for i in range(n)]
diffs = [0.0] + [sum(abs(x - y) for x, y in zip(frames[i], frames[i-1])) / (W*H) for i in range(1, n)]
flat = [i for i, f in enumerate(frames) if max(f) - min(f) < 8]
print(f"quadros decodificados: {n}")
print("quadros sem conteúdo (uniformes):", flat or "nenhum")
spikes = [(i, round(d, 1)) for i, d in enumerate(diffs) if d > 18]
print("maiores variações entre quadros consecutivos (quadro, média de nível 0–255):")
for i, d in sorted(enumerate(diffs), key=lambda x: -x[1])[:10]:
    print(f"  {i:3d}  t={i/60:6.3f}s  {d:5.1f}")
print("saltos acima do limite (possível corte seco):", spikes or "nenhum")

# folha de contato: 1 quadro a cada 1,5 s
idx = list(range(0, NF, 90)) + [NF - 1]
cols, w, h = 8, 180, 320
rows = (len(idx) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w, rows * (h + 22)), (30, 30, 30)); d = ImageDraw.Draw(sheet)
for k, i in enumerate(idx):
    fr = subprocess.check_output(["ffmpeg", "-v", "error", "-i", src, "-vf", f"select=eq(n\\,{i}),scale={w}:{h}", "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"])
    from io import BytesIO
    im = Image.open(BytesIO(fr)); x, y = (k % cols) * w, (k // cols) * (h + 22)
    sheet.paste(im, (x, y + 22)); d.text((x + 4, y + 5), f"{i}  {i/60:.2f}s", fill=(230, 230, 230))
sheet.save(os.path.join(out, "contato.png"))
print("folha de contato:", os.path.join(out, "contato.png"))
sys.exit(0 if all(checks.values()) else 1)
