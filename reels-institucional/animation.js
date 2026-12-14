/* VeronaFood — Reels institucional
   Timeline GSAP determinística: 15 s, 60 fps, 900 quadros.
   Nada depende do relógio: cada quadro é tl.time(n / 60).

   API para o renderizador (render/render.js):
     window.VF.ready      Promise resolvida com fontes e imagens carregadas
     window.VF.seek(n)    posiciona a animação no quadro n (0–899)
     window.VF.sfx        lista de efeitos sonoros {type, t, gain} sincronizados à timeline
*/
(function () {
  "use strict";
  gsap.registerPlugin(CustomEase, DrawSVGPlugin, MorphSVGPlugin);

  const FPS = 60, DURATION = 15, FRAMES = FPS * DURATION;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  // curvas: saída longa e macia; entrada/saída para movimentos de câmera e cortinas
  CustomEase.create("out", "M0,0 C0.16,1 0.3,1 1,1");
  CustomEase.create("inOut", "M0,0 C0.76,0 0.24,1 1,1");
  CustomEase.create("in", "M0,0 C0.6,0 0.9,0.4 1,1");

  const tl = gsap.timeline({ paused: true, defaults: { ease: "out", duration: 0.6 } });
  const sfx = [];
  const cue = (type, t, gain = 1) => sfx.push({ type, t: +t.toFixed(3), gain });

  // visibilidade de cena (reversível ao voltar na timeline)
  const show = (sel, from, to) => {
    tl.set(sel, { visibility: "visible" }, from);
    if (to !== undefined) tl.set(sel, { visibility: "hidden" }, to);
  };
  // revelação por máscara: a linha sobe de dentro do próprio recorte
  const rise = (targets, at, opts = {}) =>
    tl.fromTo(targets, { yPercent: 140, filter: "blur(6px)" },
      { yPercent: 0, filter: "blur(0px)", duration: 0.62, stagger: 0.085, ...opts }, at);
  const sink = (targets, at, opts = {}) =>
    tl.to(targets, { yPercent: -140, duration: 0.34, ease: "in", stagger: 0.03, ...opts }, at);

  /* ---------------- estados iniciais (fora da timeline) ---------------- */
  gsap.set("#bg2, #bg4", { clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set("#bg3", { clipPath: "circle(0px at 520px 710px)" });
  gsap.set("#bg5", { clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set("#bg6", { clipPath: "circle(0px at 520px 470px)" });

  /* =====================================================================
     CENA 01 | 0–2 s — linha > cápsula > símbolo; pergunta
     ===================================================================== */
  // o símbolo usa as coordenadas do ícone oficial (≈ 0–280 × 0–250)
  const S = 0.9, GX = 104, GY = 270;                 // posição final do símbolo no quadro
  const CX = 136, CY = 125;                           // centro do ícone, em coordenadas do ícone
  $("#s1-mark").setAttribute("transform", `translate(${GX} ${GY}) scale(${S})`);
  const toIcon = (x) => (x - GX) / S;
  const pill = (cx, cy, w, h) => {
    const r = h / 2, x0 = cx - w / 2 + r, x1 = cx + w / 2 - r, y0 = cy - r, y1 = cy + r;
    return `M${x0},${y0} L${x1},${y0} A${r},${r} 0 0 1 ${x1},${y1} L${x0},${y1} A${r},${r} 0 0 1 ${x0},${y0} Z`;
  };
  const lineH = 7 / S;
  const pathStart = pill(toIcon(-40), CY, lineH, lineH);                                 // ponto fora do quadro
  const pathLine = pill((toIcon(-40) + toIcon(1120)) / 2, CY, toIcon(1120) - toIcon(-40), lineH); // linha atravessando a tela
  const pathCaps = pill(CX, CY, 236, 92);                                                // cápsula
  const pathArc = "M47 222C7 190 -4 135 18 83C40 28 98 -1 153 8C222 17 273 81 261 162C265 91 220 30 158 21C101 12 49 43 29 91C9 139 16 187 47 222Z";
  $("#s1-shape").setAttribute("d", pathStart);

  show("#s1", 0, 2.0);
  tl.to("#s1-shape", { morphSVG: pathLine, duration: 0.34, ease: "inOut" }, 0.0);
  cue("whoosh", 0.0, 0.8);
  tl.to("#s1-shape", { morphSVG: pathCaps, duration: 0.28, ease: "inOut" }, 0.32);
  tl.to("#s1-shape", { morphSVG: { shape: pathArc, shapeIndex: "auto" }, duration: 0.36, ease: "inOut" }, 0.58);
  tl.fromTo("#s1-cutlery path", { scaleY: 0, transformOrigin: "50% 100%", opacity: 0 },
    { scaleY: 1, opacity: 1, duration: 0.42, stagger: 0.06 }, 0.78);
  tl.fromTo("#s1-leaf", { scaleX: 0, transformOrigin: "0% 50%", opacity: 0 },
    { scaleX: 1, opacity: 1, duration: 0.45 }, 0.84);
  

  rise("#s1 .s1-title .mask:not(.mask-serif) .ln", 0.36);
  tl.fromTo("#s1-seguro", { letterSpacing: "0.22em" }, { letterSpacing: "-0.02em", duration: 0.8, ease: "out" }, 0.66);
  tl.fromTo("#s1-seguro .ch", { yPercent: 130, opacity: 0, filter: "blur(10px)" },
    { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.46, stagger: 0.03 }, 0.66);
  cue("impact", 0.7, 0.9);

  // saída: cortina vinho sobe e empurra a cena 01
  tl.to("#bg2", { clipPath: "inset(0% 0% 0% 0%)", duration: 0.32, ease: "inOut" }, 1.8);
  tl.to("#s1 > *", { y: -260, opacity: 0, duration: 0.2, ease: "in" }, 1.8);
  cue("whoosh", 1.78, 0.9);

  /* =====================================================================
     CENA 02 | 2–5 s — íris revela Bárbara; anel tipográfico
     ===================================================================== */
  show("#s2", 1.98, 5.0);
  show("#bg2", 0, 5.4);
  tl.fromTo("#s2-photo", { clipPath: "circle(0% at 50% 50%)" },
    { clipPath: "circle(50% at 50% 50%)", duration: 0.6, ease: "out" }, 2.02);
  tl.fromTo("#s2-photo img", { scale: 1.32 }, { scale: 1.08, duration: 0.9, ease: "out" }, 2.02);
  tl.to("#s2-photo img", { scale: 1.0, duration: 1.75, ease: "none" }, 2.92);
  tl.fromTo(".s2-cam", { scale: 1.07, y: 14 }, { scale: 1.0, y: 0, duration: 2.75, ease: "power1.out" }, 2.0);
  tl.fromTo("#s2-ring-line", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.7, ease: "inOut" }, 2.15);
  tl.fromTo("#s2-ring .ring-text", { opacity: 0 }, { opacity: 1, duration: 0.5 }, 2.3);
  tl.fromTo("#s2-ring", { rotation: -40, svgOrigin: "380 380" }, { rotation: 22, svgOrigin: "380 380", duration: 2.8, ease: "none" }, 2.0);
  cue("whoosh", 2.0, 0.5);

  rise(["#s2 .name", "#s2 .role"], 2.42, { stagger: 0.14 });
  cue("impact", 2.45, 0.7);
  tl.fromTo("#s2-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.5 }, 2.72);
  rise("#s2 .tagline .ln", 2.82, { stagger: 0.12 });

  // saída: textos saem pela máscara; a íris fecha no centro da foto (match cut para a íris da cena 03)
  sink(["#s2 .tagline .ln", "#s2 .role", "#s2 .name"], 4.55);
  tl.to("#s2-rule", { scaleX: 0, transformOrigin: "100% 50%", duration: 0.3, ease: "in" }, 4.55);
  tl.to("#s2-ring", { opacity: 0, scale: 0.86, transformOrigin: "50% 50%", duration: 0.32, ease: "in" }, 4.6);
  tl.to("#s2-photo", { clipPath: "circle(0% at 50% 50%)", duration: 0.34, ease: "in" }, 4.62);
  cue("whoosh", 4.66, 0.8);

  /* =====================================================================
     CAPÍTULOS 01–03 | 5–11 s
     ===================================================================== */
  const DH = 220; // altura de um dígito
  show("#num", 4.95, 10.96);
  show("#num-line", 4.95, 10.96);
  tl.fromTo("#d1", { y: DH }, { y: 0, duration: 0.5 }, 5.12);
  tl.fromTo("#d2", { y: DH }, { y: -DH, duration: 0.6 }, 5.12);       // conta 0 → 1
  tl.fromTo("#num-line", { scaleX: 0 }, { scaleX: 1, duration: 0.6 }, 5.3);

  const enterChapter = (id, at) => {
    show(id, at - 0.06);
    rise(`${id} .ch-title .ln`, at + 0.1);
    rise(`${id} .ch-sub .ln`, at + 0.32);
    cue("impact", at + 0.12, 0.6);
  };
  const exitChapter = (id, at) => {
    sink(`${id} .ch-sub .ln, ${id} .ch-title .ln`, at);
    tl.to(`${id} .info, ${id} .cards`, { y: -70, opacity: 0, duration: 0.22, ease: "in" }, at);
    tl.set(id, { visibility: "hidden" }, at + 0.34);
    cue("whoosh", at + 0.02, 0.75);
  };

  /* ---- 01 Controle de qualidade (bg preto, abre em íris a partir do ponto onde a foto fechou) ---- */
  show("#bg3", 0, 7.4);
  tl.to("#bg3", { clipPath: "circle(1500px at 520px 710px)", duration: 0.55, ease: "inOut" }, 4.88);
  enterChapter("#s3", 5.0);
  tl.fromTo("#s3-board > rect", { drawSVG: "0%", fillOpacity: 0 }, { drawSVG: "100%", fillOpacity: 1, duration: 0.55, ease: "inOut", stagger: 0.1 }, 5.25);
  tl.fromTo("#s3-board .box", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.35, stagger: 0.08 }, 5.45);
  tl.fromTo("#s3-board .bar, #s3-board .bar2", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.4, stagger: 0.05 }, 5.5);
  tl.set("#s3 .ck", { drawSVG: "0%" }, 0);
  ["#s3-r1", "#s3-r2", "#s3-r3"].forEach((r, i) => {
    const t = 5.88 + i * 0.25;
    tl.to(`${r} .ck`, { drawSVG: "100%", duration: 0.2, ease: "power2.out" }, t);
    tl.fromTo(`${r} .box`, { fill: "rgba(184,106,122,0)" }, { fill: "rgba(184,106,122,.22)", duration: 0.2 }, t);
    cue("click", t, 0.8);
  });
  // lupa percorre os itens
  tl.fromTo("#s3-lens", { x: 300, y: 70, opacity: 0, scale: 0.7, transformOrigin: "50% 50%" },
    { x: 300, y: 150, opacity: 1, scale: 1, duration: 0.4 }, 5.62);
  tl.to("#s3-lens", { y: 280, duration: 0.25, ease: "inOut" }, 6.0);
  tl.to("#s3-lens", { y: 410, duration: 0.25, ease: "inOut" }, 6.25);
  // termômetro: o mercúrio sobe até a faixa de controle
  tl.fromTo("#s3-thermo-body", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.55, ease: "inOut" }, 5.38);
  tl.fromTo("#s3-thermo .ticks line", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.25, stagger: 0.05 }, 5.6);
  tl.fromTo("#s3-thermo .band", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.4 }, 5.75);
  tl.fromTo("#s3-thermo circle.merc", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.3 }, 5.62);
  tl.fromTo("#s3-merc", { opacity: 0 }, { opacity: 1, duration: 0.1 }, 5.72);
  tl.fromTo("#s3-merc", { attr: { y: 430, height: 30 } }, { attr: { y: 200, height: 260 }, duration: 0.8, ease: "power2.inOut" }, 5.75);
  exitChapter("#s3", 6.66);

  /* ---- 02 Adequação sanitária (bg vinho, cortina de baixo para cima) ---- */
  show("#bg4", 0, 9.4);
  tl.to("#bg4", { clipPath: "inset(0% 0% 0% 0%)", duration: 0.36, ease: "inOut" }, 6.8);
  tl.to("#d2", { y: -2 * DH, duration: 0.55, ease: "inOut" }, 6.85);              // 1 → 2
  tl.to("#num-line", { backgroundColor: "#F5EDE4", duration: 0.3 }, 6.85);
  enterChapter("#s4", 7.0);
  tl.fromTo("#s4-docs > g", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.05 }, 7.12);
  tl.fromTo("#s4-doc3", { rotation: 0, x: 0 }, { rotation: -11, x: -34, svgOrigin: "415 480", duration: 0.55 }, 7.3);
  tl.fromTo("#s4-doc2", { rotation: 0, x: 0 }, { rotation: -5, x: -14, svgOrigin: "415 480", duration: 0.55 }, 7.34);
  tl.fromTo("#s4-doc1 .bar", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.35 }, 7.35);
  tl.set("#s4 .ck", { drawSVG: "0%" }, 0);
  ["#s4-l1", "#s4-l2", "#s4-l3", "#s4-l4"].forEach((r, i) => {
    const t = 7.5 + i * 0.16;
    tl.fromTo(`${r} .bar2`, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.3 }, t - 0.06);
    tl.to(`${r} .ck`, { drawSVG: "100%", duration: 0.18, ease: "power2.out" }, t + 0.1);
    cue("click", t + 0.1, 0.7);
  });
  tl.fromTo("#s4-manual", { x: -90, rotation: -6, opacity: 0, svgOrigin: "125 400" },
    { x: 0, rotation: 0, opacity: 1, duration: 0.6 }, 7.4);
  tl.fromTo("#s4-seal", { x: 640, y: 430, scale: 1.7, opacity: 0, transformOrigin: "50% 50%" },
    { scale: 1, opacity: 1, duration: 0.32, ease: "back.out(2.2)" }, 8.18);
  tl.fromTo("#s4-seal .seal-ck", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.25 }, 8.32);
  tl.fromTo("#s4-seal .seal-in", { rotation: -60, transformOrigin: "50% 50%" }, { rotation: 0, duration: 0.6 }, 8.18);
  cue("impact", 8.22, 0.6);
  exitChapter("#s4", 8.66);

  /* ---- 03 Equipes capacitadas (bg preto) ---- */
  show("#bg5", 0, 11.4);
  tl.to("#bg5", { clipPath: "inset(0% 0% 0% 0%)", duration: 0.36, ease: "inOut" }, 8.8);
  tl.to("#d2", { y: -3 * DH, duration: 0.55, ease: "inOut" }, 8.85);              // 2 → 3
  tl.to("#num-line", { backgroundColor: "#B86A7A", duration: 0.3 }, 8.85);
  enterChapter("#s5", 9.0);
  tl.fromTo("#s5 .card", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.1 }, 9.22);
  tl.fromTo("#s5 .card .st", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.5, stagger: 0.02, ease: "inOut" }, 9.3);
  tl.fromTo("#s5 .card .label", { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.1 }, 9.36);
  tl.set("#s5 .drop", { y: -14, opacity: 0 }, 0);
  tl.to("#s5 .drop", { keyframes: { y: [-14, 0, 16], opacity: [0, 1, 0] }, duration: 0.5, ease: "power1.in", stagger: 0.16, repeat: 1 }, 9.5);
  tl.fromTo("#s5 .drop", { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, immediateRender: false, stagger: 0.1 }, 10.2);
  tl.set("#s5 .cardck path", { drawSVG: "0%" }, 0);
  ["#s5-c1", "#s5-c2", "#s5-c3"].forEach((c, i) => {
    const t = 9.72 + i * 0.26;
    tl.to(c, { borderColor: "rgba(184,106,122,1)", backgroundColor: "rgba(184,106,122,.12)", duration: 0.25 }, t);
    tl.to(`${c} .cardck path`, { drawSVG: "100%", duration: 0.22, ease: "power2.out" }, t + 0.04);
    cue("click", t + 0.04, 0.65);
  });

  // saída dos capítulos: número e linha saem junto
  sink("#s5 .ch-sub .ln, #s5 .ch-title .ln", 10.62);
  tl.to("#s5 .cards", { y: -70, opacity: 0, duration: 0.22, ease: "in" }, 10.62);
  tl.to("#d1, #d2", { y: "-=" + DH, duration: 0.3, ease: "in" }, 10.62);
  tl.to("#num-line", { scaleX: 0, transformOrigin: "100% 50%", duration: 0.28, ease: "in" }, 10.62);
  tl.set("#s5", { visibility: "hidden" }, 10.96);

  /* =====================================================================
     CENA 06 | 11–15 s — assinatura
     ===================================================================== */
  show("#bg6", 0);
  tl.to("#bg6", { clipPath: "circle(2100px at 520px 470px)", duration: 0.6, ease: "inOut" }, 10.8);
  cue("whoosh", 10.8, 0.9);
  show("#s6", 10.9);
  tl.fromTo("#s6-photo", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(50% at 50% 50%)", duration: 0.6 }, 10.98);
  tl.fromTo("#s6-photo img", { scale: 1.3 }, { scale: 1.06, duration: 0.9 }, 10.98);
  tl.to("#s6-photo img", { scale: 1.0, duration: 3.1, ease: "none" }, 11.88);
  tl.fromTo("#s6-ring", { drawSVG: "0%", rotation: -90, svgOrigin: "220 220" }, { drawSVG: "100%", duration: 0.8, ease: "inOut" }, 11.1);
  rise("#s6 .s6-claims .ln", 11.32, { stagger: 0.16 });
  cue("impact", 11.34, 0.7);

  tl.fromTo("#s6-logo", { clipPath: "inset(0% 100% 0% 0%)", y: 16 },
    { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.7, ease: "inOut" }, 11.9);
  tl.fromTo("#s6-handle", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power1.inOut" }, 12.4);
  tl.fromTo("#s6-btn", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2)" }, 12.72);

  // toque no botão: Seguir → Seguindo
  const TAP = 13.22;
  tl.fromTo("#s6-tap", { scale: 0.3, opacity: 0 }, { scale: 0.3, opacity: 0.9, duration: 0.08, ease: "none" }, TAP - 0.08);
  tl.to("#s6-tap", { scale: 1.6, opacity: 0, duration: 0.5, ease: "power2.out" }, TAP);
  tl.to("#s6-btn", { scale: 0.92, duration: 0.09, ease: "power2.out" }, TAP);
  tl.to("#s6-btn", { scale: 1, duration: 0.3, ease: "back.out(3)" }, TAP + 0.09);
  tl.to("#s6-btn", { backgroundColor: "rgba(245,237,228,0)", duration: 0.22 }, TAP + 0.06);
  tl.to("#s6-btn .l-seguir", { opacity: 0, yPercent: -40, duration: 0.18 }, TAP + 0.04);
  tl.fromTo("#s6-btn .l-seguindo", { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.26 }, TAP + 0.1);
  tl.fromTo("#s6-btn .l-seguindo path", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.25 }, TAP + 0.18);
  cue("tap", TAP, 1);

  rise("#s6 .s6-cta .ln", 13.5);
  cue("signature", 13.62, 1);

  // fecha a timeline em exatamente 15 s
  tl.set({}, {}, DURATION);
  if (Math.abs(tl.duration() - DURATION) > 1e-6) console.warn("duração inesperada", tl.duration());

  /* ---------------- API ---------------- */
  const seek = (frame) => { tl.time(Math.min(frame, FRAMES - 1) / FPS, false); };
  const imgs = [...document.images].map((im) => im.decode ? im.decode().catch(() => {}) : Promise.resolve());
  // anel tipográfico: ajusta o espaçamento para o texto fechar a circunferência sem emenda
  const fitRing = () => {
    const tp = $("#s2-ring textPath"), txt = $("#s2-ring .ring-text");
    const C = 2 * Math.PI * 342, n = tp.textContent.length;
    txt.style.letterSpacing = "0px";
    const L0 = txt.getComputedTextLength();
    txt.style.letterSpacing = ((C - L0) / n).toFixed(3) + "px";
  };
  const ready = Promise.all([document.fonts.ready, ...imgs]).then(() => { fitRing(); seek(0); return true; });
  window.VF = { tl, seek, ready, sfx: sfx.sort((a, b) => a.t - b.t), FPS, FRAMES, DURATION };

  /* ---------------- modo de renderização ---------------- */
  const params = new URLSearchParams(location.search);
  if (params.has("render")) {
    document.body.classList.add("render");
    // sobreposições de conferência só quando pedidas explicitamente (nunca no MP4)
    if (params.has("safe")) $("#safe").hidden = false;
    if (params.has("ig")) $("#ig").hidden = false;
    return;
  }

  /* ---------------- modo de pré-visualização ---------------- */
  const stage = $("#stage"), vp = $("#viewport");
  const fit = () => {
    const k = Math.min(vp.clientWidth / 1080, vp.clientHeight / 1920);
    stage.style.transform = `scale(${k})`;
    stage.style.margin = `${(1920 * k - 1920) / 2}px ${(1080 * k - 1080) / 2}px`;
  };
  addEventListener("resize", fit); fit();

  const ctl = $("#controls"); ctl.hidden = false;
  const play = $("#c-play"), scrub = $("#c-scrub"), out = $("#c-time");
  scrub.max = FRAMES - 1;
  let playing = false, t0 = 0, f0 = 0, frame = 0;
  const draw = (f) => {
    frame = Math.max(0, Math.min(FRAMES - 1, Math.round(f)));
    seek(frame); scrub.value = frame;
    out.value = `${(frame / FPS).toFixed(2).replace(".", ",")} s · quadro ${frame}`;
  };
  const loop = (now) => {
    if (!playing) return;
    const f = f0 + ((now - t0) / 1000) * FPS;
    if (f >= FRAMES - 1) { draw(FRAMES - 1); setPlaying(false); return; }
    draw(f); requestAnimationFrame(loop);
  };
  const setPlaying = (p) => {
    playing = p; play.textContent = p ? "Pausar" : "Reproduzir";
    if (p) { if (frame >= FRAMES - 1) frame = 0; f0 = frame; t0 = performance.now(); requestAnimationFrame(loop); }
  };
  play.onclick = () => setPlaying(!playing);
  $("#c-restart").onclick = () => { draw(0); setPlaying(true); };
  scrub.oninput = () => { setPlaying(false); draw(+scrub.value); };
  $("#c-safe").onchange = (e) => { $("#safe").hidden = !e.target.checked; };
  $("#c-ig").onchange = (e) => { $("#ig").hidden = !e.target.checked; };
  addEventListener("keydown", (e) => {
    if (e.code === "Space") { e.preventDefault(); setPlaying(!playing); }
    if (e.code === "ArrowRight") { setPlaying(false); draw(frame + (e.shiftKey ? 60 : 1)); }
    if (e.code === "ArrowLeft") { setPlaying(false); draw(frame - (e.shiftKey ? 60 : 1)); }
  });
  ready.then(() => {
    const f = parseInt(params.get("f") || "0", 10);
    if (params.has("safe")) { $("#c-safe").checked = true; $("#safe").hidden = false; }
    if (params.has("ig")) { $("#c-ig").checked = true; $("#ig").hidden = false; }
    draw(f);
  });
})();
