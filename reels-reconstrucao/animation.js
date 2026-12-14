/* Verona Food · Reels 25 s — timeline GSAP determinística (60 fps, 1500 quadros).
   Nada depende do relógio: cada quadro é tl.time(n / 60). Os tempos das falas vêm de audio/roteiro.js;
   os cortes caem nos tempos da trilha (120 BPM: 1 tempo = 0,5 s).

   API para render/render.js:
     VF.ready     Promise: fontes e imagens decodificadas
     VF.seek(n)   posiciona no quadro n
     VF.sfx       efeitos sonoros {type, t, gain}
*/
(function () {
  "use strict";
  gsap.registerPlugin(CustomEase);

  const ROT = window.ROTEIRO;
  const FPS = 60, DURATION = ROT.duracao, FRAMES = FPS * DURATION;
  const $ = (s) => document.querySelector(s);
  const SEG = (id) => ROT.segmentos.find((s) => s.id === id);
  const N = (id) => SEG(id).inicio;
  const M = (id, w) => N(id) + ((SEG(id).marcas || {})[w] ?? 0);

  // curvas próprias por função (nenhuma curva serve a tudo)
  CustomEase.create("reveal", "M0,0 C0.16,1 0.24,1 1,1");          // texto: sai rápido, assenta devagar
  CustomEase.create("camera", "M0,0 C0.32,0 0.18,1 1,1");          // movimento de câmera longo
  CustomEase.create("snap", "M0,0 C0.72,0 0.08,1 1,1");            // transições: antecipa e acelera
  CustomEase.create("exit", "M0,0 C0.55,0 0.85,0.3 1,1");          // saídas: acelera para fora
  CustomEase.create("settle", "M0,0 C0.22,1.12 0.42,1 1,1");       // leve ultrapassagem (follow-through)

  const tl = gsap.timeline({ paused: true, defaults: { ease: "reveal", duration: 0.7 } });
  const sfx = [];
  const cue = (type, t, gain = 1) => sfx.push({ type, t: +t.toFixed(3), gain });
  const show = (sel, a, b) => { tl.set(sel, { visibility: "visible" }, a); if (b !== undefined) tl.set(sel, { visibility: "hidden" }, b); };
  const rise = (el, at, o = {}) => tl.fromTo(el, { yPercent: 135 }, { yPercent: 0, duration: 0.72, stagger: 0.07, ...o }, at);
  const sink = (el, at, o = {}) => tl.to(el, { yPercent: -135, duration: 0.32, ease: "exit", stagger: 0.025, ...o }, at);

  /* ========== CENA 01 · GANCHO (0–3 s) ========== */
  const T12 = 3.0;
  show("#s1", 0, T12 + 0.05);
  tl.fromTo("#s1-photo img", { scale: 1.16, yPercent: -51 }, { scale: 1.04, yPercent: -49, duration: 3.2, ease: "camera" }, 0);
  tl.fromTo("#s1-kline", { scaleX: 0 }, { scaleX: 1, duration: 0.6 }, 0.05);
  // a pergunta já está legível no primeiro quadro (vira a capa do Reels); o movimento vem da câmera e do destaque
  tl.fromTo("#s1 .hook", { y: 18 }, { y: 0, duration: 1.6, ease: "camera" }, 0);
  const fisc = M("01", "fiscalização") - 0.16;
  tl.fromTo("#s1-fisc", { yPercent: 108, scale: 1.1, transformOrigin: "0% 100%" }, { yPercent: 0, scale: 1, duration: 0.8 }, fisc);
  tl.to("#s1-photo img", { scale: 1.075, duration: 0.18, ease: "power2.out" }, fisc);           // soco de câmera
  tl.to("#s1-photo img", { scale: 1.05, duration: 0.9, ease: "camera" }, fisc + 0.18);
  tl.fromTo("#s1-marker", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "snap" }, fisc + 0.3);
  cue("impact", fisc + 0.04, 0.3);
  // match cut: o quadro inteiro se recolhe na janela da cena 02
  sink(["#s1 .hook .w", "#s1 .kicker .ln", "#s1-fisc"], T12 - 0.42, { stagger: 0.012 });
  tl.to(["#s1-marker", "#s1-kline"], { scaleX: 0, transformOrigin: "100% 50%", duration: 0.3, ease: "exit" }, T12 - 0.42);
  tl.fromTo("#s1", { clipPath: "inset(0px 0px 0px 0px)" }, { clipPath: "inset(250px 90px 740px 90px)", duration: 0.5, ease: "snap" }, T12 - 0.5);
  cue("whoosh", T12 - 0.5, 0.45);

  /* ========== CENA 02 · PROBLEMA (3–7 s) ========== */
  const T23 = 7.0;
  show("#s2", T12, T23 + 0.5);
  const cortes = [["#s2-i1", { scale: 1.16 }, { scale: 1.04 }], ["#s2-i2", { xPercent: 5, scale: 1.1 }, { xPercent: -5, scale: 1.1 }],
                  ["#s2-i3", { scale: 1.03 }, { scale: 1.14 }], ["#s2-i4", { yPercent: 4, scale: 1.12 }, { yPercent: -4, scale: 1.12 }]];
  cortes.forEach(([sel, a, b], i) => {
    const t = T12 + i;                                       // um corte por compasso de 2 tempos, na batida
    show(sel, t, i < 3 ? t + 1 : undefined);
    const pos = (o) => ({ ...o, xPercent: -50 + (o.xPercent || 0), yPercent: -50 + (o.yPercent || 0) });
    tl.fromTo(`${sel} img`, pos(a), { ...pos(b), duration: 1.15, ease: "none" }, t);
    if (i) {
      tl.fromTo(`#s2 .tag-w:nth-child(${i})`, { yPercent: 0 }, { yPercent: -110, duration: 0.3, ease: "exit" }, t - 0.06);
      tl.fromTo(`#s2 .tag-w:nth-child(${i + 1})`, { yPercent: 110 }, { yPercent: 0, duration: 0.5 }, t + 0.05);
    }
  });
  tl.set("#s2 .tag-w", { yPercent: 110 }, 0);
  tl.fromTo("#s2 .tag-w:nth-child(1)", { yPercent: 110 }, { yPercent: 0, duration: 0.5 }, T12 + 0.12);
  tl.fromTo("#s2-tagline", { scaleX: 0 }, { scaleX: 1, duration: 0.5 }, T12 + 0.05);
  rise("#s2 .t-xl:nth-child(1) .ln", T12 + 0.12);
  const kG = M("02", "Grandes") - 0.12;
  rise("#s2 .t-xl:nth-child(2) .ln", kG, { stagger: 0.12 });
  // a janela se abre para a tela inteira e escurece no vinho da cena 03
  sink(["#s2 .t-xl .ln", "#s2 .tag-w"], T23 - 0.4, { stagger: 0.02 });
  tl.to("#s2-tagline", { scaleX: 0, transformOrigin: "100% 50%", duration: 0.25, ease: "exit" }, T23 - 0.4);
  tl.to("#s2-win", { left: 0, top: 0, width: 1080, height: 1920, duration: 0.55, ease: "snap" }, T23 - 0.45);
  tl.fromTo("#s2-fill", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.in" }, T23 - 0.4);
  cue("whoosh", T23 - 0.45, 0.4);

  /* ========== CENA 03 · AUTORIDADE (7–11 s) ========== */
  const T34 = 11.0;
  show("#s3", T23, T34 + 0.1);
  tl.fromTo("#s3-back", { x: 300, opacity: 0 }, { x: -150, opacity: 1, duration: T34 - T23 + 0.2, ease: "none" }, T23);
  tl.to("#s3-back", { opacity: 1, duration: 0.01 }, T23 + 0.6);
  tl.fromTo("#s3-person", { y: 420, opacity: 0 }, { y: 0, opacity: 1, duration: 1.0, ease: "camera" }, T23 + 0.02);
  tl.to("#s3-person", { opacity: 1, duration: 0.01 }, T23 + 0.45);
  tl.to("#s3-person", { y: -34, scale: 1.035, transformOrigin: "50% 30%", duration: T34 - T23 - 1.0, ease: "none" }, T23 + 1.02);
  tl.fromTo(".s3-light", { opacity: 0, xPercent: 6 }, { opacity: 1, xPercent: -4, duration: 3.8, ease: "camera" }, T23);
  tl.fromTo(".s3-bgphoto img", { scale: 1.18 }, { scale: 1.08, duration: 4.2, ease: "none" }, T23);
  rise("#s3 .name .ln", M("03", "Bárbara") - 0.2, { stagger: 0.1, duration: 0.8 });
  tl.fromTo("#s3-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.6 }, M("03", "nutricionista") - 0.35);
  rise("#s3 .role .ln", M("03", "nutricionista") - 0.15);

  // varredura rosé: cobre o quadro inteiro exatamente no corte
  const sweep = (t) => {
    tl.set("#sweep", { visibility: "visible" }, t - 0.28);
    tl.fromTo("#sweep", { xPercent: -110, skewX: -12 }, { xPercent: 110, skewX: -12, duration: 0.56, ease: "snap" }, t - 0.28);
    tl.set("#sweep", { visibility: "hidden" }, t + 0.3);
    cue("whoosh", t - 0.3, 0.5);
  };
  sink(["#s3 .name .ln", "#s3 .role .ln"], T34 - 0.42, { stagger: 0.03 });
  sweep(T34);

  /* ========== CENA 04a · CONTROLE DE QUALIDADE (11–13,5 s) ========== */
  const TA = T34, TB = 13.5, TC = 16.0, T45 = 19.0;
  show("#s4a", TA - 0.02, TB + 0.65);
  tl.fromTo("#s4a-photo img", { scale: 1.14, xPercent: -48 }, { scale: 1.0, xPercent: -51, duration: 2.9, ease: "camera" }, TA - 0.02);
  rise("#s4a .t-xxl .ln", N("04") - 0.08, { stagger: 0.1 });
  rise("#s4a .desc .ln", N("04") + 0.55);
  cue("impact", TA + 0.02, 0.22);
  // saída: o painel creme da 04b sobe e empurra a cena
  tl.to("#s4a", { y: -420, duration: 0.6, ease: "snap" }, TB - 0.3);

  /* ========== CENA 04b · ADEQUAÇÃO SANITÁRIA (13,5–16 s) ========== */
  show("#s4b", TB - 0.3, TC + 0.7);
  tl.set("#s4b", { backgroundColor: "rgba(0,0,0,0)" }, 0);
  tl.fromTo("#s4b-panel", { y: 810 }, { y: 0, duration: 0.6, ease: "snap" }, TB - 0.3);
  tl.fromTo("#s4b-photo", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.62, ease: "snap" }, TB - 0.12);
  tl.fromTo("#s4b-photo img", { scale: 1.2, yPercent: -40 }, { scale: 1.04, yPercent: -46, duration: 2.8, ease: "camera" }, TB - 0.12);
  rise("#s4b .t-xxl .ln", N("05") - 0.1, { stagger: 0.1 });
  rise("#s4b .desc .ln", N("05") + 0.55);
  cue("whoosh", TB - 0.32, 0.35);

  /* ========== CENA 04c · EQUIPES CAPACITADAS (16–19 s) ========== */
  show("#s4c", TC - 0.32, T45 + 0.45);
  [["#s4c-c1", -1], ["#s4c-c2", 1], ["#s4c-c3", -1]].forEach(([c, d], i) => {
    const t = TC - 0.32 + i * 0.07;
    tl.fromTo(c, { yPercent: 100 * d }, { yPercent: 0, duration: 0.62, ease: "snap" }, t);
    tl.fromTo(`${c} img`, { filter: "blur(10px)" }, { filter: "blur(0px)", duration: 0.5, ease: "power1.out" }, t + 0.2);
    // paralaxe: cada coluna desliza num ritmo próprio
    tl.fromTo(`${c} img`, { yPercent: -50 + 2 * d }, { yPercent: -50 - 2.5 * d, duration: T45 - t, ease: "none" }, t);
    // saída alternada para revelar o vinho da cena final
    tl.to(c, { yPercent: -100 * d, duration: 0.55, ease: "snap" }, T45 - 0.32 + i * 0.06);
  });
  cue("whoosh", TC - 0.34, 0.45);
  tl.fromTo("#s4c .shade", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power1.inOut" }, TC - 0.05);
  rise("#s4c .t-xxl .ln", N("06") - 0.08, { stagger: 0.1 });
  rise("#s4c .desc .ln", N("06") + 0.6);
  sink(["#s4c .t-xxl .ln", "#s4c .desc .ln"], T45 - 0.5, { stagger: 0.03 });
  tl.to("#s4c .shade", { opacity: 0, duration: 0.3, ease: "none" }, T45 - 0.35);
  cue("whoosh", T45 - 0.34, 0.45);

  /* ========== CENA 05 · CONVERSÃO (19–25 s) ========== */
  show("#s5", T45 - 0.35);
  tl.fromTo(".s5-bgphoto img", { scale: 1.2, yPercent: 2 }, { scale: 1.08, yPercent: -2, duration: DURATION - T45 + 0.35, ease: "none" }, T45 - 0.35);
  rise("#s5 .t-xl:nth-child(1) .ln", N("07") - 0.05);
  rise("#s5 .t-xl:nth-child(2) .ln", M("07", "confiança") - 0.55, { duration: 0.85 });
  rise("#s5 .s5-sub .ln", M("07", "confiança") + 0.25, { stagger: 0.1 });
  const tLogo = N("08") - 0.4;
  tl.fromTo("#s5-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.7 }, tLogo - 0.15);
  tl.fromTo("#s5-logo", { clipPath: "inset(0% 100% 0% 0%)", x: -24 }, { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 0.9 }, tLogo);
  cue("signature", tLogo + 0.05, 0.45);
  const tCta = N("08") + 0.02;
  tl.fromTo("#s5-cta", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, tCta);
  tl.fromTo("#s5-ctafill", { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: "snap" }, tCta);
  tl.fromTo("#s5-cta .cta-txt", { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6 }, tCta + 0.2);
  tl.fromTo("#s5-cta .cta-arrow", { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: "settle" }, tCta + 0.3);
  [23.4, 24.3].forEach((t) => {                               // seta acena, sem simular clique
    tl.to("#s5-cta .cta-arrow", { x: 10, duration: 0.22, ease: "power2.out" }, t);
    tl.to("#s5-cta .cta-arrow", { x: 0, duration: 0.4, ease: "settle" }, t + 0.22);
  });
  rise("#s5 .contact .ln", tCta + 0.25, { stagger: 0.08 });

  tl.set({}, {}, DURATION);
  if (Math.abs(tl.duration() - DURATION) > 1e-6) console.warn("duração inesperada", tl.duration());

  /* ---------------- API ---------------- */
  const seek = (frame) => { tl.time(Math.min(frame, FRAMES - 1) / FPS, false); };
  const imgs = [...document.images].map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()));
  const ready = Promise.all([document.fonts.ready, ...imgs]).then(() => { seek(0); return true; });
  window.VF = { tl, seek, ready, sfx: sfx.sort((a, b) => a.t - b.t), FPS, FRAMES, DURATION };

  const params = new URLSearchParams(location.search);
  if (params.has("render")) {
    document.body.classList.add("render");
    if (params.has("safe")) $("#safe").hidden = false;
    if (params.has("ig")) $("#ig").hidden = false;
    return;
  }

  /* ---------------- prévia ---------------- */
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
  // áudio da prévia: a mixagem final (output/mix-previa.wav, gerada pelo render) ou trilha + vozes
  const trilha = new Audio("audio/trilha.wav"); trilha.preload = "auto";
  const vozes = ROT.segmentos.map((sg) => { const au = new Audio(`audio/voz/${sg.id}.wav`); au.preload = "auto"; return { t: sg.inicio, au }; });
  const sync = (sec, on) => {
    [{ t: 0, au: trilha }, ...vozes].forEach((v) => {
      const off = sec - v.t, dur = v.au.duration || 0;
      if (on && off >= 0 && off < dur) { if (v.au.paused) { v.au.currentTime = off; v.au.play().catch(() => {}); } }
      else if (!v.au.paused) v.au.pause();
    });
  };
  trilha.volume = 0.45;
  const loop = (now) => {
    if (!playing) return;
    const f = f0 + ((now - t0) / 1000) * FPS;
    if (f >= FRAMES - 1) { draw(FRAMES - 1); setPlaying(false); return; }
    draw(f); sync(f / FPS, true); requestAnimationFrame(loop);
  };
  const setPlaying = (p) => {
    playing = p; play.textContent = p ? "Pausar" : "Reproduzir";
    if (!p) sync(-1, false);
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
  ready.then(() => { draw(parseInt(params.get("f") || "0", 10)); });
})();
