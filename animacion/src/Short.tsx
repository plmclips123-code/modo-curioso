import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, interpolateColors, Easing } from "remotion";
import { TEMAS, elegirTema, type Tema } from "./temas";

const C = {
  bg: "#151b54",
  dark: "#0b0f2e",
  yellow: "#ffd23f",
  red: "#ff4d5a",
  cyan: "#4dd8ff",
  white: "#ffffff",
  green: "#7dff9b",
  body: "#34409a",
  bodyLine: "#8e9cff",
};

const W = 1080;
const H = 1920;
const MAX_WORDS = 4;
// Subtitulos: un solo renglon, centrado en el cuarto inferior de la pantalla.
const CAP_FS = 54;
const CAP_GAP = 16;
const CAP_PAD_X = 28;
const CAP_SIDE = 40;
const CAP_TOP = H * 0.728;
const CAP_H = H * 0.25;
const NODE_POS: [number, number][] = [[72, 82], [148, 82], [72, 130], [148, 130]];

type SceneType = "title" | "brain" | "regions" | "scan" | "timeline" | "bars" | "myth" | "data" | "steps" | "compare" | "cta";

export type Scene = {
  id: string;
  type: SceneType;
  duration: number;
  title?: string;
  subtitle?: string;
  lines?: string[];
  caption?: string;
};

export type Boundary = { palabra: string; offsetMs: number; duracionMs: number };
export type Timing = { id: string; duracionAudioSeg?: number; boundaries?: Boundary[] };
type Word = { text: string; start: number; end: number };

// ---------- text helpers ----------
const wordsOf = (s?: string) => (s || "").trim().split(/\s+/).filter(Boolean);
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9%]/g, "");

// Reparte como maximo 4 palabras visibles por escena, en orden de prioridad.
function allocate(texts: (string | undefined)[], max = MAX_WORDS): string[] {
  let left = max;
  return texts.map((txt, i) => {
    const ws = wordsOf(txt);
    if (ws.length === 0 || left <= 0) return "";
    if (ws.length <= left) { left -= ws.length; return ws.join(" "); }
    if (i === 0) { const use = ws.slice(0, left); left = 0; return use.join(" "); }
    return "";
  });
}

const parseNum = (s?: string): number | null => {
  const m = String(s || "").replace(",", ".").match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
};

function captionWords(caption: string, dur: number, timing?: Timing): Word[] {
  const raw = wordsOf(caption);
  if (raw.length === 0) return [];
  const b = timing?.boundaries || [];
  if (b.length > 0) {
    // Empareja cada palabra escrita con su boundary de voz por texto normalizado
    // (los numeros o signos pueden no coincidir uno a uno).
    const toSec = (ms?: number) => Math.min(Math.max(0, (ms || 0) / 1000), Math.max(0, dur - 0.15));
    const out: Word[] = [];
    let j = 0;
    for (let i = 0; i < raw.length; i++) {
      const target = norm(raw[i]);
      let hit = -1;
      for (let k = j; k < Math.min(b.length, j + 4); k++) {
        if (target && norm(b[k].palabra) === target) { hit = k; break; }
      }
      if (hit >= 0) {
        const bb = b[hit];
        const start = toSec(bb.offsetMs);
        out.push({ text: raw[i], start, end: start + Math.max(0.12, (bb.duracionMs || 300) / 1000) });
        j = hit + 1;
      } else {
        // Palabra sin boundary propio (por ejemplo "10%" leido "diez por ciento"):
        // ocupa el tramo desde el boundary pendiente hasta el siguiente que coincida.
        const prevEnd = out.length ? out[out.length - 1].end : 0.05;
        const start = Math.max(prevEnd, b[j] ? toSec(b[j].offsetMs) : prevEnd);
        let nextStart = start + 0.3;
        const nextTarget = norm(raw[i + 1] || "");
        for (let k = j; k < Math.min(b.length, j + 6); k++) {
          if (nextTarget && norm(b[k].palabra) === nextTarget) { nextStart = toSec(b[k].offsetMs); break; }
        }
        out.push({ text: raw[i], start, end: Math.max(start + 0.12, nextStart) });
      }
    }
    return out;
  }
  // Sin audio: reparte la frase en la escena y deja una pausa final.
  const weights = raw.map((w) => {
    const core = norm(w);
    let wt = Math.max(2, core.length * 0.9);
    if (/[.,;:!?]$/.test(w)) wt += 2.2;
    return wt;
  });
  const total = weights.reduce((a, v) => a + v, 0) || 1;
  const start0 = 0.12;
  const span = Math.max(0.5, (dur - 0.35) * 0.88);
  let acc = 0;
  return raw.map((txt, i) => {
    const s = start0 + (acc / total) * span;
    const w = (weights[i] / total) * span;
    acc += weights[i];
    return { text: txt, start: s, end: s + w };
  });
}

// Segundo en que se dice alguna de las palabras clave (o fraccion de respaldo).
function at(words: Word[], kws: string[], frac: number, dur: number): number {
  for (const key of kws) {
    const k = norm(key);
    if (!k) continue;
    const hit = words.find((w) => {
      const n = norm(w.text);
      return n.startsWith(k) || (k.length > 4 && n.includes(k));
    });
    if (hit) return Math.min(Math.max(hit.start, 0.05), Math.max(0.05, dur - 0.1));
  }
  return Math.min(frac * dur, Math.max(0.05, dur - 0.1));
}

// ---------- motion helpers ----------
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const ramp = (t: number, start: number, len = 0.45, ease: (n: number) => number = Easing.out(Easing.cubic)) =>
  interpolate(t, [start, start + Math.max(0.01, len)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
const pop = (t: number, start: number, len = 0.4) => ramp(t, start, len, Easing.out(Easing.back(1.8)));
const shake = (t: number, start: number, len = 0.4, amp = 16) => {
  const p = (t - start) / len;
  if (p <= 0 || p >= 1) return 0;
  return Math.sin(p * Math.PI * 11) * amp * (1 - p);
};

const strokeText: React.CSSProperties = {
  WebkitTextStroke: "10px #0b0f2e",
  paintOrder: "stroke fill",
  textShadow: "0 8px 0 #0b0f2e, 0 14px 30px rgba(0,0,0,0.8)",
};

// ---------- shared pieces ----------
const Kicker: React.FC<{ text: string; y?: number; size?: number; colors?: Record<string, string>; strikeNums?: number; opacity?: number; scale?: number }> = ({ text, y = 190, size, colors, strikeNums = 0, opacity = 1, scale = 1 }) => {
  const ws = wordsOf(text);
  if (ws.length === 0) return null;
  const fs = size ?? (text.length > 17 ? 78 : text.length > 12 ? 90 : 102);
  return (
    <div style={{ position: "absolute", top: y, left: 44, right: 44, textAlign: "center", fontSize: fs, lineHeight: 1.02, fontWeight: 900, color: C.white, opacity, transform: `scale(${scale})`, transformOrigin: "50% 40%", letterSpacing: 1, ...strokeText }}>
      {ws.map((w, i) => {
        const isNum = /\d/.test(w);
        const col = colors?.[w] || (isNum ? C.yellow : undefined);
        return (
          <span key={i} style={{ color: col, position: "relative", display: "inline-block", marginRight: i < ws.length - 1 ? "0.26em" : 0 }}>
            {w}
            {isNum && strikeNums > 0 && (
              <span style={{ position: "absolute", left: "-4%", right: "-4%", top: "52%", height: "0.13em", background: C.red, borderRadius: 99, transform: `scaleX(${strikeNums})`, transformOrigin: "0 50%" }} />
            )}
          </span>
        );
      })}
    </div>
  );
};

const Stamp: React.FC<{ text: string; x: number; y: number; scale?: number; opacity?: number; rotate?: number; color?: string; size?: number }> = ({ text, x, y, scale = 1, opacity = 1, rotate = -7, color = C.red, size = 128 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`, opacity, border: `14px solid ${color}`, color, background: "rgba(11,15,46,0.9)", borderRadius: 24, padding: "4px 34px 0", fontSize: size, fontWeight: 900, letterSpacing: 4, whiteSpace: "nowrap", boxShadow: `0 12px 0 rgba(0,0,0,0.35), 0 0 40px ${color}55`, lineHeight: 1.12 }}>
    {text}
  </div>
);

const Mark: React.FC<{ kind: "x" | "ok"; x: number; y: number; scale?: number; opacity?: number }> = ({ kind, x, y, scale = 1, opacity = 1 }) => {
  const col = kind === "x" ? C.red : C.green;
  return (
    <div style={{ position: "absolute", left: x - 54, top: y - 54, width: 108, height: 108, borderRadius: "50%", background: col, border: `8px solid ${C.white}`, boxShadow: "0 8px 0 rgba(0,0,0,0.35)", transform: `scale(${scale})`, opacity, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width="62" height="62" viewBox="0 0 60 60">
        {kind === "x"
          ? <path d="M14 14 L46 46 M46 14 L14 46" stroke={C.dark} strokeWidth="10" strokeLinecap="round" />
          : <path d="M12 32 L25 45 L48 16" stroke={C.dark} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      </svg>
    </div>
  );
};

// Cada tema del video usa su propio dibujo animado (ver temas.tsx).
const TemaCtx = React.createContext<Tema>(TEMAS.lupa);
const useTema = () => React.useContext(TemaCtx);
const hexA = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

// Efectos de sonido propios (ver scripts/crear_audio.mjs). Se disparan justo cuando aparece la accion.
const SFX = {
  pop: "audio/pop.wav",
  whoosh: "audio/whoosh.wav",
  impacto: "audio/impacto.wav",
  ding: "audio/ding.wav",
  buzz: "audio/buzz.wav",
} as const;
type SfxName = keyof typeof SFX;
const Sfx: React.FC<{ at: number; name: SfxName; vol?: number }> = ({ at, name, vol = 0.35 }) => {
  const { fps } = useVideoConfig();
  const from = Math.max(0, Math.round(at * fps));
  return (
    <Sequence from={from} durationInFrames={Math.ceil(1.6 * fps)} layout="none">
      <Audio src={staticFile(SFX[name])} volume={vol} />
    </Sequence>
  );
};

const Gauge: React.FC<{ cx: number; cy: number; r: number; pct: number; color: string; width?: number; opacity?: number }> = ({ cx, cy, r, pct, color, width = 30, opacity = 1 }) => {
  const cc = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, pct));
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth={width} />
      {p > 0.002 && <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${cc * p} ${cc}`} transform={`rotate(-90 ${cx} ${cy})`} style={{ filter: `drop-shadow(0 0 12px ${color})` }} />}
    </svg>
  );
};

const SegmentBar: React.FC<{ x: number; y: number; w: number; h: number; pct: number; color: string; opacity?: number }> = ({ x, y, w, h, pct, color, opacity = 1 }) => {
  const cells = 100;
  const gap = 2;
  const cw = (w - gap * (cells - 1)) / cells;
  const lit = Math.round(Math.max(0, Math.min(1, pct)) * cells);
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity }}>
      {Array.from({ length: cells }).map((_, i) => (
        <rect key={i} x={x + i * (cw + gap)} y={y} width={cw} height={h} rx={Math.min(3, cw / 2)} fill={i < lit ? color : "rgba(255,255,255,0.12)"} style={i < lit ? { filter: `drop-shadow(0 0 6px ${color})` } : undefined} />
      ))}
      {Array.from({ length: 11 }).map((_, i) => (
        <rect key={`t${i}`} x={x + (i * w) / 10 - (i === 10 ? 2 : i === 0 ? 0 : 1)} y={y + h + 8} width={i === 0 || i === 10 ? 4 : 2} height={i === 0 || i === 10 ? 16 : 9} rx={1} fill="rgba(255,255,255,0.45)" />
      ))}
    </svg>
  );
};

const Bolt: React.FC<{ x: number; y: number; size?: number; opacity?: number; scale?: number }> = ({ x, y, size = 86, opacity = 1, scale = 1 }) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 60 80" style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${scale})`, transformOrigin: "50% 50%", filter: `drop-shadow(0 0 16px ${C.yellow})` }}>
    <path d="M36 2 L8 44 L26 44 L20 78 L52 34 L33 34 Z" fill={C.yellow} stroke="#e59b00" strokeWidth="4" strokeLinejoin="round" />
  </svg>
);

// Ancho aproximado (px) de una palabra en Arial Black, un poco holgado para que nunca se pase de un renglon.
function capTextWidth(text: string, fontSize: number): number {
  let em = 0;
  for (const ch of text) {
    if (/[ilIíì!.,:;'|]/.test(ch)) em += 0.4;
    else if (/[jtfr()\-]/.test(ch)) em += 0.52;
    else if (/[mwMW]/.test(ch)) em += 1;
    else if (/[A-ZÁÉÍÓÚÑ0-9%]/.test(ch)) em += 0.82;
    else em += 0.66;
  }
  return em * fontSize * 1.04;
}

// Parte el caption en renglones de una sola linea (nunca dos ni tres).
function capLines(words: Word[]): Word[][] {
  const maxW = W - 2 * CAP_SIDE - 2 * CAP_PAD_X;
  const lines: Word[][] = [];
  let cur: Word[] = [];
  let curW = 0;
  for (const w of words) {
    const ww = capTextWidth(w.text, CAP_FS);
    const next = cur.length === 0 ? ww : curW + CAP_GAP + ww;
    if (cur.length > 0 && next > maxW) {
      lines.push(cur);
      cur = [w];
      curW = ww;
    } else {
      cur.push(w);
      curW = next;
    }
  }
  if (cur.length > 0) lines.push(cur);
  return lines;
}

const Captions: React.FC<{ words: Word[]; t: number }> = ({ words, t }) => {
  if (words.length === 0) return null;
  const lines = capLines(words);
  if (lines.length === 0) return null;
  let active = -1;
  for (let i = 0; i < words.length; i++) if (t >= words[i].start) active = i;
  let li = 0;
  for (let i = 0; i < lines.length; i++) if (t >= lines[i][0].start) li = i;
  const line = lines[li];
  const lineStart = line[0].start;
  const enter = li === 0 ? 1 : ramp(t, lineStart, 0.16);
  const fade = ramp(t, 0, 0.18);
  const contentW = line.reduce((a, w, i) => a + capTextWidth(w.text, CAP_FS) + (i > 0 ? CAP_GAP : 0), 0);
  const maxW = W - 2 * CAP_SIDE - 2 * CAP_PAD_X;
  const fit = Math.min(1, maxW / Math.max(1, contentW));
  const fs = CAP_FS * fit;
  return (
    // Zona del cuarto inferior de la pantalla (de 3/4 para abajo), centrado.
    <div style={{ position: "absolute", left: 0, right: 0, top: CAP_TOP, height: CAP_H, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 40 }}>
      <div style={{ display: "inline-flex", flexWrap: "nowrap", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", gap: CAP_GAP * fit, padding: `${20 * fit}px ${CAP_PAD_X * fit}px`, borderRadius: 30 * fit, background: "rgba(8,10,35,0.62)", opacity: fade * Math.min(1, 0.35 + 0.65 * enter), transform: `translateY(${(1 - enter) * 16}px)` }}>
        {line.map((w, i) => {
          const isActive = words[active] === w;
          const spoken = t >= w.start;
          return (
            <span key={`${li}-${i}`} style={{ fontSize: fs, lineHeight: 1.12, fontWeight: 900, color: isActive ? C.yellow : spoken ? C.white : "rgba(255,255,255,0.36)", transform: isActive ? "scale(1.08)" : "scale(1)", display: "inline-block", WebkitTextStroke: "7px #0b0f2e", paintOrder: "stroke fill", textShadow: "0 5px 0 #0b0f2e" }}>
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- scenes ----------
const TitleScene: React.FC<{ scene: Scene; words: Word[] }> = ({ scene, words }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const dur = scene.duration;
  const Hero = useTema().Hero;
  const [kicker, stamp] = allocate([scene.title, scene.subtitle || scene.lines?.[0]]);
  const tNum = at(words, ["diez", "por ciento", "10", "solo"], 0.2, dur);
  const tLie = at(words, ["mentira", "falso", "mito", "nunca"], 0.74, dur);
  const inP = pop(t, 0, 0.5);
  const ringP = 0.1 * ramp(t, tNum, 0.55);
  const lieRaw = t >= tLie ? pop(t, tLie, 0.22) : 0;
  const lieP = ramp(t, tLie, 0.2, Easing.out(Easing.back(2)));
  const lieS = Math.min(1, lieRaw);
  const sh = shake(t, tLie, 0.42, 20);
  const flash = t >= tLie ? Math.max(0, 1 - (t - tLie) / 0.28) : 0;
  const arcColor = interpolateColors(lieS, [0, 1], [C.yellow, "#8c4a5e"]);
  return (
    <>
      {flash > 0 && <AbsoluteFill style={{ background: C.red, opacity: 0.16 * flash }} />}
      <Sfx at={tLie} name="impacto" vol={0.55} />
      <Kicker text={kicker} y={196} opacity={Math.min(1, inP * 1.4)} scale={0.8 + 0.2 * inP} strikeNums={lieS} />
      <Gauge cx={540} cy={880} r={300} pct={ringP} color={arcColor} width={30} opacity={Math.min(1, inP * 1.4)} />
      <Hero x={540 + sh} y={880} size={480} dim={lieS * 0.55} glow={0.28 + 0.1 * Math.sin(t * 4) * (1 - lieS)} glowColor={C.yellow} scale={0.8 + 0.2 * inP} t={t} />
      {stamp && lieS > 0.001 && <Stamp text={stamp} x={540 + sh * 0.6} y={880} scale={2.4 - 1.4 * lieRaw} opacity={Math.min(1, lieRaw * 3)} />}
    </>
  );
};

const MythScene: React.FC<{ scene: Scene; words: Word[] }> = ({ scene, words }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const dur = scene.duration;
  const { Hero, Alt, Alt2 } = useTema();
  const AltHero = Alt2 || Alt;
  const [kM, kR, n1, n2] = allocate([scene.title || "MITO", scene.subtitle || "REALIDAD", scene.lines?.[0] || "10%", scene.lines?.[1] || "100%"]);
  const tMyth = at(words, ["diez", "solo", "mito", "apagado", "10"], 0.26, dur);
  const tTruth = at(words, ["todo", "realidad", "cien", "activo", "100"], 0.56, dur);
  const inP = pop(t, 0, 0.45);
  const mythP = pop(t, tMyth, 0.4);
  const truthRaw = t >= tTruth ? pop(t, tTruth, 0.5) : 0;
  const truthRamp = ramp(t, tTruth, 0.9, Easing.out(Easing.cubic));
  const pct = 0.1 * ramp(t, tMyth, 0.35) + 0.9 * truthRamp;
  const arcColor = interpolateColors(truthRamp, [0, 1], [C.red, C.cyan]);
  const glow = 0.15 + 0.5 * truthRamp + 0.08 * Math.sin(t * 5) * truthRamp;
  const lit = NODE_POS.map((_, i) => (t >= tTruth ? ramp(t, tTruth + 0.15 + i * 0.1, 0.3, Easing.out(Easing.back(1.8))) : 0));
  const outM = ramp(t, tTruth + 0.15, 0.3);
  return (
    <>
      <div style={{ position: "absolute", top: 186, left: 40, right: 40, height: 150, textAlign: "center", lineHeight: 1.05, fontWeight: 900, ...strokeText }}>
        {kM && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, fontSize: kM.length > 12 ? 74 : 104, color: C.red, opacity: Math.min(1, inP * 1.5) * (1 - outM), transform: `scale(${1 - 0.25 * ramp(t, tTruth, 0.3)}) rotate(${ramp(t, tTruth, 0.3) * -4}deg)` }}>
            {kM}
            <div style={{ position: "absolute", left: "18%", right: "18%", top: "50%", height: 14, background: C.white, borderRadius: 99, transform: `scaleX(${ramp(t, tTruth, 0.3)})`, transformOrigin: "0 50%" }} />
          </div>
        )}
        {kR && t >= tTruth && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, fontSize: kR.length > 12 ? 74 : 104, color: C.cyan, opacity: Math.min(1, truthRaw * 2), transform: `scale(${0.5 + 0.5 * truthRaw})`, textShadow: "0 8px 0 #0b0f2e, 0 0 34px rgba(77,216,255,0.55)" }}>
            {kR}
          </div>
        )}
      </div>
      <Gauge cx={540} cy={880} r={280} pct={pct} color={arcColor} width={30} opacity={Math.min(1, inP * 1.4)} />
      <Sfx at={tMyth} name="buzz" vol={0.3} />
      <Sfx at={tTruth} name="ding" vol={0.42} />
      <Hero x={540} y={880} size={470} dim={0.25 * (1 - truthRamp)} glow={glow} glowColor={truthRamp > 0.3 ? C.cyan : C.yellow} lit={lit} scale={0.86 + 0.14 * inP + 0.05 * (truthRaw - truthRamp)} opacity={1 - truthRamp} t={t} />
      {truthRamp > 0.001 && <AltHero x={540} y={880} size={470} glow={glow} glowColor={C.cyan} lit={lit} scale={0.86 + 0.05 * (truthRaw - truthRamp)} opacity={Math.min(1, truthRamp * 1.6)} t={t} />}
      <div style={{ position: "absolute", top: 1194, left: 0, right: 0, height: 170, display: "flex", justifyContent: "center", alignItems: "center", gap: 120, ...strokeText }}>
        {n1 && (
          <div style={{ position: "relative", fontSize: 112, fontWeight: 900, color: C.red, opacity: t >= tMyth ? Math.min(1, mythP * 2) * (1 - 0.65 * truthRamp) : 0, transform: `scale(${0.5 + 0.5 * mythP - 0.12 * truthRamp})` }}>
            {n1}
            <div style={{ position: "absolute", left: "-6%", right: "-6%", top: "50%", height: 14, background: C.white, borderRadius: 99, transform: `scaleX(${ramp(t, tTruth, 0.35)})`, transformOrigin: "0 50%" }} />
          </div>
        )}
        {n2 && (
          <div style={{ fontSize: 124, fontWeight: 900, color: C.yellow, opacity: t >= tTruth ? Math.min(1, truthRaw * 2) : 0, transform: `scale(${0.4 + 0.6 * truthRaw})`, textShadow: "0 10px 0 #0b0f2e, 0 0 34px rgba(255,210,63,0.55)" }}>
            {n2}
          </div>
        )}
      </div>
    </>
  );
};

const DataScene: React.FC<{ scene: Scene; words: Word[] }> = ({ scene, words }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const dur = scene.duration;
  const T = useTema();
  const Hero = T.Hero;
  const silueta = T.silueta;
  const [kicker, n1, n2] = allocate([scene.title, scene.lines?.[0], scene.lines?.[1]]);
  const p1 = Math.max(0, Math.min(1, (parseNum(n1) ?? 2) / 100));
  const p2 = Math.max(0, Math.min(1, (parseNum(n2) ?? 20) / 100));
  // El dibujo del tema sale del centro (escena anterior). Solo el cerebro entra en el cuerpo humano.
  const move = ramp(t, 0, 0.62, Easing.inOut(Easing.cubic));
  const bx = lerp(540, 250, move);
  const by = lerp(880, silueta ? 606 : 720, move);
  const bs = lerp(470, silueta ? 196 : 236, move);
  const bodyIn = pop(t, 0.18, 0.4);
  const tWeigh = at(words, ["dos", "pesa", "2"], 0.28, dur);
  const tBurn = at(words, ["gasta", "quema", "consume", "energia"], 0.54, dur);
  const tTwenty = at(words, ["veinte", "20"], Math.min(0.8, tBurn / dur + 0.14), dur);
  const weighP = t >= tWeigh ? pop(t, tWeigh, 0.45) : 0;
  const fill1 = ramp(t, tWeigh, 0.65);
  const burnP = t >= tBurn ? pop(t, tBurn, 0.4) : 0;
  const twentyP = t >= tTwenty ? pop(t, tTwenty, 0.45) : 0;
  const fill2 = ramp(t, tTwenty, 0.8);
  const flash = t >= tBurn ? Math.max(0, 1 - (t - tBurn) / 0.55) : 0;
  const bodyBump = silueta && t >= tWeigh ? Math.sin(ramp(t, tWeigh, 0.35) * Math.PI) * 0.035 : 0;
  const boltOp = 0.22 + 0.78 * Math.min(1, burnP * 2);
  const boltScale = 0.85 + 0.15 * burnP + flash * 0.35 + (t >= tBurn ? 0.05 * Math.sin((t - tBurn) * 10) * Math.exp(-(t - tBurn) * 2) : 0);
  const labelStyle: React.CSSProperties = { position: "absolute", fontSize: 120, fontWeight: 900, whiteSpace: "nowrap", ...strokeText };
  return (
    <>
      <Kicker text={kicker} y={190} opacity={ramp(t, 0, 0.3)} />
      <Sfx at={tWeigh} name="pop" vol={0.3} />
      <Sfx at={tBurn} name="whoosh" vol={0.36} />
      <Sfx at={tTwenty} name="pop" vol={0.3} />
      {silueta && <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, bodyIn), transform: `scale(${1 + bodyBump})`, transformOrigin: "250px 1230px" }}>
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          <rect x={352} y={726} width={54} height={206} rx={27} fill={C.body} stroke={C.bodyLine} strokeWidth={7} />
          <rect x={94} y={726} width={54} height={206} rx={27} fill={C.body} stroke={C.bodyLine} strokeWidth={7} />
          <rect x={180} y={928} width={60} height={232} rx={28} fill={C.body} stroke={C.bodyLine} strokeWidth={7} />
          <rect x={260} y={928} width={60} height={232} rx={28} fill={C.body} stroke={C.bodyLine} strokeWidth={7} />
          <rect x={148} y={704} width={204} height={246} rx={64} fill={C.body} stroke={C.bodyLine} strokeWidth={7} />
          <circle cx={250} cy={606} r={94} fill={C.body} stroke={C.bodyLine} strokeWidth={7} />
          <rect x={84} y={1178} width={332} height={58} rx={24} fill="#0e1340" stroke={C.yellow} strokeWidth={8} />
          <rect x={212} y={1190} width={76} height={32} rx={10} fill={C.bg} stroke={flash > 0.05 ? C.yellow : C.cyan} strokeWidth={5} />
        </svg>
      </div>}
      <Hero x={bx} y={by} size={bs} glow={0.14 + 0.45 * flash + 0.05 * Math.sin(t * 5) * fill2} glowColor={C.yellow} t={t} />
      {flash > 0 && (
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: Math.min(1, flash * 1.6) }}>
          <polyline points="330,652 420,676 384,738 466,762 446,824 500,846" fill="none" stroke={C.yellow} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${C.yellow})` }} />
        </svg>
      )}
      {n1 && <div style={{ ...labelStyle, left: 492, top: 534, color: C.cyan, opacity: t >= tWeigh ? Math.min(1, weighP * 2) : 0, transform: `scale(${0.4 + 0.6 * weighP})`, transformOrigin: "0 50%" }}>{n1}</div>}
      <SegmentBar x={492} y={712} w={508} h={46} pct={p1 * fill1} color={C.cyan} />
      <div style={{ position: "absolute", left: 492, top: 838, width: 520, height: 130, borderTop: "4px dashed rgba(255,255,255,0.12)" }} />
      <Bolt x={488} y={846} opacity={boltOp} scale={boltScale} />
      {n2 && <div style={{ ...labelStyle, left: 592, top: 832, color: C.yellow, opacity: t >= tTwenty ? Math.min(1, twentyP * 2) : 0, transform: `scale(${0.4 + 0.6 * twentyP})`, transformOrigin: "0 50%" }}>{n2}</div>}
      <SegmentBar x={492} y={1000} w={508} h={46} pct={p2 * fill2} color={C.yellow} />
    </>
  );
};

const ScanStepsScene: React.FC<{ scene: Scene; words: Word[] }> = ({ scene, words }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const dur = scene.duration;
  const { Hero, Alt, Alt2, silueta } = useTema();
  const AltHero = Alt2 || Alt;
  const [kicker, ...rawItems] = allocate([scene.title, ...(scene.lines || [])]);
  const items = rawItems.filter(Boolean);
  // El dibujo vuelve al centro. Si el tema tiene cuerpo, el cerebro sale del cuerpo.
  const move = ramp(t, 0, 0.65, Easing.out(Easing.cubic));
  const fromX = silueta ? 250 : 540, fromY = silueta ? 606 : 870, fromS = silueta ? 196 : 470;
  const bx = lerp(fromX, 540, move), by = lerp(fromY, 870, move), bs = lerp(fromS, 470, move);
  const tScan = at(words, ["resonancia", "resonancias", "escaneo", "muestra", "analisis"], 0.08, dur);
  const tAll = at(words, ["todo", "toda", "actividad", "completo"], 0.46, dur);
  const sleeps = /dorm/i.test(scene.caption || "");
  const tSleep = sleeps ? at(words, ["dormido", "dormida", "duerme", "sueno"], 0.8, dur) : Infinity;
  const scanDur = 1.25;
  const scanPhase = t < tScan ? 0 : ((t - tScan) % scanDur) / scanDur;
  const brainH = bs * (200 / 220);
  const top = by - brainH / 2;
  const scanY = top + scanPhase * brainH;
  const lit = NODE_POS.map((_, i) => {
    if (t >= tAll - 0.05) return ramp(t, tAll + i * 0.06, 0.25, Easing.out(Easing.back(1.8)));
    if (t < tScan) return 0;
    const firstPass = tScan + 0.05 + i * 0.12;
    return t >= firstPass ? ramp(t, firstPass, 0.18) : 0;
  });
  const allP = t >= tAll ? pop(t, tAll, 0.4) : 0;
  const allRamp = ramp(t, tAll, 0.4);
  const litAvg = Math.min(1, lit.reduce((a, v) => a + v, 0) / 4);
  const glow = 0.2 + 0.38 * litAvg + 0.07 * Math.sin(t * 6);
  const sleepP = sleeps ? ramp(t, tSleep, 0.5) : 0;
  const scanOn = ramp(t, tScan - 0.1, 0.25);
  const activeIdx = items.length <= 1 ? 0 : Math.min(items.length - 1, Math.floor(interpolate(t, [dur * 0.18, dur * 0.86], [0, items.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const itemP = items.length <= 1 ? allP : pop(t, dur * 0.18 + activeIdx * (dur * 0.68) / items.length, 0.35);
  const moonP = sleepP > 0 ? pop(t, tSleep, 0.45) : 0;
  const zzz = [{ ch: "Z", x: 0, y: 0, s: 46, d: 0 }, { ch: "z", x: 40, y: -44, s: 60, d: 0.16 }, { ch: "z", x: 92, y: -96, s: 76, d: 0.32 }];
  return (
    <>
      {sleepP > 0 && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,8,35,0) 18%, rgba(5,8,35,0.5) 58%, rgba(5,8,35,0.78) 100%)", opacity: sleepP }} />}
      <Kicker text={kicker} y={190} opacity={ramp(t, 0, 0.3)} />
      <Sfx at={tScan} name="whoosh" vol={0.28} />
      <Sfx at={tAll} name="ding" vol={0.4} />
      {items.length > 0 && items.map((_, i) => <Sfx key={i} at={dur * 0.18 + (i * (dur * 0.68)) / items.length} name="pop" vol={0.24} />)}
      {sleeps && <Sfx at={tSleep} name="pop" vol={0.24} />}
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: Math.min(1, scanOn) * (0.35 + 0.65 * Math.min(1, move)) }}>
        {[280, 325, 370].map((r, i) => (
          <circle key={r} cx={bx} cy={by} r={r} fill="none" stroke={C.cyan} strokeWidth={5} opacity={0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 5 - i * 1.1))} />
        ))}
      </svg>
      <Gauge cx={bx} cy={by} r={bs * 0.6} pct={litAvg} color={C.cyan} width={22} opacity={Math.min(1, move) * 0.9} />
      <Hero x={bx} y={by} size={bs} glow={glow} glowColor={C.cyan} lit={lit} opacity={1 - allRamp} t={t} />
      {allRamp > 0.001 && <AltHero x={bx} y={by} size={bs} glow={glow} glowColor={C.cyan} lit={lit} opacity={allRamp} t={t} />}
      {scanOn > 0 && (
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: scanOn }}>
          <rect x={bx - bs * 0.5} y={scanY - 46} width={bs} height={46} fill="url(#scanFade)" opacity={0.35} />
          <defs>
            <linearGradient id="scanFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C.cyan} stopOpacity="0" />
              <stop offset="100%" stopColor={C.cyan} stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <line x1={bx - bs * 0.56} x2={bx + bs * 0.56} y1={scanY} y2={scanY} stroke={C.cyan} strokeWidth={9} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px ${C.cyan})` }} />
        </svg>
      )}
      {sleepP > 0 && (
        <>
          <div style={{ position: "absolute", left: 760, top: 470, width: 160, height: 160, opacity: Math.min(1, moonP), transform: `scale(${0.4 + 0.6 * moonP}) rotate(${-12 + 4 * Math.sin(t * 2)}deg)` }}>
            <svg viewBox="0 0 100 100" width={160} height={160} style={{ filter: `drop-shadow(0 0 20px rgba(255,210,63,0.6))` }}>
              <path d="M62 8 A46 46 0 1 0 98 78 A38 38 0 1 1 62 8 Z" fill={C.yellow} stroke="#e59b00" strokeWidth="4" />
            </svg>
          </div>
          {[0, 1, 2, 3, 4].map((i) => {
            const sx = [700, 930, 960, 720, 890][i], sy = [500, 540, 700, 690, 470][i];
            const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.2 + i * 1.3));
            return (
              <svg key={i} width={26} height={26} viewBox="0 0 24 24" style={{ position: "absolute", left: sx, top: sy, opacity: sleepP * tw }}>
                <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill={C.white} />
              </svg>
            );
          })}
          <div style={{ position: "absolute", left: 758, top: 600, ...strokeText }}>
            {zzz.map((z, i) => {
              const zp = t >= tSleep + z.d ? pop(t, tSleep + z.d, 0.4) : 0;
              const float = t >= tSleep ? Math.sin((t - tSleep) * 2.2 + i) * 8 : 0;
              return (
                <span key={i} style={{ position: "absolute", left: z.x, top: z.y + float, fontSize: z.s, fontWeight: 900, color: i === 2 ? C.yellow : C.white, opacity: Math.min(1, zp), transform: `scale(${0.4 + 0.6 * zp})`, display: "inline-block", WebkitTextStroke: "8px #0b0f2e", paintOrder: "stroke fill" }}>
                  {z.ch}
                </span>
              );
            })}
          </div>
        </>
      )}
      {items.length > 0 && (
        <div style={{ position: "absolute", top: 1198, left: 40, right: 40, display: "flex", justifyContent: "center" }}>
          <div style={{ background: "rgba(8,10,35,0.82)", border: `6px solid ${C.cyan}`, color: C.yellow, fontSize: 84, fontWeight: 900, padding: "12px 40px 6px", borderRadius: 24, whiteSpace: "nowrap", opacity: Math.min(1, itemP * 2), transform: `scale(${0.5 + 0.5 * itemP})`, textShadow: "0 6px 0 #0b0f2e, 0 0 26px rgba(255,210,63,0.4)" }}>
            {items[activeIdx]}
          </div>
        </div>
      )}
    </>
  );
};

const CompareScene: React.FC<{ scene: Scene; words: Word[] }> = ({ scene, words }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const dur = scene.duration;
  const { Hero, Alt, Alt2 } = useTema();
  const AltHero = Alt2 || Alt;
  const m = (scene.title || "").match(/^(.*?)\s+vs\.?\s+(.*)$/i);
  let kicker = "", leftLabel = "", rightLabel = "";
  if (m) { leftLabel = m[1].trim(); rightLabel = m[2].trim(); }
  else { [kicker, leftLabel, rightLabel] = allocate([scene.title, scene.lines?.[0] || "MITO", scene.lines?.[1] || "REALIDAD"]); }
  const lp = Math.max(0, Math.min(1, (parseNum(leftLabel) ?? 10) / 100));
  const rp = Math.max(0, Math.min(1, (parseNum(rightLabel) ?? 100) / 100));
  // El cerebro entero se parte en dos mitades.
  const split = ramp(t, 0, 0.55, Easing.out(Easing.cubic));
  const lx = lerp(540, 272, split), rx = lerp(540, 808, split), ly = lerp(880, 850, split), bs = lerp(470, 300, split);
  const tMyth = at(words, ["mito", "diez", "falso", "10"], 0.26, dur);
  const tTruth = at(words, ["realidad", "cien", "verdad", "100"], 0.58, dur);
  const mythRaw = t >= tMyth ? pop(t, tMyth, 0.4) : 0;
  const truthRaw = t >= tTruth ? pop(t, tTruth, 0.5) : 0;
  const mythRamp = ramp(t, tMyth, 0.5);
  const truthRamp = ramp(t, tTruth, 0.85);
  const leftDim = 0.55 * mythRamp + 0.15 * truthRamp;
  const rShake = shake(t, tTruth, 0.35, 10);
  const litRight = NODE_POS.map((_, i) => (t >= tTruth ? ramp(t, tTruth + 0.1 + i * 0.08, 0.28, Easing.out(Easing.back(1.8))) : 0));
  const vsP = ramp(t, 0.2, 0.4, Easing.out(Easing.back(1.8)));
  // Etiquetas largas (palabras en vez de cifras) se achican para no pisarse entre si.
  const lfs = leftLabel.length > 6 ? 62 : leftLabel.length > 4 ? 82 : 122;
  const rfs = rightLabel.length > 6 ? 66 : rightLabel.length > 4 ? 88 : 132;
  const valStyle: React.CSSProperties = { position: "absolute", top: 1136, fontSize: 122, fontWeight: 900, transformOrigin: "50% 50%", whiteSpace: "nowrap", ...strokeText };
  return (
    <>
      {kicker && <Kicker text={kicker} y={190} opacity={ramp(t, 0, 0.3)} />}
      <Sfx at={tMyth} name="buzz" vol={0.3} />
      <Sfx at={tTruth} name="ding" vol={0.42} />
      <div style={{ position: "absolute", left: 538, top: 606, width: 4, height: 680, background: "rgba(255,255,255,0.2)", opacity: split }} />
      <Gauge cx={lx} cy={ly} r={190} pct={lp * ramp(t, tMyth, 0.45)} color={C.red} width={24} opacity={split} />
      <Gauge cx={rx + rShake} cy={ly} r={190} pct={rp * truthRamp} color={C.yellow} width={24} opacity={split} />
      <Hero x={lx} y={ly} size={bs} dim={leftDim} lit={[0, 0, 0, 0]} t={t} />
      <AltHero x={rx + rShake} y={ly} size={bs} glow={0.12 + 0.45 * truthRamp + 0.06 * Math.sin(t * 5) * truthRamp} glowColor={C.yellow} lit={litRight} scale={1 + 0.05 * (truthRaw - truthRamp)} t={t} />
      <div style={{ position: "absolute", left: 540, top: 850, transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * vsP})`, opacity: Math.min(1, vsP * 2), fontSize: 104, fontWeight: 900, color: C.white, ...strokeText }}>
        VS
      </div>
      {leftLabel && t >= tMyth && <Mark kind="x" x={lx + 120} y={ly - 140} scale={mythRaw} opacity={Math.min(1, mythRaw * 2)} />}
      {rightLabel && t >= tTruth && <Mark kind="ok" x={rx - 120} y={ly - 140} scale={truthRaw} opacity={Math.min(1, truthRaw * 2)} />}
      {leftLabel && (
        <div style={{ ...valStyle, left: 272, fontSize: lfs, color: C.red, opacity: t >= tMyth ? Math.min(1, mythRaw * 2) * (1 - 0.35 * truthRamp) : 0, transform: `translateX(-50%) scale(${0.4 + 0.6 * mythRaw})` }}>
          {leftLabel}
          <span style={{ position: "absolute", left: "2%", right: "2%", top: "52%", height: 14, background: C.white, borderRadius: 99, transform: `scaleX(${ramp(t, tTruth, 0.35)})`, transformOrigin: "0 50%" }} />
        </div>
      )}
      {rightLabel && t >= tTruth && (
        <div style={{ ...valStyle, left: 808, color: C.yellow, fontSize: rfs, opacity: truthRamp, transform: `translateX(-50%) scale(${0.4 + 0.6 * truthRaw + 0.05 * (truthRaw - truthRamp)})`, textShadow: "0 10px 0 #0b0f2e, 0 0 34px rgba(255,210,63,0.55)" }}>
          {rightLabel}
        </div>
      )}
    </>
  );
};

const CtaScene: React.FC<{ scene: Scene; words: Word[] }> = ({ scene, words }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const dur = scene.duration;
  const { Hero, Alt, Alt2 } = useTema();
  const AltHero = Alt2 || Alt;
  const [kicker, sub] = allocate([scene.title || "MODO CURIOSO", scene.subtitle || scene.lines?.[0] || "CADA DÍA"]);
  // Los dos cerebros de la escena anterior se juntan y se vuelven la marca.
  const merge = ramp(t, 0, 0.48, Easing.inOut(Easing.cubic));
  const morph = ramp(t, 0.4, 0.38);
  const badgeP = pop(t, 0.44, 0.5);
  const tKick = at(words, ["modo", "curioso"], 0.12, dur);
  const tSub = at(words, ["dato", "cada", "dia", "nuevo"], 0.5, dur);
  const kickP = pop(t, Math.max(0.5, tKick - 0.05), 0.45);
  const subP = t >= tSub ? pop(t, tSub, 0.45) : 0;
  const beat = 1 + 0.022 * Math.sin(t * 6);
  const lx = lerp(272, 540, merge), rx = lerp(808, 540, merge), bs = lerp(300, 430, merge);
  const cx = 540, cy = 790;
  const brainOp = Math.max(0, 1 - morph);
  const ringP = t >= 0.44 ? ((t - 0.44) % 1.3) / 1.3 : -1;
  const colors: Record<string, string> = {};
  for (const w of wordsOf(kicker)) if (w === "CURIOSO" || w === "Curioso") colors[w] = C.yellow;
  return (
    <>
      <Sfx at={0.44} name="ding" vol={0.36} />
      <Sfx at={tSub} name="pop" vol={0.28} />
      {[0, 1].map((k) => {
        const ph = ringP < 0 ? -1 : (ringP + k * 0.5) % 1;
        if (ph < 0) return null;
        return <div key={k} style={{ position: "absolute", left: cx - 210 - ph * 120, top: cy - 210 - ph * 120, width: 420 + ph * 240, height: 420 + ph * 240, borderRadius: "50%", border: `6px solid ${C.yellow}`, opacity: (1 - ph) * 0.45 }} />;
      })}
      {brainOp > 0.001 && (
        <>
          <Hero x={lx} y={lerp(850, cy, merge)} size={bs} opacity={brainOp} glow={0.2} glowColor={C.yellow} lit={[1, 1, 1, 1]} t={t} />
          <AltHero x={rx} y={lerp(850, cy, merge)} size={bs} opacity={brainOp} glow={0.35} glowColor={C.yellow} lit={[1, 1, 1, 1]} t={t} />
        </>
      )}
      <div style={{ position: "absolute", left: cx - 210, top: cy - 210, width: 420, height: 420, transform: `scale(${(0.5 + 0.5 * badgeP) * beat}) rotate(${(1 - badgeP) * -16}deg)`, opacity: t >= 0.4 ? Math.min(1, morph * 1.6) : 0 }}>
        <svg viewBox="0 0 100 100" width={420} height={420} style={{ filter: "drop-shadow(0 16px 0 rgba(0,0,0,0.25))" }}>
          <defs>
            <radialGradient id="badgeG" cx="38%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#ffe27a" />
              <stop offset="100%" stopColor="#ffd23f" />
            </radialGradient>
          </defs>
          <path d="M50 6 C26 6 9 25 9 48 C9 72 26 92 50 96 C74 92 91 72 91 48 C91 25 74 6 50 6 Z" fill="url(#badgeG)" stroke="#e59b00" strokeWidth="4" />
          <circle cx="33" cy="42" r="7" fill={C.bg} />
          <circle cx="67" cy="42" r="7" fill={C.bg} />
          <circle cx="31" cy="39" r="2.2" fill={C.white} />
          <circle cx="65" cy="39" r="2.2" fill={C.white} />
          <path d="M33 62 Q50 80 67 62" stroke={C.bg} strokeWidth="6.5" fill="none" strokeLinecap="round" />
          <circle cx="23" cy="56" r="4.5" fill="#ff8fb8" opacity="0.6" />
          <circle cx="77" cy="56" r="4.5" fill="#ff8fb8" opacity="0.6" />
        </svg>
      </div>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + t * 0.5;
        const sx = cx + Math.cos(a) * 292, sy = cy + Math.sin(a) * 262;
        const sp = t >= 0.55 + i * 0.07 ? pop(t, 0.55 + i * 0.07, 0.4) : 0;
        return (
          <svg key={i} width={34} height={34} viewBox="0 0 24 24" style={{ position: "absolute", left: sx - 17, top: sy - 17, transform: `scale(${sp}) rotate(${t * 40 + i * 30}deg)`, opacity: Math.min(1, sp) * 0.9 }}>
            <path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill={i % 2 ? C.cyan : C.yellow} />
          </svg>
        );
      })}
      <Kicker text={kicker} y={1058} size={kicker.length > 15 ? 82 : 104} colors={colors} opacity={Math.min(1, kickP * 2)} scale={0.6 + 0.4 * kickP} />
      {sub && (
        <div style={{ position: "absolute", top: 1250, left: "50%", transform: `translateX(-50%) scale(${0.5 + 0.5 * subP})`, opacity: Math.min(1, subP * 2), background: C.yellow, color: C.bg, fontSize: 70, fontWeight: 900, padding: "12px 46px 8px", borderRadius: 999, whiteSpace: "nowrap", letterSpacing: 2, boxShadow: "0 12px 0 #a3680a" }}>
          {sub}
        </div>
      )}
    </>
  );
};

const MindScene: React.FC<{ scene: Scene; words: Word[]; mode: "brain" | "regions" }> = ({ scene, words, mode }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const dur = scene.duration;
  const { Hero } = useTema();
  const [kicker, ...rawItems] = allocate([scene.title, ...(scene.lines || [])]);
  const items = rawItems.filter(Boolean);
  const colors = [C.cyan, C.yellow, C.red, C.green];
  const times = items.map((it, i) => at(words, [wordsOf(it)[0] || ""], 0.16 + i * 0.2, dur));
  const inP = pop(t, 0, 0.5);
  const lit = NODE_POS.map((_, i) => {
    const start = items.length > 0 && i < items.length ? times[i] : 0.18 + i * 0.17;
    return mode === "regions" ? ramp(t, start, 0.32, Easing.out(Easing.back(1.8))) : ramp(t, 0.25 + i * 0.08, 0.3, Easing.out(Easing.back(1.8)));
  });
  const avg = Math.min(1, lit.reduce((a, v) => a + v, 0) / (mode === "regions" ? 4 : 1));
  let active = -1;
  for (let i = 0; i < times.length; i++) if (t >= times[i]) active = i;
  const labelP = active >= 0 ? pop(t, times[active], 0.35) : 0;
  const pulse = ((t % 1.4) / 1.4);
  return (
    <>
      <Kicker text={kicker} y={190} opacity={Math.min(1, inP * 1.4)} scale={0.85 + 0.15 * inP} />
      {mode === "regions"
        ? times.map((tt, i) => <Sfx key={i} at={tt} name="pop" vol={0.26} />)
        : [0, 1, 2].map((i) => <Sfx key={i} at={0.25 + i * 0.08} name="pop" vol={0.22} />)}
      <Gauge cx={540} cy={880} r={282 + pulse * 46} pct={mode === "regions" ? avg : 0} color={C.cyan} width={6} opacity={(1 - pulse) * 0.5} />
      {mode === "brain" && [0, 1, 2].map((i) => {
        const ph = (pulse + i / 3) % 1;
        return <div key={i} style={{ position: "absolute", left: 540 - 240 - ph * 110, top: 880 - 240 - ph * 110, width: 480 + ph * 220, height: 480 + ph * 220, borderRadius: "50%", border: `6px solid ${C.yellow}`, opacity: (1 - ph) * 0.32 }} />;
      })}
      <Hero x={540} y={880} size={470} dim={mode === "regions" ? 0.3 * (1 - avg) : 0} glow={0.26 + 0.3 * avg + 0.06 * Math.sin(t * 5)} glowColor={mode === "regions" ? C.cyan : C.yellow} lit={mode === "regions" ? lit : NODE_POS.map((_, i) => lit[i] * 0)} nodeColors={colors} scale={0.85 + 0.15 * inP + 0.012 * Math.sin(t * 6)} t={t} />
      {items.length > 0 && active >= 0 && (
        <div style={{ position: "absolute", top: 1200, left: 40, right: 40, display: "flex", justifyContent: "center" }}>
          <div style={{ background: "rgba(8,10,35,0.82)", border: `6px solid ${mode === "regions" ? colors[Math.min(3, active)] : C.yellow}`, color: C.yellow, fontSize: 80, fontWeight: 900, padding: "12px 40px 6px", borderRadius: 24, whiteSpace: "nowrap", opacity: Math.min(1, labelP * 2), transform: `scale(${0.5 + 0.5 * labelP})`, textShadow: "0 6px 0 #0b0f2e" }}>
            {items[active]}
          </div>
        </div>
      )}
    </>
  );
};

const TimelineScene: React.FC<{ scene: Scene; words: Word[] }> = ({ scene, words }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const dur = scene.duration;
  const { Alt, Alt2 } = useTema();
  const AltHero = Alt2 || Alt;
  const [kicker, big, sub] = allocate([scene.title, scene.lines?.[0], scene.lines?.[1]]);
  const barX = 110, barW = 860, barY = 930;
  const p = ramp(t, 0.12, dur * 0.7, Easing.inOut(Easing.cubic));
  const tBig = at(words, [wordsOf(big)[0] || "ano", "siglo", "anos"], 0.3, dur);
  const tSub = at(words, [wordsOf(sub)[0] || "nunca", "hoy"], 0.68, dur);
  const bigP = t >= tBig ? pop(t, tBig, 0.45) : 0;
  const subP = t >= tSub ? pop(t, tSub, 0.4) : 0;
  const inP = pop(t, 0, 0.45);
  return (
    <>
      <Kicker text={kicker} y={190} opacity={ramp(t, 0, 0.3)} />
      <Sfx at={tBig} name="pop" vol={0.3} />
      <Sfx at={tSub} name="ding" vol={0.34} />
      <AltHero x={540} y={470} size={180} glow={0.3 + 0.1 * Math.sin(t * 5)} glowColor={C.cyan} scale={0.7 + 0.3 * inP} t={t} />
      {big && (
        <div style={{ position: "absolute", top: 596, left: 40, right: 40, textAlign: "center", fontSize: 150, fontWeight: 900, color: C.yellow, opacity: t >= tBig ? Math.min(1, bigP * 2) : 0, transform: `scale(${0.4 + 0.6 * bigP})`, whiteSpace: "nowrap", ...strokeText }}>
          {big}
        </div>
      )}
      <div style={{ position: "absolute", left: barX, top: barY, width: barW, height: 22, borderRadius: 14, background: "rgba(255,255,255,0.16)" }}>
        <div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 14, background: C.cyan, boxShadow: `0 0 18px ${C.cyan}` }} />
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: `${(i + 1) * 10}%`, top: 34, width: 4, height: 14, marginLeft: -2, background: "rgba(255,255,255,0.4)", borderRadius: 2 }} />
        ))}
        <div style={{ position: "absolute", left: `${p * 100}%`, top: 11, width: 64, height: 64, marginLeft: -32, marginTop: -32, borderRadius: "50%", background: C.yellow, border: `9px solid ${C.bg}`, boxShadow: `0 0 22px ${C.yellow}` }} />
      </div>
      {sub && (
        <div style={{ position: "absolute", top: 1030, left: 40, right: 40, display: "flex", justifyContent: "center" }}>
          <div style={{ background: "rgba(8,10,35,0.82)", border: `6px solid ${C.yellow}`, color: C.white, fontSize: 74, fontWeight: 900, padding: "12px 38px 6px", borderRadius: 22, whiteSpace: "nowrap", opacity: t >= tSub ? Math.min(1, subP * 2) : 0, transform: `scale(${0.5 + 0.5 * subP})`, textShadow: "0 6px 0 #0b0f2e" }}>
            {sub}
          </div>
        </div>
      )}
    </>
  );
};

const BarsScene: React.FC<{ scene: Scene; words: Word[] }> = ({ scene, words }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const dur = scene.duration;
  const { Hero } = useTema();
  const [kicker, l1, l2] = allocate([scene.title, scene.lines?.[0], scene.lines?.[1]]);
  const v1 = parseNum(l1) ?? 10;
  const v2 = parseNum(l2) ?? 100;
  const maxV = Math.max(v1, v2, 1);
  const HMAX = 480, baseY = 1290, barW = 170;
  const xs = [350, 730];
  const t1 = at(words, [wordsOf(l1)[0] || "primero"], 0.22, dur);
  const t2 = at(words, [wordsOf(l2)[0] || "segundo"], 0.52, dur);
  const g1 = ramp(t, t1, 0.75, Easing.out(Easing.back(1.4)));
  const g2 = ramp(t, t2, 0.75, Easing.out(Easing.back(1.4)));
  const p1 = t >= t1 ? pop(t, t1, 0.45) : 0;
  const p2 = t >= t2 ? pop(t, t2, 0.45) : 0;
  const hs = [Math.max(10, (v1 / maxV) * HMAX * g1), Math.max(10, (v2 / maxV) * HMAX * g2)];
  const labels = [l1, l2];
  const cols = [C.cyan, C.yellow];
  const pops = [p1, p2];
  const inP = ramp(t, 0, 0.3);
  return (
    <>
      <Kicker text={kicker} y={190} opacity={inP} />
      <Sfx at={t1} name="pop" vol={0.3} />
      <Sfx at={t2} name="ding" vol={0.38} />
      <Hero x={540} y={430} size={176} glow={0.24} glowColor={C.cyan} opacity={inP} scale={0.7 + 0.3 * pop(t, 0, 0.45)} t={t} />
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: inP }}>
        {[0, 0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1={110} x2={970} y1={baseY - HMAX * g} y2={baseY - HMAX * g} stroke="rgba(255,255,255,0.14)" strokeWidth={g === 0 ? 6 : 3} strokeDasharray={g === 0 ? undefined : "10 12"} />
        ))}
      </svg>
      {[0, 1].map((i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: xs[i] - barW / 2, top: baseY - hs[i], width: barW, height: hs[i], background: cols[i], borderRadius: "18px 18px 6px 6px", boxShadow: `0 0 30px ${cols[i]}66` }} />
          {labels[i] && (
            <div style={{ position: "absolute", left: xs[i], top: baseY - hs[i] - 132, transform: `translateX(-50%) scale(${0.4 + 0.6 * pops[i]})`, opacity: t >= (i === 0 ? t1 : t2) ? Math.min(1, pops[i] * 2) : 0, fontSize: 104, fontWeight: 900, color: cols[i], whiteSpace: "nowrap", textAlign: "center", width: 420, ...strokeText }}>
              {labels[i]}
            </div>
          )}
        </React.Fragment>
      ))}
    </>
  );
};

// ---------- shell ----------
const SceneView: React.FC<{ scene: Scene; index: number; images?: string[]; timing?: Timing; tema: Tema; offset?: number }> = ({ scene, index, images, timing, tema, offset = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const dur = scene.duration;
  const words = captionWords(scene.caption || "", dur, timing);
  const img = images && images.length > 0 && scene.type !== "title" && scene.type !== "cta" ? images[index % images.length] : null;
  const body = (() => {
    switch (scene.type) {
      case "title": return <TitleScene scene={scene} words={words} />;
      case "myth": return <MythScene scene={scene} words={words} />;
      case "data": return <DataScene scene={scene} words={words} />;
      case "steps":
      case "scan": return <ScanStepsScene scene={scene} words={words} />;
      case "compare": return <CompareScene scene={scene} words={words} />;
      case "cta": return <CtaScene scene={scene} words={words} />;
      case "regions": return <MindScene scene={scene} words={words} mode="regions" />;
      case "brain": return <MindScene scene={scene} words={words} mode="brain" />;
      case "timeline": return <TimelineScene scene={scene} words={words} />;
      case "bars": return <BarsScene scene={scene} words={words} />;
      default: return <TitleScene scene={scene} words={words} />;
    }
  })();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <TemaCtx.Provider value={tema}>
        {img ? <FotoFondo src={img} t={t / Math.max(0.01, dur)} index={index} /> : <FormasFondo t={t} a1={tema.acento1} a2={tema.acento2} />}
        {tema.Fondo && <tema.Fondo t={t + offset} a1={tema.acento1} a2={tema.acento2} />}
        <Sfx at={0} name="whoosh" vol={0.16} />
        {body}
        <Captions words={words} t={t} />
      </TemaCtx.Provider>
    </AbsoluteFill>
  );
};

const FotoFondo: React.FC<{ src: string; t: number; index: number }> = ({ src, t, index }) => {
  const zoom = interpolate(t, [0, 1], [1.08, 1.22]);
  const panX = interpolate(t, [0, 1], index % 2 === 0 ? [-3, 3] : [3, -3]);
  const panY = interpolate(t, [0, 1], index % 3 === 0 ? [2, -2] : [-2, 2]);
  return (
    <AbsoluteFill>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom}) translate(${panX}%, ${panY}%)`, filter: "brightness(0.34) saturate(1.1) blur(1.5px)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(21,27,84,0.6) 0%, rgba(21,27,84,0.78) 55%, rgba(11,15,46,0.94) 100%)" }} />
    </AbsoluteFill>
  );
};

const FormasFondo: React.FC<{ t: number; a1?: string; a2?: string }> = ({ t, a1 = "#4dd8ff", a2 = "#ffd23f" }) => {
  const float = 1 + 0.1 * Math.sin(t * Math.PI * 0.5);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 42%, #1d2670 0%, #151b54 46%, #0b0f2e 100%)" }} />
      <div style={{ position: "absolute", width: 720, height: 720, borderRadius: "50%", top: 430, left: -300, background: `radial-gradient(circle, ${hexA(a1, 0.22)} 0%, ${hexA(a1, 0)} 70%)`, transform: `scale(${float}) rotate(${t * 14}deg)` }} />
      <div style={{ position: "absolute", width: 760, height: 760, borderRadius: "50%", bottom: 240, right: -300, background: `radial-gradient(circle, ${hexA(a2, 0.2)} 0%, ${hexA(a2, 0)} 70%)`, transform: `scale(${2 - float}) rotate(${-t * 10}deg)` }} />
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: 0.16 }}>
        {Array.from({ length: 15 }).map((_, r) => Array.from({ length: 9 }).map((__, c) => (
          <circle key={`${r}-${c}`} cx={60 + c * 120} cy={120 + r * 120} r={3} fill={C.white} />
        )))}
      </svg>
    </AbsoluteFill>
  );
};

export const Short: React.FC<{ scenes: Scene[]; images?: string[]; timings?: Timing[]; tema?: string }> = ({ scenes, images, timings, tema }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const visual = React.useMemo(() => elegirTema(tema || "", scenes), [tema, scenes]);
  const progress = Math.min(1, frame / Math.max(1, durationInFrames - 1));
  // Musica suave de fondo, siempre muy por debajo de la voz, con entrada y salida cortas.
  const volMusica = (f: number) => {
    const sec = f / fps;
    const fin = durationInFrames / fps;
    return 0.15 * Math.min(1, sec / 0.7) * Math.min(1, Math.max(0, (fin - sec) / 1.0));
  };
  let cursor = 0;
  const seqs = scenes.map((s, i) => {
    const from = Math.round(cursor * fps);
    const dur = Math.max(1, Math.round(s.duration * fps));
    cursor += s.duration;
    return { s, from, dur, i, timing: timings?.find((x) => x.id === s.id) };
  });
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: "'Arial Black', Impact, 'Segoe UI', sans-serif", color: C.white }}>
      <Audio src={staticFile("audio/musica.wav")} loop loopVolumeCurveBehavior="extend" volume={volMusica} />
      {seqs.map(({ s, from, dur, i, timing }) => (
        <Sequence key={s.id} from={from} durationInFrames={dur}>
          <SceneView scene={s} index={i} images={images} timing={timing} tema={visual} offset={from / fps} />
        </Sequence>
      ))}
      <div style={{ position: "absolute", top: 52, left: 48, display: "flex", alignItems: "center", gap: 14, background: "rgba(8,10,35,0.6)", padding: "10px 22px 10px 14px", borderRadius: 40, zIndex: 50 }}>
        <svg width="46" height="46" viewBox="0 0 100 100">
          <path d="M50 8 C28 8 12 26 12 48 C12 70 28 88 50 92 C72 88 88 70 88 48 C88 26 72 8 50 8 Z" fill={C.yellow} stroke="#e59b00" strokeWidth="4" />
          <circle cx="34" cy="42" r="6" fill={C.bg} />
          <circle cx="66" cy="42" r="6" fill={C.bg} />
          <path d="M36 62 Q50 74 64 62" stroke={C.bg} strokeWidth="5" fill="none" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 22, letterSpacing: 2, fontWeight: 900 }}>MODO CURIOSO</span>
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 10, background: "rgba(255,255,255,0.14)", zIndex: 60 }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", background: C.yellow }} />
      </div>
    </AbsoluteFill>
  );
};
