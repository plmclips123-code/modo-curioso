// Genera la musica de fondo y los efectos de sonido (WAV) para los videos.
// Son sonidos propios, sintetizados aca mismo, sin derechos de terceros.
// Uso: node scripts/crear_audio.mjs   -> escribe en animacion/public/audio/
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 44100;
const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "animacion", "public", "audio");
mkdirSync(outDir, { recursive: true });

function writeWav(name, samples) {
  const N = samples.length;
  const buf = Buffer.alloc(44 + N * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + N * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(N * 2, 40);
  for (let i = 0; i < N; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(join(outDir, name), buf);
  console.log("audio:", name, (N / SR).toFixed(2) + "s");
}

const TAU = Math.PI * 2;
const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
let seed = 20261221;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

// ---------- musica de fondo (loop de 16 s, 120 BPM, 8 compases) ----------
const BPM = 120;
const beat = 60 / BPM; // 0.5 s
const bar = beat * 4; // 2 s
const bars = 8;
const N = Math.round(SR * bar * bars);
const music = new Float64Array(N);
const wrap = (idx) => ((idx % N) + N) % N;

function addPluck(start, freq, dur, gain, bright = 1) {
  const s0 = Math.round(start * SR);
  const n = Math.round(dur * SR);
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    const env = Math.exp(-tt * 5.5) * (1 - Math.exp(-tt * 400));
    const ph = TAU * freq * tt;
    const v = Math.sin(ph) + 0.36 * bright * Math.sin(2 * ph) * Math.exp(-tt * 9) + 0.14 * bright * Math.sin(4 * ph) * Math.exp(-tt * 14);
    music[wrap(s0 + i)] += v * env * gain;
  }
}

function addBass(start, freq, dur, gain) {
  const s0 = Math.round(start * SR);
  const n = Math.round(dur * SR);
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    const env = Math.exp(-tt * 3.2) * (1 - Math.exp(-tt * 220)) * clamp((dur - tt) / 0.04);
    const ph = TAU * freq * tt;
    music[wrap(s0 + i)] += (Math.sin(ph) + 0.22 * Math.sin(2 * ph)) * env * gain;
  }
}

function addKick(start, gain) {
  const s0 = Math.round(start * SR);
  const n = Math.round(0.17 * SR);
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    const env = Math.exp(-tt * 20);
    const ph = TAU * (46 * tt + (74 / 22) * (1 - Math.exp(-22 * tt)));
    music[wrap(s0 + i)] += Math.sin(ph) * env * gain;
  }
}

function addHat(start, gain, open = false) {
  const s0 = Math.round(start * SR);
  const n = Math.round((open ? 0.09 : 0.045) * SR);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    const w = rand() * 2 - 1;
    const hp = w - prev;
    prev = w;
    const env = Math.exp(-tt * (open ? 55 : 105));
    music[wrap(s0 + i)] += hp * env * gain;
  }
}

// Acordes: C, Am, F, G (dos vueltas).
const roots = [48, 45, 41, 43, 48, 45, 41, 43];
const triads = [
  [60, 64, 67],
  [57, 60, 64],
  [53, 57, 60],
  [55, 59, 62],
  [60, 64, 67],
  [57, 60, 64],
  [53, 57, 60],
  [55, 59, 62],
];
// Melodia en corcheas (8 por compas); null = silencio.
const melody = [
  [76, null, 79, 76, 81, null, 79, 76],
  [72, null, 76, 72, 79, null, 76, 72],
  [77, null, 81, 77, 84, null, 81, 77],
  [79, null, 83, 79, 86, null, 83, 79],
  [81, 79, 76, null, 79, 76, 72, null],
  [76, 79, 81, 79, 76, null, 72, 76],
  [77, 81, 84, null, 81, 79, 77, null],
  [79, 83, 81, 79, 76, 74, 76, 79],
];

for (let b = 0; b < bars; b++) {
  const t0 = b * bar;
  const root = roots[b];
  const tri = triads[b];
  // melodia
  for (let s = 0; s < 8; s++) {
    const m = melody[b][s];
    if (m == null) continue;
    addPluck(t0 + s * (beat / 2), midi(m), 0.55, s % 2 === 0 ? 0.2 : 0.15, 1);
  }
  // acordes suaves al final de cada tiempo
  for (const pos of [1, 3]) {
    tri.forEach((m, k) => addPluck(t0 + pos * beat + k * 0.035, midi(m), 0.4, 0.052, 0.6));
  }
  // bajo
  addBass(t0, midi(root), beat * 1.4, 0.24);
  addBass(t0 + 2 * beat, midi(root), beat * 0.8, 0.2);
  addBass(t0 + 3.5 * beat, midi(root + 7), beat * 0.45, 0.14);
  // percusion suave
  addKick(t0, 0.15);
  addKick(t0 + 2 * beat, 0.12);
  for (let s = 0; s < 8; s++) addHat(t0 + s * (beat / 2), s % 2 === 1 ? 0.032 : 0.017, s === 7);
}

let mxMusic = 0;
for (const v of music) mxMusic = Math.max(mxMusic, Math.abs(v));
const kMusic = 0.7 / (mxMusic || 1);
for (let i = 0; i < N; i++) music[i] *= kMusic;
writeWav("musica.wav", music);

// ---------- efectos de sonido ----------
function makeSfx(name, dur, fn, peak = 0.9) {
  const n = Math.round(dur * SR);
  const buf = new Float64Array(n);
  fn(buf, n);
  let mx = 0;
  for (const v of buf) mx = Math.max(mx, Math.abs(v));
  const k = mx > 0 ? peak / mx : 1;
  for (let i = 0; i < n; i++) buf[i] *= k;
  writeWav(name, buf);
}

// pop: texto o numero que aparece
makeSfx("pop.wav", 0.18, (b) => {
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const tt = i / SR;
    const f = 520 + 620 * clamp(tt / 0.07);
    ph += (TAU * f) / SR;
    const env = Math.exp(-tt * 34) * (1 - Math.exp(-tt * 900));
    const click = tt < 0.006 ? (rand() * 2 - 1) * 0.25 * (1 - tt / 0.006) : 0;
    b[i] = Math.sin(ph) * env + click;
  }
}, 0.85);

// whoosh: cambio de escena o barrido
makeSfx("whoosh.wav", 0.5, (b) => {
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < b.length; i++) {
    const tt = i / SR;
    const env = Math.pow(Math.sin(Math.PI * clamp(tt / 0.5)), 1.6);
    const x = rand() * 2 - 1;
    const k = 0.06 + 0.22 * env;
    y1 += k * (x - y1);
    y2 += k * 0.35 * (y1 - y2);
    b[i] = (y1 - y2) * env * 2.2;
  }
}, 0.7);

// impacto: golpe para el texto grande (MENTIRA, MITO...)
makeSfx("impacto.wav", 0.75, (b) => {
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const tt = i / SR;
    const f = 46 + 150 * Math.exp(-tt * 16);
    ph += (TAU * f) / SR;
    const sub = Math.sin(ph) * Math.exp(-tt * 6.5);
    const click = i < SR * 0.035 ? (rand() * 2 - 1) * Math.exp(-tt * 90) * 0.8 : 0;
    const ping = Math.sin(TAU * 880 * tt) * Math.exp(-tt * 16) * 0.18;
    b[i] = sub + click + ping;
  }
}, 0.95);

// ding: acierto / verdad / dato clave
makeSfx("ding.wav", 0.95, (b) => {
  const notes = [
    [1046.5, 0, 0.8],
    [1318.5, 0.07, 0.7],
    [1568, 0.14, 0.9],
  ];
  for (const [f, st, g] of notes) {
    const s0 = Math.round(st * SR);
    for (let i = s0; i < b.length; i++) {
      const tt = (i - s0) / SR;
      const env = Math.exp(-tt * 5.5) * (1 - Math.exp(-tt * 700));
      b[i] += (Math.sin(TAU * f * tt) + 0.3 * Math.sin(TAU * f * 2.76 * tt) * Math.exp(-tt * 12)) * env * g;
    }
  }
}, 0.8);

// buzz: mito / error suave
makeSfx("buzz.wav", 0.36, (b) => {
  const pulseEnv = (tt) => {
    const u = tt < 0.16 ? tt : tt - 0.19;
    if (u < 0 || u > 0.13) return 0;
    return (1 - Math.exp(-u * 140)) * Math.exp(-u * 12);
  };
  for (let i = 0; i < b.length; i++) {
    const tt = i / SR;
    let x = 0;
    for (let h = 1; h <= 4; h++) x += Math.sin(TAU * 150 * h * tt) / (h * 1.6);
    b[i] = x * pulseEnv(tt);
  }
}, 0.55);
