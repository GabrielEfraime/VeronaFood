#!/usr/bin/env python3
"""Trilha instrumental original, sintetizada (sem material de terceiros): 120 BPM, lá menor, 25 s.

Estrutura (1 compasso = 2 s), alinhada às cenas do vídeo:
  0–3 s   gancho: pulso grave, tique em semicolcheias e subida até o corte das 3 s
  3–7 s   problema: bumbo nos tempos, chimbal no contratempo, baixo
  7–11 s  autoridade: recua para pad e piano, sem bateria
  11–19 s soluções: groove completo, arpejo em pluck, Am–F–C–G
  19–25 s conversão: abre para F–G–C maior, acorde final que se sustenta até o fim
Uso: python3 audio/trilha.py  -> audio/trilha.wav
"""
import os, wave
import numpy as np
from scipy.signal import lfilter

SR = 48000; BPM = 120; B = 60 / BPM; DUR = 25.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if j <= i: return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt((1 - pan) / 2) * 1.4142   # pan de potência constante (0 = centro)
    R[i:j] += s * np.sqrt((1 + pan) / 2) * 1.4142
def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    return lfilter([1 - a], [1, -a], x)

def kick(g=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 46 + 90 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5) * g
def hat(d=0.05):
    n = int(d * 3 * SR); x = rng.standard_normal(n)
    x = x - lowpass(x, 6500)
    return x * env(n, 0.001, d) * 0.5
def tick():
    n = int(0.03 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 180) * 0.35
def bass(m, d):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    x = 0.7 * np.sin(2 * np.pi * f * t) + 0.3 * np.sign(np.sin(2 * np.pi * f * t)) * 0.4
    return lowpass(x, 420) * env(n, 0.008, d * 0.9) * 0.9
def pad(notas, d, br=1500):
    n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in notas:
        for det in (-0.08, 0.0, 0.08):
            f = hz(m + det); x += 2 * ((t * f) % 1) - 1
    x = lowpass(x / (3 * len(notas)), br)
    e = np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.6).clip(0, 1)
    return x * e
def pluck(m, d=0.6):
    f = hz(m); p = int(SR / f); buf = rng.uniform(-1, 1, p); n = int(d * SR); out = np.empty(n)
    for k in range(n):
        out[k] = buf[k % p]; buf[k % p] = 0.5 * (buf[k % p] + buf[(k + 1) % p]) * 0.996
    return out * 0.5
def piano(m, d=1.6):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + 0.12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 5)
    return x * env(n, 0.004, 0.7) * 0.35
def riser(d):
    n = int(d * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    y = np.empty(n); z = np.zeros(1)
    for i in range(0, n, 512):                      # corte do filtro sobe ao longo da subida
        c = np.exp(-2 * np.pi * (400 + 5000 * (i / n) ** 2) / SR)
        y[i:i + 512], z = lfilter([1 - c], [1, -c], x[i:i + 512], zi=z)
    x = x - y
    return x * (t / d) ** 2.2 * 0.22
def hit():
    n = int(1.6 * SR); t = np.arange(n) / SR
    x = kick(1.0); x = np.pad(x, (0, n - len(x)))
    nz = rng.standard_normal(n); nz = lowpass(nz, 2500) * np.exp(-t * 4) * 0.35
    return x + nz

AM, F, C, G = (57, 60, 64), (53, 57, 60), (60, 64, 67), (55, 59, 62)
RAIZ = {AM: 45, F: 41, C: 48, G: 43}
compassos = [AM, AM, F, G, AM, F, C, G, AM, F, C, G, F, G, C, C]  # 0..32 s (usa-se até 25)

# 0–3: gancho
add(pad((45, 52, 57), 3.4, 600), 0, 0.55)
for k in range(12): add(tick(), k * B / 2, 0.6 if k % 2 == 0 else 0.35, 0.3)
for k in range(6): add(kick(0.55), k * B)
add(riser(1.6), 1.4, 0.9)
add(hit(), 3.0, 0.9)
# 3–7: problema
for k in range(8):
    t = 3 + k * B; add(kick(0.95), t); add(hat(0.04), t + B / 2, 0.45, -0.3)
for c, t0 in ((AM, 3.0), (F, 5.0)):
    for k in range(4): add(bass(RAIZ[c], B * 0.9), t0 + k * B, 0.8)
    add(pad(c, 2.1, 900), t0, 0.35)
add(riser(0.9), 6.1, 0.6)
# 7–11: autoridade
for c, t0 in ((C, 7.0), (G, 9.0)):
    add(pad(c, 2.2, 1400), t0, 0.45)
    for k, m in enumerate((c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12)):
        add(piano(m), t0 + k * B, 0.6, 0.25 if k % 2 else -0.25)
add(bass(RAIZ[C], 1.8), 7.0, 0.5); add(bass(RAIZ[G], 1.8), 9.0, 0.5)
add(riser(1.2), 9.8, 0.7)
# 11–19: soluções
add(hit(), 11.0, 0.7)
for i, c in enumerate((AM, F, C, G)):
    t0 = 11 + i * 2
    add(pad(c, 2.1, 1300), t0, 0.32)
    for k in range(4):
        t = t0 + k * B
        add(kick(0.9), t); add(hat(0.035), t + B / 2, 0.5, -0.3); add(hat(0.02), t + B * 0.75, 0.22, 0.3)
        add(bass(RAIZ[c], B * 0.45), t, 0.75); add(bass(RAIZ[c], B * 0.4), t + B / 2, 0.5)
    for k, m in enumerate((c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12, c[2] + 12, c[0] + 24, c[2] + 12, c[1] + 12)):
        add(pluck(m), t0 + k * B / 2, 0.42, -0.4 if k % 2 else 0.4)
add(riser(1.4), 17.6, 0.75)
# 19–25: conversão
add(hit(), 19.0, 0.8)
for c, t0, d in ((F, 19.0, 2.0), (G, 21.0, 0.0), (C, 21.6, 3.4)):
    if d: add(pad(tuple(m + 12 * (c is C) for m in c), d + 0.2, 1700), t0, 0.42)
for k in range(5):
    add(kick(0.7), 19 + k * B); add(hat(0.035), 19 + k * B + B / 2, 0.35)
for m, t in ((60, 21.6), (64, 21.6), (67, 21.6), (72, 21.65)):
    add(piano(m, 3.0), t, 0.6)
add(bass(RAIZ[C], 3.0), 21.6, 0.55)

# reverberação (resposta ao impulso sintética) e master
def reverb(x, d=1.8, mix=0.22):
    n = int(d * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.2 / d * 2)
    ir = lowpass(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
    m = 1 << int(np.ceil(np.log2(len(x) + n)))
    w = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[: len(x)]
    return x * (1 - mix) + w * mix
L, R = reverb(L), reverb(R)
fade = np.ones(N); fn = int(0.9 * SR); fade[-fn:] = np.linspace(1, 0, fn) ** 1.5
fi = int(0.02 * SR); fade[:fi] = np.linspace(0, 1, fi)
st = np.stack([L, R], 1) * fade[:, None]
st = np.tanh(st / np.abs(st).max() * 1.4) * 0.8
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "trilha.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype("<i2").tobytes())
print(out)
