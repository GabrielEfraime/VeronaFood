/* VeronaFood — Reels institucional com narração
   Timeline GSAP determinística: 45 s, 60 fps, 2700 quadros.
   Nada depende do relógio: cada quadro é tl.time(n / 60).
   Os tempos das falas vêm de audio/roteiro.js; cada cena se ancora neles.

   API para o renderizador (render/render.js):
     window.VF.ready      Promise resolvida com fontes e imagens carregadas
     window.VF.seek(n)    posiciona a animação no quadro n
     window.VF.sfx        efeitos sonoros {type, t, gain} sincronizados à timeline
*/
(function () {
  "use strict";
  gsap.registerPlugin(CustomEase, DrawSVGPlugin, MorphSVGPlugin);

  const ROT = window.ROTEIRO;
  const FPS = 60, DURATION = ROT.duracao, FRAMES = FPS * DURATION;
  const $ = (s) => document.querySelector(s);
  const SEG = (id) => ROT.segmentos.find((s) => s.id === id);
  const N = (id) => SEG(id).inicio;                                   // início da fala
  const M = (id, palavra) => N(id) + ((SEG(id).marcas || {})[palavra] ?? 0); // início de uma palavra

  CustomEase.create("out", "M0,0 C0.16,1 0.3,1 1,1");
  CustomEase.create("inOut", "M0,0 C0.76,0 0.24,1 1,1");
  CustomEase.create("in", "M0,0 C0.6,0 0.9,0.4 1,1");

  const tl = gsap.timeline({ paused: true, defaults: { ease: "out", duration: 0.6 } });
  const sfx = [];
  const cue = (type, t, gain = 1) => sfx.push({ type, t: +t.toFixed(3), gain });

  const show = (sel, from, to) => {
    tl.set(sel, { visibility: "visible" }, from);
    if (to !== undefined) tl.set(sel, { visibility: "hidden" }, to);
  };
  const rise = (targets, at, opts = {}) =>
    tl.fromTo(targets, { yPercent: 140, filter: "blur(6px)" },
      { yPercent: 0, filter: "blur(0px)", duration: 0.62, stagger: 0.085, ...opts }, at);
  const sink = (targets, at, opts = {}) =>
    tl.to(targets, { yPercent: -140, duration: 0.34, ease: "in", stagger: 0.03, ...opts }, at);
  // palavra-chave que entra quando é falada e sai quando chega a próxima
  const keywords = (id, times) => {
    const kws = document.querySelectorAll(`${id} .kw`);
    tl.set(kws, { yPercent: 140 }, 0);
    kws.forEach((k, i) => {
      rise(k, times[i]);
      if (i < kws.length - 1) tl.to(k, { yPercent: -140, duration: 0.3, ease: "in" }, times[i + 1] - 0.12);
    });
  };

  /* ---------------- marcos ---------------- */
  const T12 = 4.0;            // cena 1 → 2
  const T23 = N("04") - 0.65; // cena 2 → capítulo 01
  const T34 = N("06") - 0.5;  // 01 → 02
  const T45 = N("08") - 0.5;  // 02 → 03
  const T56 = N("10") - 0.6;  // 03 → assinatura

  gsap.set("#bg2, #bg4, #bg5", { clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set("#bg3", { clipPath: "circle(0px at 520px 710px)" });
  gsap.set("#bg6", { clipPath: "circle(0px at 520px 470px)" });

  /* =====================================================================
     CENA 01 — linha > cápsula > símbolo; pergunta
     ===================================================================== */
  const S = 0.9, GX = 104, GY = 270, CX = 136, CY = 125;
  $("#s1-mark").setAttribute("transform", `translate(${GX} ${GY}) scale(${S})`);
  const toIcon = (x) => (x - GX) / S;
  const pill = (cx, cy, w, h) => {
    const r = h / 2, x0 = cx - w / 2 + r, x1 = cx + w / 2 - r, y0 = cy - r, y1 = cy + r;
    return `M${x0},${y0} L${x1},${y0} A${r},${r} 0 0 1 ${x1},${y1} L${x0},${y1} A${r},${r} 0 0 1 ${x0},${y0} Z`;
  };
  const lineH = 7 / S;
  const pathStart = pill(toIcon(-40), CY, lineH, lineH);
  const pathLine = pill((toIcon(-40) + toIcon(1120)) / 2, CY, toIcon(1120) - toIcon(-40), lineH);
  const pathCaps = pill(CX, CY, 236, 92);
  const pathArc = "M47 222C7 190 -4 135 18 83C40 28 98 -1 153 8C222 17 273 81 261 162C265 91 220 30 158 21C101 12 49 43 29 91C9 139 16 187 47 222Z";
  $("#s1-shape").setAttribute("d", pathStart);

  show("#s1", 0, T12 + 0.22);
  tl.to("#s1-shape", { morphSVG: pathLine, duration: 0.4, ease: "inOut" }, 0.0);
  cue("whoosh", 0.0, 0.7);
  tl.to("#s1-shape", { morphSVG: pathCaps, duration: 0.32, ease: "inOut" }, 0.38);
  tl.to("#s1-shape", { morphSVG: { shape: pathArc, shapeIndex: "auto" }, duration: 0.42, ease: "inOut" }, 0.68);
  tl.fromTo("#s1-cutlery path", { scaleY: 0, transformOrigin: "50% 100%", opacity: 0 },
    { scaleY: 1, opacity: 1, duration: 0.45, stagger: 0.06 }, 0.92);
  tl.fromTo("#s1-leaf", { scaleX: 0, transformOrigin: "0% 50%", opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.5 }, 0.98);

  rise("#s1 .s1-title .mask:not(.mask-serif) .ln", N("01") - 0.35, { stagger: 0.16 });
  tl.fromTo("#s1-seguro", { letterSpacing: "0.22em" }, { letterSpacing: "-0.02em", duration: 1.0 }, N("01") + 1.3);
  tl.fromTo("#s1-seguro .ch", { yPercent: 130, opacity: 0, filter: "blur(10px)" },
    { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.5, stagger: 0.035 }, N("01") + 1.3);
  cue("impact", N("01") + 1.34, 0.6);
  // câmera: aproximação lenta enquanto a pergunta fica no ar
  tl.fromTo(".s1-title", { scale: 1, transformOrigin: "0% 50%" }, { scale: 1.05, duration: T12 - 1.2, ease: "none" }, 1.2);

  tl.to("#bg2", { clipPath: "inset(0% 0% 0% 0%)", duration: 0.34, ease: "inOut" }, T12);
  tl.to("#s1 > *", { y: -260, opacity: 0, duration: 0.22, ease: "in" }, T12);
  cue("whoosh", T12 - 0.02, 0.8);

  /* =====================================================================
     CENA 02 — íris revela Bárbara; anel tipográfico
     ===================================================================== */
  const D2 = T23 + 0.4 - (T12 + 0.2);   // duração em cena
  show("#s2", T12 + 0.18, T23 + 0.42);
  show("#bg2", 0, T23 + 0.8);
  tl.fromTo("#s2-photo", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(50% at 50% 50%)", duration: 0.65 }, T12 + 0.22);
  const s2a = T12 + 0.2, s2b = T23 + 0.3;           // cena 02 no ar
  const kSeg = M("02", "segurança");
  // foto: entrada com zoom, depois câmera lenta com deriva lateral (Ken Burns)
  tl.fromTo("#s2-photo img", { scale: 1.32, xPercent: 0 }, { scale: 1.12, duration: 0.9 }, T12 + 0.22);
  tl.to("#s2-photo img", { scale: 1.02, xPercent: -2.5, duration: kSeg - (T12 + 1.12), ease: "sine.inOut" }, T12 + 1.12);
  tl.to("#s2-photo img", { scale: 1.1, xPercent: 1.5, duration: s2b - kSeg, ease: "sine.inOut" }, kSeg);
  // câmera da composição: assenta na entrada; em "segurança dos alimentos" sobe e recua para abrir espaço à frase
  tl.fromTo(".s2-cam", { scale: 1.07, y: 14 }, { scale: 1.0, y: 0, duration: kSeg - s2a, ease: "power1.out" }, s2a);
  tl.to(".s2-cam", { scale: 0.94, y: -34, duration: 1.1, ease: "inOut" }, kSeg - 0.1);
  tl.to(".s2-cam", { scale: 0.92, y: -40, duration: s2b - kSeg - 1.0, ease: "none" }, kSeg + 1.0);
  // anel: traçado, texto, rotação contínua e satélite que percorre o anel em sentido contrário
  tl.fromTo("#s2-ring-line", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.8, ease: "inOut" }, T12 + 0.35);
  tl.fromTo("#s2-ring .ring-text", { opacity: 0 }, { opacity: 1, duration: 0.6 }, T12 + 0.5);
  tl.fromTo("#s2-ring", { rotation: -40, transformOrigin: "50% 50%" }, { rotation: 75, duration: s2b - s2a, ease: "none" }, s2a);
  tl.fromTo("#s2-orbit", { drawSVG: "0%", opacity: 0 }, { drawSVG: "100%", opacity: 1, duration: 1.0, ease: "inOut" }, T12 + 0.6);
  tl.fromTo("#s2-orbit", { rotation: 0, svgOrigin: "380 380" }, { rotation: -160, svgOrigin: "380 380", duration: s2b - s2a, ease: "none" }, s2a);
  tl.fromTo("#s2-sat", { rotation: 0, svgOrigin: "380 380", opacity: 0 }, { rotation: -330, svgOrigin: "380 380", duration: s2b - s2a, ease: "none" }, s2a);
  tl.to("#s2-sat", { opacity: 1, duration: 0.4 }, T12 + 1.0);
  // as palavras do anel acendem uma a uma enquanto a frase é dita
  tl.set("#s2-ring tspan", { fillOpacity: 0.42 }, 0);
  ["q", "s", "c"].forEach((w, i) => {
    const t = kSeg + i * 0.55;
    tl.to(`#s2-ring .w-${w}`, { fillOpacity: 1, duration: 0.3 }, t);
    tl.to(`#s2-ring .w-${w}`, { fillOpacity: 0.42, duration: 0.6 }, t + 0.9);
  });
  tl.to("#s2-ring tspan", { fillOpacity: 1, duration: 0.5 }, N("03") + 1.6);

  // nome letra a letra, cargo com abertura de espaçamento
  tl.fromTo("#s2 .name .nc", { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.03 }, M("02", "Bárbara") - 0.2);
  cue("impact", M("02", "Bárbara") - 0.16, 0.45);
  tl.fromTo("#s2 .role", { yPercent: 140, letterSpacing: "0.45em", opacity: 0 }, { yPercent: 0, letterSpacing: "0.15em", opacity: 0.88, duration: 0.9 }, M("02", "nutricionista") - 0.15);
  tl.fromTo("#s2-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.5 }, M("02", "nutricionista") + 0.4);
  // "Segurança dos alimentos é coisa séria."
  rise("#s2 .tagline .ln", N("03") - 0.1, { stagger: 0.45 });
  tl.fromTo("#s2-ul", { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "inOut" }, N("03") + 1.2);

  sink(["#s2 .tagline .ln", "#s2 .role", "#s2 .name"], T23 - 0.15);
  tl.to("#s2-ul", { scaleX: 0, transformOrigin: "100% 50%", duration: 0.25, ease: "in" }, T23 - 0.15);
  tl.to("#s2-rule", { scaleX: 0, transformOrigin: "100% 50%", duration: 0.3, ease: "in" }, T23 - 0.15);
  tl.to("#s2-ring", { opacity: 0, scale: 0.86, transformOrigin: "50% 50%", duration: 0.32, ease: "in" }, T23 - 0.1);
  tl.to("#s2-photo", { clipPath: "circle(0% at 50% 50%)", duration: 0.34, ease: "in" }, T23 - 0.08);
  cue("whoosh", T23 - 0.05, 0.7);

  /* =====================================================================
     CAPÍTULOS 01–03
     ===================================================================== */
  const DH = 220;
  show("#num", T23 + 0.3, T56 + 0.36);
  show("#num-line", T23 + 0.3, T56 + 0.36);
  tl.fromTo("#d1", { y: DH }, { y: 0, duration: 0.5 }, T23 + 0.55);
  tl.fromTo("#d2", { y: DH }, { y: -DH, duration: 0.6 }, T23 + 0.55);
  tl.fromTo("#num-line", { scaleX: 0 }, { scaleX: 1, duration: 0.6 }, T23 + 0.75);

  const enterChapter = (id, titleAt) => {
    show(id, titleAt - 0.3);
    rise(`${id} .ch-title .ln`, titleAt - 0.1);
    cue("impact", titleAt - 0.06, 0.45);
  };
  const drift = (sel, from, to) => tl.fromTo(sel, { y: 0 }, { y: -14, duration: to - from, ease: "none" }, from);
  const exitChapter = (id, at, extra = "") => {
    sink(`${id} .ch-sub .ln, ${id} .ch-title .ln`, at);
    tl.to(`${id} .info, ${id} .cards${extra}`, { y: "-=70", opacity: 0, duration: 0.22, ease: "in" }, at);
    tl.set(id, { visibility: "hidden" }, at + 0.36);
    cue("whoosh", at + 0.05, 0.7);
  };

  /* ---- 01 Controle de qualidade ---- */
  const k5 = N("05");
  show("#bg3", 0, T34 + 0.8);
  tl.to("#bg3", { clipPath: "circle(1500px at 520px 710px)", duration: 0.6, ease: "inOut" }, T23 + 0.18);
  enterChapter("#s3", N("04"));
  keywords("#s3", [k5 - 0.05, M("05", "temperatura") - 0.05, M("05", "inspeção") - 0.05, M("05", "para")]);
  tl.fromTo("#s3-board > rect", { drawSVG: "0%", fillOpacity: 0 }, { drawSVG: "100%", fillOpacity: 1, duration: 0.6, ease: "inOut", stagger: 0.1 }, N("04") + 0.3);
  tl.fromTo("#s3-board .box", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.35, stagger: 0.08 }, N("04") + 0.55);
  tl.fromTo("#s3-board .bar, #s3-board .bar2", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.4, stagger: 0.05 }, N("04") + 0.6);
  tl.fromTo("#s3-thermo-body", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.6, ease: "inOut" }, N("04") + 0.5);
  tl.fromTo("#s3-thermo .ticks line", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.25, stagger: 0.05 }, N("04") + 0.8);
  tl.fromTo("#s3-thermo circle.merc", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.3 }, N("04") + 0.9);
  tl.fromTo("#s3-merc", { opacity: 0, attr: { y: 430, height: 30 } }, { opacity: 1, duration: 0.1 }, N("04") + 0.95);
  // "Checklists": os itens são marcados
  tl.set("#s3 .ck", { drawSVG: "0%" }, 0);
  ["#s3-r1", "#s3-r2", "#s3-r3"].forEach((r, i) => {
    const t = k5 + 0.1 + i * 0.24;
    tl.to(`${r} .ck`, { drawSVG: "100%", duration: 0.2, ease: "power2.out" }, t);
    tl.fromTo(`${r} .box`, { fill: "rgba(184,106,122,0)" }, { fill: "rgba(184,106,122,.22)", duration: 0.2 }, t);
    cue("click", t, 0.55);
  });
  // "temperatura": o mercúrio sobe até a faixa de controle
  const kT = M("05", "temperatura"), kI = M("05", "inspeção");
  tl.fromTo("#s3-thermo .band", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.4 }, kT - 0.05);
  tl.to("#s3-merc", { attr: { y: 200, height: 260 }, duration: 0.9, ease: "power2.inOut" }, kT);
  tl.to("#s3-merc", { attr: { y: 210, height: 250 }, duration: 0.8, ease: "sine.inOut", repeat: 3, yoyo: true }, kT + 0.95);
  // "inspeção": a lupa percorre os itens
  tl.fromTo("#s3-lens", { x: 300, y: 70, opacity: 0, scale: 0.7, transformOrigin: "50% 50%" },
    { x: 300, y: 150, opacity: 1, scale: 1, duration: 0.45 }, kI - 0.1);
  tl.to("#s3-lens", { y: 280, duration: 0.4, ease: "inOut" }, kI + 0.4);
  tl.to("#s3-lens", { y: 410, duration: 0.4, ease: "inOut" }, kI + 0.85);
  tl.to("#s3-lens", { y: 215, x: 280, duration: 1.6, ease: "sine.inOut" }, kI + 1.4);
  drift("#s3 .info", N("04"), T34);
  exitChapter("#s3", T34 - 0.15);

  /* ---- 02 Adequação sanitária ---- */
  const k7 = N("07");
  show("#bg4", 0, T45 + 0.8);
  tl.to("#bg4", { clipPath: "inset(0% 0% 0% 0%)", duration: 0.38, ease: "inOut" }, T34);
  tl.to("#d2", { y: -2 * DH, duration: 0.55, ease: "inOut" }, T34 + 0.05);
  tl.to("#num-line", { backgroundColor: "#F5EDE4", duration: 0.3 }, T34 + 0.05);
  enterChapter("#s4", N("06"));
  keywords("#s4", [k7 - 0.05, M("07", "Manual") + 0.1, M("07", "seu") - 0.05]);
  tl.fromTo("#s4-docs > g", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06 }, N("06") + 0.35);
  tl.fromTo("#s4-doc1 .bar", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.4 }, N("06") + 0.6);
  // "Documentação": os documentos se abrem em leque e os itens são conferidos
  tl.fromTo("#s4-doc3", { rotation: 0, x: 0 }, { rotation: -11, x: -34, svgOrigin: "415 480", duration: 0.6 }, k7);
  tl.fromTo("#s4-doc2", { rotation: 0, x: 0 }, { rotation: -5, x: -14, svgOrigin: "415 480", duration: 0.6 }, k7 + 0.05);
  tl.set("#s4 .ck", { drawSVG: "0%" }, 0);
  tl.set("#s4 .drow .bar2", { drawSVG: "0%" }, 0);
  ["#s4-l1", "#s4-l2", "#s4-l3", "#s4-l4"].forEach((r, i) => {
    const t = k7 + 0.2 + i * 0.2;
    tl.to(`${r} .bar2`, { drawSVG: "100%", duration: 0.3 }, t - 0.08);
    tl.to(`${r} .ck`, { drawSVG: "100%", duration: 0.18, ease: "power2.out" }, t + 0.08);
    cue("click", t + 0.08, 0.5);
  });
  // "Boas Práticas": o manual entra
  tl.fromTo("#s4-manual", { x: -90, rotation: -6, opacity: 0, svgOrigin: "125 400" },
    { x: 0, rotation: 0, opacity: 1, duration: 0.65 }, M("07", "Manual") - 0.1);
  // "preparado": selo
  tl.fromTo("#s4-seal", { x: 640, y: 430, scale: 1.7, opacity: 0, transformOrigin: "50% 50%" },
    { scale: 1, opacity: 1, duration: 0.34, ease: "back.out(2.2)" }, M("07", "preparado"));
  tl.fromTo("#s4-seal .seal-ck", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.25 }, M("07", "preparado") + 0.15);
  tl.fromTo("#s4-seal .seal-in", { rotation: -60, transformOrigin: "50% 50%" }, { rotation: 30, duration: 2.0, ease: "power1.out" }, M("07", "preparado"));
  cue("impact", M("07", "preparado") + 0.04, 0.45);
  drift("#s4 .info", N("06"), T45);
  exitChapter("#s4", T45 - 0.15);

  /* ---- 03 Equipes capacitadas ---- */
  const k9 = N("09");
  show("#bg5", 0, T56 + 0.8);
  tl.to("#bg5", { clipPath: "inset(0% 0% 0% 0%)", duration: 0.38, ease: "inOut" }, T45);
  tl.to("#d2", { y: -3 * DH, duration: 0.55, ease: "inOut" }, T45 + 0.05);
  tl.to("#num-line", { backgroundColor: "#B86A7A", duration: 0.3 }, T45 + 0.05);
  enterChapter("#s5", N("08"));
  rise("#s5 .ch-sub .ln", M("09", "conhecimento") - 0.05);
  tl.set("#s5 .drop", { y: -14, opacity: 0 }, 0);
  tl.set("#s5 .cardck path", { drawSVG: "0%" }, 0);
  // cada linha entra quando o item é falado: higiene, uniforme, procedimentos
  [["#s5-c1", k9], ["#s5-c2", M("09", "uniforme")], ["#s5-c3", M("09", "procedimentos")]].forEach(([c, t], i) => {
    tl.fromTo(c, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, t - 0.3);
    tl.fromTo(`${c} .st`, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.5, stagger: 0.03, ease: "inOut" }, t - 0.25);
    tl.fromTo(`${c} .label`, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.45 }, t - 0.2);
    tl.to(c, { borderColor: "rgba(184,106,122,1)", backgroundColor: "rgba(184,106,122,.12)", duration: 0.25 }, t + 0.25);
    tl.to(`${c} .cardck path`, { drawSVG: "100%", duration: 0.22, ease: "power2.out" }, t + 0.3);
    cue("click", t + 0.3, 0.5);
  });
  tl.to("#s5 .drop", { keyframes: { y: [-14, 0, 16], opacity: [0, 1, 0] }, duration: 0.55, ease: "power1.in", stagger: 0.18, repeat: 5 }, k9 + 0.05);
  drift("#s5 .cards", N("08"), T56);

  sink("#s5 .ch-sub .ln, #s5 .ch-title .ln", T56 - 0.18);
  tl.to("#s5 .cards", { y: "-=70", opacity: 0, duration: 0.22, ease: "in" }, T56 - 0.18);
  tl.to("#d1, #d2", { y: "-=" + DH, duration: 0.3, ease: "in" }, T56 - 0.18);
  tl.to("#num-line", { scaleX: 0, transformOrigin: "100% 50%", duration: 0.28, ease: "in" }, T56 - 0.18);
  tl.set("#s5", { visibility: "hidden" }, T56 + 0.18);

  /* =====================================================================
     CENA 06 — assinatura
     ===================================================================== */
  const k11 = N("11");
  show("#bg6", 0);
  tl.to("#bg6", { clipPath: "circle(2100px at 520px 470px)", duration: 0.65, ease: "inOut" }, T56);
  cue("whoosh", T56, 0.8);
  show("#s6", T56 + 0.1);
  tl.fromTo("#s6-photo", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(50% at 50% 50%)", duration: 0.65 }, T56 + 0.18);
  tl.fromTo("#s6-photo img", { scale: 1.3 }, { scale: 1.08, duration: 0.9 }, T56 + 0.18);
  tl.to("#s6-photo img", { scale: 1.0, duration: DURATION - T56 - 1.08, ease: "none" }, T56 + 1.08);
  tl.fromTo("#s6-ring", { drawSVG: "0%", rotation: -90, svgOrigin: "220 220" }, { drawSVG: "100%", duration: 0.9, ease: "inOut" }, T56 + 0.3);
  const claims = document.querySelectorAll("#s6 .s6-claims .ln");
  rise(claims[0], N("10") - 0.1);
  rise(claims[1], M("10", "Mais confiança") - 0.1);
  cue("impact", N("10") - 0.06, 0.45);

  tl.fromTo("#s6-logo", { clipPath: "inset(0% 100% 0% 0%)", y: 16 },
    { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.8, ease: "inOut" }, k11 - 0.1);
  tl.fromTo("#s6-handle", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power1.inOut" }, k11 + 0.7);
  tl.fromTo("#s6-btn", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2)" }, k11 + 1.05);

  const TAP = M("11", "Proteja") - 0.45;
  tl.fromTo("#s6-tap", { scale: 0.3, opacity: 0 }, { scale: 0.3, opacity: 0.9, duration: 0.08, ease: "none" }, TAP - 0.08);
  tl.to("#s6-tap", { scale: 1.6, opacity: 0, duration: 0.5, ease: "power2.out" }, TAP);
  tl.to("#s6-btn", { scale: 0.92, duration: 0.09, ease: "power2.out" }, TAP);
  tl.to("#s6-btn", { scale: 1, duration: 0.3, ease: "back.out(3)" }, TAP + 0.09);
  tl.to("#s6-btn", { backgroundColor: "rgba(245,237,228,0)", duration: 0.22 }, TAP + 0.06);
  tl.to("#s6-btn .l-seguir", { opacity: 0, yPercent: -40, duration: 0.18 }, TAP + 0.04);
  tl.fromTo("#s6-btn .l-seguindo", { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.26 }, TAP + 0.1);
  tl.fromTo("#s6-btn .l-seguindo path", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.25 }, TAP + 0.18);
  cue("tap", TAP, 0.8);

  rise("#s6 .s6-cta .ln", M("11", "Proteja") - 0.1);
  cue("signature", k11 + 2.6, 0.8);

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
  // narração na prévia: gravação final se existir, senão a locução guia
  const vozes = ROT.segmentos.map((sg) => {
    const au = new Audio(`audio/narracao/${sg.id}.wav`);
    au.onerror = () => { if (!au.src.includes("/guia/")) au.src = `audio/guia/${sg.id}.wav`; };
    au.preload = "auto";
    return { t: sg.inicio, au };
  });
  const syncVoz = (sec, tocando) => vozes.forEach((v) => {
    const off = sec - v.t, dur = v.au.duration || 0;
    if (tocando && off >= 0 && off < dur) {
      if (v.au.paused) { v.au.currentTime = off; v.au.play().catch(() => {}); }
    } else if (!v.au.paused) v.au.pause();
  });
  const loop = (now) => {
    if (!playing) return;
    const f = f0 + ((now - t0) / 1000) * FPS;
    if (f >= FRAMES - 1) { draw(FRAMES - 1); setPlaying(false); return; }
    draw(f); syncVoz(f / FPS, true); requestAnimationFrame(loop);
  };
  const setPlaying = (p) => {
    playing = p; play.textContent = p ? "Pausar" : "Reproduzir";
    if (!p) syncVoz(-1, false);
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
