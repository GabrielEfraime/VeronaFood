#!/usr/bin/env node
/* Confere se todo texto visível fica na área segura (x 90–990, y 250–1570) e fora do trilho de ícones
   do Instagram (ícones a partir de x ≈ 978: limite 960 abaixo de y 1150), nos quadros pedidos. Uso: node render/areas.js 120,600,... */
const path = require("path");
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("playwright-core")); }
(async () => {
  const frames = (process.argv[2] || "").split(",").map(Number);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto("file://" + path.resolve(__dirname, "..", "index.html") + "?render"); await p.evaluate(() => VF.ready);
  let falhas = 0;
  for (const f of frames) {
    await p.evaluate((n) => VF.seek(n), f);
    const r = await p.evaluate(() => [...document.querySelectorAll(".ln, .logo, .cta")].filter((e) => {
      const s = getComputedStyle(e); if (s.visibility === "hidden") return false;
      for (let x = e; x; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.visibility === "hidden" || +cs.opacity === 0) return false; }
      const b = e.getBoundingClientRect(), m = e.closest(".mask");
      if (m) { const mb = m.getBoundingClientRect(); if (b.top >= mb.bottom - 2 || b.bottom <= mb.top + 2) return false; }  // ainda escondido na máscara
      return b.width > 0;
    }).map((e) => { const b = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 28) || e.className, l: b.left, r: b.right, y: b.top, yb: b.bottom }; }));
    r.forEach((o) => {
      const motivos = [];
      if (o.l < 80 && !o.t.startsWith("logo")) motivos.push("esq " + Math.round(o.l));
      if (o.r > 992 && !o.t.startsWith("logo")) motivos.push("dir " + Math.round(o.r));
      if (o.y < 246) motivos.push("topo " + Math.round(o.y));
      if (o.yb > 1572) motivos.push("base " + Math.round(o.yb));
      if (o.r > 960 && o.yb > 1150 && !o.t.startsWith("logo")) motivos.push("trilho " + Math.round(o.r));
      if (motivos.length) { falhas++; console.log(`quadro ${f} (${(f / 60).toFixed(2)} s) "${o.t}": ${motivos.join(", ")}`); }
    });
  }
  console.log(falhas ? `${falhas} ocorrência(s)` : `ok: ${frames.length} quadros, todo texto visível dentro da área segura`);
  await b.close();
})();
