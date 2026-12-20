import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

const C = {
  bg: "#151b54",
  yellow: "#ffd23f",
  red: "#ff4d5a",
  cyan: "#4dd8ff",
  white: "#ffffff",
};

type Scene = {
  id: string;
  type: "title" | "brain" | "regions" | "scan" | "timeline" | "bars" | "myth" | "data" | "steps" | "compare" | "cta";
  duration: number;
  title?: string;
  subtitle?: string;
  lines?: string[];
  caption?: string;
};

export const Short: React.FC<{ scenes: Scene[]; images?: string[] }> = ({ scenes, images }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const progress = frame / Math.max(1, durationInFrames - 1);

  let cursor = 0;
  const seqs = scenes.map((s, i) => {
    const from = Math.round(cursor * fps);
    const dur = Math.round(s.duration * fps);
    cursor += s.duration;
    return { s, from, dur, i };
  });

  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: "Arial Black, Impact, sans-serif", color: C.white }}>
      {seqs.map(({ s, from, dur, i }) => (
        <Sequence key={s.id} from={from} durationInFrames={dur}>
          <SceneView scene={s} index={i} images={images} />
        </Sequence>
      ))}

      <div style={{
        position: "absolute", top: 60, left: 60, display: "flex", alignItems: "center", gap: 14,
        background: "rgba(0,0,0,0.45)", padding: "12px 20px", borderRadius: 40, zIndex: 50,
      }}>
        <svg width="44" height="44" viewBox="0 0 100 100">
          <path d="M50 8 C28 8 12 26 12 48 C12 70 28 88 50 92 C72 88 88 70 88 48 C88 26 72 8 50 8 Z" fill={C.yellow} />
          <circle cx="34" cy="42" r="6" fill={C.bg} />
          <circle cx="66" cy="42" r="6" fill={C.bg} />
          <path d="M36 62 Q50 74 64 62" stroke={C.bg} strokeWidth="5" fill="none" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 22, letterSpacing: 2 }}>MODO CURIOSO</span>
      </div>

      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 8, background: "rgba(255,255,255,0.15)", zIndex: 60 }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", background: C.yellow }} />
      </div>
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{ scene: Scene; index: number; images?: string[] }> = ({ scene, index, images }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / Math.max(1, durationInFrames);

  const imgList = images && images.length > 0 ? images : [];
  const img = imgList.length > 0 && scene.type !== "title" && scene.type !== "cta"
    ? imgList[index % imgList.length]
    : null;

  return (
    <AbsoluteFill style={{ padding: "0 80px", overflow: "hidden" }}>
      {img && <FotoFondo src={img} t={t} index={index} />}
      {!img && <FormasFondo t={t} />}

      {scene.type === "title" && <TitleScene scene={scene} t={t} />}
      {scene.type === "regions" && <RegionsScene scene={scene} t={t} />}
      {scene.type === "scan" && <ScanScene scene={scene} t={t} />}
      {scene.type === "timeline" && <TimelineScene scene={scene} t={t} />}
      {scene.type === "bars" && <BarsScene scene={scene} t={t} />}
      {scene.type === "brain" && <BrainScene scene={scene} t={t} />}
      {scene.type === "myth" && <MythScene scene={scene} t={t} />}
      {scene.type === "data" && <DataScene scene={scene} t={t} />}
      {scene.type === "steps" && <StepsScene scene={scene} t={t} />}
      {scene.type === "compare" && <CompareScene scene={scene} t={t} />}
      {scene.type === "cta" && <CtaScene scene={scene} t={t} />}

      {scene.caption && (
        <div style={{
          position: "absolute", bottom: 720, left: 40, right: 40, textAlign: "center",
          fontSize: 64, lineHeight: 1.12, fontWeight: 900, color: C.yellow,
          WebkitTextStroke: "7px #0b0f2e",
          textShadow: "0 8px 22px rgba(0,0,0,0.95)",
          background: "rgba(10,14,45,0.8)", padding: "16px 26px", borderRadius: 22,
          border: `4px solid ${C.yellow}`,
          transform: `scale(${interpolate(t, [0, 0.08], [0.8, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) })})`,
          opacity: interpolate(t, [0, 0.08, 0.9, 1], [0, 1, 1, 0.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          {scene.caption}
        </div>
      )}
    </AbsoluteFill>
  );
};

const FotoFondo: React.FC<{ src: string; t: number; index: number }> = ({ src, t, index }) => {
  const zoom = interpolate(t, [0, 1], [1.08, 1.24]);
  const panX = interpolate(t, [0, 1], index % 2 === 0 ? [-3, 3] : [3, -3]);
  const panY = interpolate(t, [0, 1], index % 3 === 0 ? [2, -2] : [-2, 2]);
  return (
    <AbsoluteFill>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${zoom}) translate(${panX}%, ${panY}%)`,
          filter: "brightness(0.55) saturate(1.15)",
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(21,27,84,0.35) 0%, rgba(21,27,84,0.55) 55%, rgba(21,27,84,0.9) 100%)" }} />
    </AbsoluteFill>
  );
};

const FormasFondo: React.FC<{ t: number }> = ({ t }) => {
  const float = 1 + 0.12 * Math.sin(t * Math.PI * 4);
  return (
    <AbsoluteFill>
      <div style={{
        position: "absolute", width: 560, height: 560, borderRadius: "50%", top: 220, left: -180,
        background: "radial-gradient(circle, rgba(77,216,255,0.35) 0%, rgba(77,216,255,0) 70%)",
        transform: `scale(${float}) rotate(${t * 40}deg)`,
      }} />
      <div style={{
        position: "absolute", width: 620, height: 620, borderRadius: "50%", bottom: 180, right: -220,
        background: "radial-gradient(circle, rgba(255,210,63,0.3) 0%, rgba(255,210,63,0) 70%)",
        transform: `scale(${2 - float}) rotate(${-t * 30}deg)`,
      }} />
    </AbsoluteFill>
  );
};

const TitleScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const scale = interpolate(t, [0, 0.25], [0.6, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) });
  const stampOp = interpolate(t, [0.3, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = Math.sin(t * Math.PI * 20) * 4 * (1 - Math.min(1, t * 2));
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 40 }}>
      <h1 style={{ fontSize: 92, lineHeight: 1.02, margin: 0, transform: `translateX(${shake}px) scale(${scale})`, textShadow: "0 8px 24px rgba(0,0,0,0.7)" }}>{scene.title}</h1>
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
      <div style={{ fontSize: 48, color: C.red, transform: `scale(${interpolate(t, [0.4, 0.6], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }}>{scene.lines?.[0]}</div>
      <div style={{ fontSize: 36, opacity: 0.85 }}>{scene.lines?.[1]}</div>
      <div style={{ fontSize: 36, opacity: 0.85 }}>{scene.lines?.[2]}</div>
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

const MythScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const strike = interpolate(t, [0.25, 0.45], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const truth = interpolate(t, [0.5, 0.68], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const shake = Math.sin(t * Math.PI * 24) * 5 * (t > 0.45 && t < 0.6 ? 1 : 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 44 }}>
      <h2 style={{ fontSize: 72, margin: 0, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.title}</h2>
      <div style={{ position: "relative", padding: "20px 36px", border: `10px solid ${C.red}`, borderRadius: 18, opacity: interpolate(t, [0.3, 0.45], [1, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        <div style={{ fontSize: 64, color: C.red, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.lines?.[0]}</div>
        <div style={{ position: "absolute", left: "0%", top: "50%", width: `${strike}%`, height: 12, background: C.red, transform: "translateY(-50%)" }} />
      </div>
      <div style={{
        fontSize: 78, color: C.yellow, padding: "18px 40px", background: "rgba(10,14,45,0.85)", borderRadius: 18,
        border: `8px solid ${C.yellow}`, transform: `translateX(${shake}px) scale(${truth})`,
        textShadow: "0 6px 18px rgba(0,0,0,0.8)", opacity: truth > 0.01 ? 1 : 0,
      }}>
        {scene.lines?.[1] || scene.subtitle}
      </div>
      {scene.lines?.[2] && <div style={{ fontSize: 40, opacity: 0.9 }}>{scene.lines?.[2]}</div>}
    </div>
  );
};

const DataScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const pop = interpolate(t, [0.05, 0.3], [0.3, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  const wobble = Math.sin(t * Math.PI * 6) * 3;
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 30 }}>
      <h2 style={{ fontSize: 72, margin: 0, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.title}</h2>
      <div style={{
        fontSize: 220, lineHeight: 1, color: C.yellow, transform: `rotate(${wobble}deg) scale(${pop})`,
        textShadow: "0 10px 30px rgba(0,0,0,0.85)",
      }}>
        {scene.lines?.[0]}
      </div>
      <div style={{ fontSize: 52, color: C.white, textShadow: "0 6px 18px rgba(0,0,0,0.85)" }}>{scene.lines?.[1]}</div>
      {scene.lines?.[2] && <div style={{ fontSize: 40, color: C.cyan }}>{scene.lines?.[2]}</div>}
    </div>
  );
};

const StepsScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const items = (scene.lines && scene.lines.length > 0 ? scene.lines : [scene.title || ""]).filter(Boolean);
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 30 }}>
      <h2 style={{ fontSize: 72, margin: 0, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.title}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 26, width: "100%", alignItems: "center" }}>
        {items.map((it, i) => {
          const start = 0.08 + i * 0.16;
          const op = interpolate(t, [start, start + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const x = interpolate(t, [start, start + 0.12], [-120, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const color = [C.yellow, C.cyan, C.red, C.white][i % 4];
          return (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 24, opacity: op, transform: `translateX(${x}px)`,
              background: "rgba(10,14,45,0.8)", padding: "18px 30px", borderRadius: 18, borderLeft: `12px solid ${color}`,
            }}>
              <div style={{ fontSize: 56, color, width: 60 }}>{i + 1}</div>
              <div style={{ fontSize: 44, textAlign: "left", textShadow: "0 6px 18px rgba(0,0,0,0.8)" }}>{it}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CompareScene: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const left = interpolate(t, [0.05, 0.3], [-100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const right = interpolate(t, [0.25, 0.5], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const vs = interpolate(t, [0.45, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  const lines = scene.lines || [];
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", textAlign: "center", gap: 26 }}>
      <h2 style={{ fontSize: 72, margin: 0, textShadow: "0 6px 18px rgba(0,0,0,0.7)" }}>{scene.title}</h2>
      <div style={{ transform: `translateX(${left}%)`, width: "100%" }}>
        <div style={{ background: "rgba(255,77,90,0.92)", padding: "28px 24px", borderRadius: 20, fontSize: 54, textShadow: "0 5px 14px rgba(0,0,0,0.6)" }}>{lines[0]}</div>
      </div>
      <div style={{ fontSize: 64, color: C.white, transform: `scale(${vs})`, textShadow: "0 6px 18px rgba(0,0,0,0.9)" }}>VS</div>
      <div style={{ transform: `translateX(${right}%)`, width: "100%" }}>
        <div style={{ background: "rgba(255,210,63,0.95)", color: C.bg, padding: "28px 24px", borderRadius: 20, fontSize: 54, textShadow: "0 5px 14px rgba(0,0,0,0.35)" }}>{lines[1]}</div>
      </div>
      {lines[2] && <div style={{ fontSize: 38, opacity: 0.9 }}>{lines[2]}</div>}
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
