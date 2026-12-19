import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

const C = {
  bg: "#151b54",
  yellow: "#ffd23f",
  red: "#ff4d5a",
  cyan: "#4dd8ff",
  white: "#ffffff",
};

type Scene = {
  id: string;
  type: "title" | "brain" | "regions" | "scan" | "timeline" | "bars" | "cta";
  duration: number;
  title?: string;
  subtitle?: string;
  lines?: string[];
  caption?: string;
};

export const Short: React.FC<{ scenes: Scene[] }> = ({ scenes }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const progress = frame / Math.max(1, durationInFrames - 1);

  let cursor = 0;
  const seqs = scenes.map((s) => {
    const from = Math.round(cursor * fps);
    const dur = Math.round(s.duration * fps);
    cursor += s.duration;
    return { s, from, dur };
  });

  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: "Arial Black, Impact, sans-serif", color: C.white }}>
      <div style={{
        position: "absolute", top: 60, left: 60, display: "flex", alignItems: "center", gap: 14,
        background: "rgba(0,0,0,0.35)", padding: "12px 20px", borderRadius: 40, zIndex: 10,
      }}>
        <svg width="44" height="44" viewBox="0 0 100 100">
          <path d="M50 8 C28 8 12 26 12 48 C12 70 28 88 50 92 C72 88 88 70 88 48 C88 26 72 8 50 8 Z" fill={C.yellow} />
          <circle cx="34" cy="42" r="6" fill={C.bg} />
          <circle cx="66" cy="42" r="6" fill={C.bg} />
          <path d="M36 62 Q50 74 64 62" stroke={C.bg} strokeWidth="5" fill="none" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 22, letterSpacing: 2 }}>MODO CURIOSO</span>
      </div>

      {seqs.map(({ s, from, dur }) => (
        <Sequence key={s.id} from={from} durationInFrames={dur}>
          <SceneView scene={s} />
        </Sequence>
      ))}

      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 8, background: "rgba(255,255,255,0.15)", zIndex: 20 }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", background: C.yellow }} />
      </div>
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / Math.max(1, durationInFrames);

  return (
    <AbsoluteFill style={{ padding: "0 80px" }}>
      {scene.type === "title" && <TitleScene scene={scene} t={t} />}
      {scene.type === "regions" && <RegionsScene scene={scene} t={t} />}
      {scene.type === "scan" && <ScanScene scene={scene} t={t} />}
      {scene.type === "timeline" && <TimelineScene scene={scene} t={t} />}
      {scene.type === "bars" && <BarsScene scene={scene} t={t} />}
      {scene.type === "cta" && <CtaScene scene={scene} t={t} />}
      {scene.type === "brain" && <BrainScene scene={scene} t={t} />}

      {scene.caption && (
        <div style={{
          position: "absolute", bottom: 110, left: 40, right: 40, textAlign: "center",
          fontSize: 46, lineHeight: 1.15, fontWeight: 900,
          textShadow: "0 6px 16px rgba(0,0,0,0.9)",
          background: "rgba(0,0,0,0.55)", padding: "14px 22px", borderRadius: 18,
          transform: `scale(${interpolate(t, [0, 0.08], [0.85, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) })})`,
          opacity: interpolate(t, [0, 0.08, 0.9, 1], [0, 1, 1, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          {scene.caption}
        </div>
      )}
    </AbsoluteFill>
  );
};

const TitleScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const scale = interpolate(t, [0, 0.25], [0.6, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) });
  const stampOp = interpolate(t, [0.3, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 40 }}>
      <h1 style={{ fontSize: 92, lineHeight: 1.02, margin: 0, transform: `scale(${scale})`, textShadow: "0 8px 24px rgba(0,0,0,0.7)" }}>{scene.title}</h1>
      {scene.subtitle && (
        <div style={{
          fontSize: 120, color: C.red, transform: `rotate(-8deg) scale(${stampOp})`,
          border: `10px solid ${C.red}`, padding: "10px 30px", borderRadius: 12, opacity: stampOp,
        }}>
          {scene.subtitle}
        </div>
      )}
    </div>
  );
};

const BrainScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => (
  <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 30 }}>
    <h2 style={{ fontSize: 76, margin: 0, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.title}</h2>
    <Brain t={t} />
  </div>
);

const RegionsScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const off = interpolate(t, [0, 0.6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 30 }}>
      <h2 style={{ fontSize: 72, margin: 0, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.title}</h2>
      <Brain t={t} grayAmount={off} />
      <div style={{ fontSize: 48, color: C.red }}>{scene.lines?.[0]}</div>
      <div style={{ fontSize: 36, opacity: 0.8 }}>{scene.lines?.[1]}</div>
      <div style={{ fontSize: 36, opacity: 0.8 }}>{scene.lines?.[2]}</div>
    </div>
  );
};

const ScanScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const scanY = interpolate(t, [0, 1], [0, 100]);
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 30 }}>
      <h2 style={{ fontSize: 72, margin: 0, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.title}</h2>
      <div style={{ position: "relative", width: 420, height: 420 }}>
        <Brain t={1} glow />
        <div style={{
          position: "absolute", left: 0, right: 0, top: `${scanY}%`, height: 6,
          background: C.cyan, boxShadow: `0 0 24px ${C.cyan}`,
        }} />
      </div>
      <div style={{ fontSize: 44, color: C.cyan }}>{scene.lines?.[0]}</div>
      <div style={{ fontSize: 34 }}>{scene.lines?.[1]}</div>
      <div style={{ fontSize: 34, opacity: 0.7 }}>{scene.lines?.[2]}</div>
    </div>
  );
};

const TimelineScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const x = interpolate(t, [0, 0.7], [0, 100], { extrapolateRight: "clamp" });
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 40 }}>
      <h2 style={{ fontSize: 72, margin: 0, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.title}</h2>
      <div style={{ width: "80%", height: 8, background: "rgba(255,255,255,0.2)", position: "relative", borderRadius: 4 }}>
        <div style={{ width: `${x}%`, height: "100%", background: C.yellow, borderRadius: 4 }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", width: "80%", fontSize: 30, opacity: 0.7 }}>
        <span>1900</span><span>HOY</span>
      </div>
      <div style={{ fontSize: 96, color: C.red, transform: `scale(${interpolate(t, [0.5, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>
        {scene.lines?.[0]}
      </div>
      <div style={{ fontSize: 36, opacity: 0.8 }}>{scene.lines?.[1]}</div>
    </div>
  );
};

const BarsScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const b1 = interpolate(t, [0.1, 0.5], [0, 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b2 = interpolate(t, [0.3, 0.7], [0, 20], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 40 }}>
      <h2 style={{ fontSize: 76, margin: 0, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.title}</h2>
      <div style={{ display: "flex", gap: 60, alignItems: "flex-end" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 120, height: `${b1 * 30}px`, background: C.cyan, borderRadius: 8 }} />
          <div style={{ marginTop: 16, fontSize: 34 }}>{scene.lines?.[0]}</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 120, height: `${b2 * 12}px`, background: C.yellow, borderRadius: 8 }} />
          <div style={{ marginTop: 16, fontSize: 34 }}>{scene.lines?.[1]}</div>
        </div>
      </div>
    </div>
  );
};

const CtaScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const scale = interpolate(t, [0, 0.3], [0.5, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) });
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 30 }}>
      <h2 style={{ fontSize: 84, margin: 0, transform: `scale(${scale})`, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.title}</h2>
      <div style={{ fontSize: 44, color: C.yellow }}>{scene.subtitle}</div>
    </div>
  );
};

const Brain: React.FC<{ t: number; grayAmount?: number; glow?: boolean }> = ({ t, grayAmount = 0, glow = false }) => {
  const pulse = 1 + 0.05 * Math.sin(t * Math.PI * 6);
  return (
    <svg width="360" height="360" viewBox="0 0 100 100" style={{ transform: `scale(${pulse})` }}>
      <defs>
        <radialGradient id="g" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={glow ? C.cyan : C.yellow} stopOpacity="0.9" />
          <stop offset="100%" stopColor={C.bg} stopOpacity="0.2" />
        </radialGradient>
      </defs>
      <path d="M50 8 C28 8 12 26 12 48 C12 70 28 88 50 92 C72 88 88 70 88 48 C88 26 72 8 50 8 Z" fill="url(#g)" />
      <ellipse cx="36" cy="40" rx="10" ry="14" fill={grayAmount > 0.5 ? "#555" : C.white} opacity="0.6" />
      <ellipse cx="64" cy="40" rx="10" ry="14" fill={grayAmount > 0.5 ? "#555" : C.white} opacity="0.6" />
      <ellipse cx="50" cy="66" rx="14" ry="10" fill={grayAmount > 0.5 ? "#555" : C.white} opacity="0.6" />
    </svg>
  );
};
