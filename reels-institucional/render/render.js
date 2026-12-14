#!/usr/bin/env node
/* Renderiza a timeline quadro a quadro (Playwright) e codifica em MP4 H.264 60 fps yuv420p (FFmpeg).

   Uso:
     node render/render.js                  vídeo completo + versão sem áudio
     node render/render.js --stills 0,120   só exporta PNGs desses quadros em output/stills/
     node render/render.js --no-audio       pula a trilha de efeitos sonoros
     node render/render.js --audio-only     refaz só o áudio (narração + trilha) sobre o vídeo já renderizado
     node render/render.js --sem-narracao   mixa só trilha e efeitos
*/
"use strict";
const path = require("path");
const fs = require("fs");
const { spawn, execFileSync } = require("child_process");
const { pathToFileURL } = require("url");

let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("playwright-core")); }

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "output");
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const flag = (name) => args.includes(name);

const W = 1080, H = 1920;
const NAME = "verona-food-reels-45s";

async function openPage(query = "render") {
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.error("[página]", e.message));
  page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") console.error("[console]", m.text()); });
  const url = pathToFileURL(path.join(ROOT, "index.html")).href + "?" + query;
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(() => window.VF.ready);
  const info = await page.evaluate(() => ({ frames: VF.FRAMES, fps: VF.FPS, duration: VF.tl.duration(), sfx: VF.sfx }));
  return { browser, page, info };
}

const shot = (page) => page.screenshot({ type: "png", clip: { x: 0, y: 0, width: W, height: H } });

async function stills(list, query) {
  const { browser, page } = await openPage(query);
  const dir = path.join(OUT, "stills"); fs.mkdirSync(dir, { recursive: true });
  for (const f of list) {
    await page.evaluate((n) => VF.seek(n), f);
    fs.writeFileSync(path.join(dir, `f${String(f).padStart(4, "0")}.png`), await shot(page));
  }
  await browser.close();
  console.log(`${list.length} quadro(s) em ${dir}`);
}

/* ---------- efeitos sonoros sintetizados (sem material de terceiros) ---------- */
const SOUNDS = {
  whoosh: { d: 0.6, src: "anoisesrc=color=pink:amplitude=0.55:seed=7:duration=0.6:sample_rate=48000",
            fx: "highpass=f=320,lowpass=f=2600,afade=t=in:d=0.34:curve=exp,afade=t=out:st=0.34:d=0.26" },
  impact: { d: 0.8, src: "aevalsrc='0.95*sin(2*PI*(46+64*exp(-t*16))*t)*exp(-t*6.5)':d=0.8:s=48000", fx: "lowpass=f=900" },
  click:  { d: 0.1, src: "aevalsrc='0.55*sin(2*PI*1850*t)*exp(-t*110)+0.25*sin(2*PI*3020*t)*exp(-t*150)':d=0.1:s=48000", fx: "anull" },
  tap:    { d: 0.6, src: "aevalsrc='0.5*sin(2*PI*1250*t)*exp(-t*70)+0.42*sin(2*PI*1760*(t-0.09))*exp(-(t-0.09)*13)*gte(t,0.09)':d=0.6:s=48000", fx: "anull" },
  signature: { d: 1.5, src: "aevalsrc='0.34*sin(2*PI*659.25*t)*exp(-t*2.4)+0.1*sin(2*PI*1318.5*t)*exp(-t*3.6)+gte(t,0.17)*(0.3*sin(2*PI*987.77*(t-0.17))*exp(-(t-0.17)*2.2))':d=1.5:s=48000", fx: "anull" },
};

function roteiro() {
  const txt = fs.readFileSync(path.join(ROOT, "audio", "roteiro.js"), "utf8");
  return JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
}

// narração: usa audio/narracao/NN.wav (gravação final) e, na falta, audio/guia/NN.wav (voz sintética)
function narrationFiles() {
  const rot = roteiro();
  return rot.segmentos.map((sg) => {
    const final = path.join(ROOT, "audio", "narracao", `${sg.id}.wav`);
    const guia = path.join(ROOT, "audio", "guia", `${sg.id}.wav`);
    const file = fs.existsSync(final) ? final : guia;
    if (!fs.existsSync(file)) throw new Error(`falta a fala ${sg.id}: ${final}`);
    const dur = parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString());
    const janela = sg.fim - sg.inicio;
    const tipo = file === final ? "gravação" : "guia";
    console.log(`fala ${sg.id} (${tipo}) ${dur.toFixed(2)} s em janela de ${janela.toFixed(2)} s${dur > janela + 0.05 ? "  << PASSA DA JANELA" : ""}`);
    return { file, t: sg.inicio };
  });
}

function buildAudio(cues, duration, file, { voz = true } = {}) {
  const inputs = [], chains = [], fx = [];
  // base: pad discreto (lá menor com nona), entra e sai em fade
  inputs.push("-f", "lavfi", "-i",
    `aevalsrc='(0.05*sin(2*PI*110*t)+0.035*sin(2*PI*164.81*t)+0.03*sin(2*PI*246.94*t)+0.025*sin(2*PI*261.63*t))*(0.8+0.2*sin(2*PI*0.2*t))':d=${duration}:s=48000`);
  chains.push(`[0:a]lowpass=f=1200,afade=t=in:d=1.2,afade=t=out:st=${duration - 1.6}:d=1.6[bed]`);
  fx.push("[bed]");
  let n = 1;
  cues.forEach((c) => {
    const s = SOUNDS[c.type]; if (!s) return;
    inputs.push("-f", "lavfi", "-i", s.src);
    chains.push(`[${n}:a]${s.fx},volume=${c.gain},adelay=${Math.round(c.t * 1000)}:all=1,apad=whole_dur=${duration}[s${n}]`);
    fx.push(`[s${n}]`); n++;
  });
  chains.push(`${fx.join("")}amix=inputs=${fx.length}:normalize=0:duration=longest,atrim=0:${duration}[music]`);
  let final = "[music]";
  if (voz) {
    const vs = [];
    narrationFiles().forEach((v) => {
      inputs.push("-i", v.file);
      chains.push(`[${n}:a]aresample=48000,aformat=channel_layouts=mono,highpass=f=90,acompressor=threshold=0.12:ratio=3:attack=5:release=120:makeup=1.6,adelay=${Math.round(v.t * 1000)}:all=1,apad=whole_dur=${duration}[v${n}]`);
      vs.push(`[v${n}]`); n++;
    });
    chains.push(`${vs.join("")}amix=inputs=${vs.length}:normalize=0:duration=longest,atrim=0:${duration},aformat=channel_layouts=stereo,asplit[voice][key]`);
    // a trilha abaixa sob a voz (ducking)
    chains.push(`[music]aformat=channel_layouts=stereo[mus];[mus][key]sidechaincompress=threshold=0.02:ratio=8:attack=25:release=400:makeup=1[duck]`);
    chains.push(`[duck]volume=0.33[duckq];[duckq][voice]amix=inputs=2:normalize=0:duration=longest[mix]`);
    final = "[mix]";
  }
  const graph = chains.join(";") + `;${final}aformat=channel_layouts=stereo,alimiter=limit=0.7,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[out]`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", graph, "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", file], { stdio: "inherit" });
}

async function full() {
  fs.mkdirSync(OUT, { recursive: true });
  const { browser, page, info } = await openPage("render");
  if (Math.abs(info.duration * 60 - info.frames) > 1e-6 || info.fps !== 60)
    throw new Error("timeline fora da especificação: " + JSON.stringify({ ...info, sfx: undefined }));

  const silent = path.join(OUT, NAME + "-sem-audio.mp4");
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error",
    "-f", "image2pipe", "-framerate", "60", "-c:v", "png", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-profile:v", "high", "-level", "4.2",
    "-pix_fmt", "yuv420p", "-r", "60", "-g", "60", "-movflags", "+faststart",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", silent], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((res, rej) => ff.on("close", (c) => (c === 0 ? res() : rej(new Error("ffmpeg " + c)))));

  const t0 = Date.now();
  for (let f = 0; f < info.frames; f++) {
    await page.evaluate((n) => VF.seek(n), f);
    const buf = await shot(page);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % 60 === 59) process.stdout.write(`\r${f + 1}/${info.frames} quadros · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end(); await done; await browser.close();
  console.log(`\nvídeo: ${silent}`);

  if (!flag("--no-audio")) mux(info.sfx, info.duration);
}

function mux(cues, duration) {
  const silent = path.join(OUT, NAME + "-sem-audio.mp4");
  const wav = path.join(OUT, "mix.wav");
  buildAudio(cues, duration, wav, { voz: !flag("--sem-narracao") });
  const final = path.join(OUT, NAME + ".mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", wav,
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(duration), "-movflags", "+faststart", final], { stdio: "inherit" });
  fs.unlinkSync(wav);
  console.log(`vídeo com áudio: ${final}`);
}

async function audioOnly() {
  const { browser, info } = await openPage("render");
  await browser.close();
  mux(info.sfx, info.duration);
}

(async () => {
  const s = opt("--stills");
  if (s) await stills(s.split(",").map((x) => parseInt(x, 10)), opt("--query") || "render");
  else if (flag("--audio-only")) await audioOnly();
  else await full();
})().catch((e) => { console.error(e); process.exit(1); });
