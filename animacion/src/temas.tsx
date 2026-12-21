import React from "react";
import { ALTS, FONDOS, TEMAS_NUEVOS, ALT2S } from "./temas_extra";

// ---------- temas visuales ----------
// Cada tema del video tiene su propio dibujo animado (heroe), sus colores de fondo
// y su forma de reaccionar (glow, zonas que se prenden, movimiento propio).
// Todos comparten la misma calidad y el mismo estilo que el cerebro original.

export type HeroProps = {
  x: number; y: number; size?: number; fill?: string; stroke?: string;
  dim?: number; glow?: number; glowColor?: string; lit?: number[];
  nodeColors?: string[]; scale?: number; rotate?: number; opacity?: number; t?: number;
};

export type FondoProps = { t: number; a1: string; a2: string };

export type Tema = {
  id: string;
  Hero: React.FC<HeroProps>;
  Alt: React.FC<HeroProps>; // segunda animacion distinta del mismo tema
  Alt2?: React.FC<HeroProps>; // tercera animacion opcional para mas variedad
  Fondo?: React.FC<FondoProps>; // dibujitos animados de fondo propios del tema
  acento1: string;
  acento2: string;
  silueta: boolean; // la escena de datos muestra el cuerpo humano (solo temas de cerebro)
};

const Y = "#ffd23f";
const RED = "#ff4d5a";
const CY = "#4dd8ff";
const GR = "#7dff9b";
const WH = "#ffffff";

type Spot = [number, number];

const HeroBox: React.FC<{
  x: number; y: number; size: number; hRatio?: number; opacity?: number; scale?: number; rotate?: number;
  glow?: number; glowColor?: string; dim?: number; children: React.ReactNode;
}> = ({ x, y, size, hRatio = 200 / 220, opacity = 1, scale = 1, rotate = 0, glow = 0, glowColor = CY, dim = 0, children }) => {
  const h = size * hRatio;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - h / 2, width: size, height: h, opacity, transform: `scale(${scale}) rotate(${rotate}deg)`, transformOrigin: "50% 50%" }}>
      {glow > 0 && <div style={{ position: "absolute", left: "50%", top: "50%", width: size * 2, height: size * 2, marginLeft: -size, marginTop: -size, borderRadius: "50%", background: `radial-gradient(circle, ${glowColor} 0%, transparent 62%)`, opacity: Math.min(0.8, glow * 0.5) }} />}
      <svg viewBox="0 0 220 200" width={size} height={h} style={{ position: "relative", overflow: "visible", filter: `grayscale(${dim * 0.85}) brightness(${1 - dim * 0.42})` }}>
        {children}
      </svg>
    </div>
  );
};

const Spots: React.FC<{ pts: Spot[]; lit?: number[]; colors?: string[]; r?: number }> = ({ pts, lit, colors, r = 14 }) => {
  if (!lit) return null;
  return (
    <>
      {pts.map(([nx, ny], i) => {
        const l = Math.max(0, lit[i] ?? 0);
        const col = colors?.[i] || CY;
        return (
          <g key={i}>
            <circle cx={nx} cy={ny} r={r} fill="rgba(15,20,70,0.45)" />
            <circle cx={nx} cy={ny} r={r} fill={col} opacity={Math.min(1, l)} />
            {l > 0.05 && <circle cx={nx} cy={ny} r={r + 12 * Math.min(1.4, l)} fill="none" stroke={col} strokeWidth={5} opacity={Math.max(0, 0.7 - Math.abs(l - 1) * 0.9)} />}
          </g>
        );
      })}
    </>
  );
};

// ---------- 1. Cerebro ----------
const SP_CEREBRO: Spot[] = [[72, 82], [148, 82], [72, 130], [148, 130]];
const HeroCerebro: React.FC<HeroProps> = ({ x, y, size = 460, fill = Y, stroke = "#e59b00", dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${1.5 * Math.sin(t * 3)} 110 150)`}>
      <path d="M108 30 C92 12 58 12 44 34 C22 32 8 56 18 78 C2 96 10 126 32 134 C34 162 64 178 88 166 C98 176 108 172 108 158 Z" fill={fill} stroke={stroke} strokeWidth="8" strokeLinejoin="round" />
      <path d="M112 30 C128 12 162 12 176 34 C198 32 212 56 202 78 C218 96 210 126 188 134 C186 162 156 178 132 166 C122 176 112 172 112 158 Z" fill={fill} stroke={stroke} strokeWidth="8" strokeLinejoin="round" />
      <path d="M74 62 q20 -18 36 2 M60 104 q22 -16 40 4 M80 142 q16 -14 28 2" stroke={stroke} strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M146 62 q-20 -18 -36 2 M160 104 q-22 -16 -40 4 M140 142 q-16 -14 -28 2" stroke={stroke} strokeWidth="8" fill="none" strokeLinecap="round" />
      <Spots pts={SP_CEREBRO} lit={lit} colors={nodeColors} r={19} />
      <path d="M110 34 L110 160" stroke={stroke} strokeWidth="8" strokeLinecap="round" opacity="0.85" />
    </g>
  </HeroBox>
);

// ---------- 2. Murcielago ----------
const SP_MURCIELAGO: Spot[] = [[84, 52], [136, 52], [40, 96], [180, 96]];
const HeroMurcielago: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => {
  const flap = Math.sin(t * 9);
  return (
    <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
      <g transform={`translate(0 ${3 * Math.sin(t * 3.5)})`}>
        <g transform={`rotate(${-8 + 16 * flap} 100 104)`}>
          <path d="M98 98 C76 66 40 52 8 70 C26 80 34 94 24 112 C46 104 58 112 52 134 C72 120 88 122 100 128 Z" fill="#9b7bff" stroke="#5a3ce0" strokeWidth="8" strokeLinejoin="round" />
          <path d="M88 90 L44 77 M84 106 L32 104 M86 121 L54 123" stroke="#5a3ce0" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
        <g transform={`rotate(${8 - 16 * flap} 120 104)`}>
          <path d="M122 98 C144 66 180 52 212 70 C194 80 186 94 196 112 C174 104 162 112 168 134 C148 120 132 122 120 128 Z" fill="#9b7bff" stroke="#5a3ce0" strokeWidth="8" strokeLinejoin="round" />
          <path d="M132 90 L176 77 M136 106 L188 104 M134 121 L166 123" stroke="#5a3ce0" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
        <path d="M82 74 L72 28 L104 56 Z" fill="#b9a4ff" stroke="#5a3ce0" strokeWidth="8" strokeLinejoin="round" />
        <path d="M138 74 L148 28 L116 56 Z" fill="#b9a4ff" stroke="#5a3ce0" strokeWidth="8" strokeLinejoin="round" />
        <ellipse cx="110" cy="112" rx="34" ry="46" fill="#b9a4ff" stroke="#5a3ce0" strokeWidth="8" />
        <circle cx="96" cy="100" r="6" fill={Y} />
        <circle cx="124" cy="100" r="6" fill={Y} />
        <path d="M100 126 L102 140 L106 126 M114 126 L118 140 L120 126" fill={WH} stroke="#5a3ce0" strokeWidth="3" strokeLinejoin="round" />
        <Spots pts={SP_MURCIELAGO} lit={lit} colors={nodeColors} r={11} />
      </g>
    </HeroBox>
  );
};

// ---------- 3. Peces / oceano ----------
const SP_PEZ: Spot[] = [[150, 86], [104, 92], [76, 112], [136, 122]];
const HeroPez: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${6 * Math.sin(t * 3)})`}>
      {[0, 1, 2].map((i) => {
        const ph = (t * 0.42 + i * 0.36) % 1;
        return <circle key={i} cx={176 + i * 9 + 5 * Math.sin(t * 4 + i)} cy={78 - ph * 66} r={6 + i * 2} fill="none" stroke={CY} strokeWidth="4" opacity={(1 - ph) * 0.9} />;
      })}
      <g transform={`rotate(${12 * Math.sin(t * 8)} 52 102)`}>
        <path d="M54 102 L6 64 C22 88 22 118 6 140 Z" fill="#ffc46b" stroke="#c46a0f" strokeWidth="8" strokeLinejoin="round" />
      </g>
      <path d="M94 64 L122 34 L136 68 Z" fill="#ffc46b" stroke="#c46a0f" strokeWidth="8" strokeLinejoin="round" />
      <ellipse cx="108" cy="102" rx="68" ry="44" fill="#ffa53d" stroke="#c46a0f" strokeWidth="8" />
      <path d="M74 92 q18 -14 34 -2 M72 114 q20 14 40 2" stroke="#c46a0f" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="150" cy="88" r="13" fill={WH} stroke="#c46a0f" strokeWidth="5" />
      <circle cx="153" cy="89" r="6" fill="#0b0f2e" />
      <Spots pts={SP_PEZ} lit={lit} colors={nodeColors} r={11} />
    </g>
  </HeroBox>
);

// ---------- 4. Gato ----------
const SP_GATO: Spot[] = [[90, 98], [130, 98], [110, 148], [110, 50]];
const HeroGato: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => {
  const blink = (t % 3.1) < 0.13 ? 0.12 : 1;
  const tilt = 3 * Math.sin(t * 2.2);
  return (
    <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
      <g transform={`rotate(${tilt} 110 160)`}>
        <g transform={`rotate(${10 * Math.sin(t * 3.2)} 150 150)`}>
          <path d="M150 150 C190 150 200 122 186 104 C178 94 164 98 166 112 C170 128 160 134 148 134 Z" fill="#ffc93c" stroke="#c98400" strokeWidth="8" strokeLinejoin="round" />
        </g>
        <path d="M60 74 L50 20 L98 50 Z" fill="#ffc93c" stroke="#c98400" strokeWidth="8" strokeLinejoin="round" />
        <path d="M160 74 L170 20 L122 50 Z" fill="#ffc93c" stroke="#c98400" strokeWidth="8" strokeLinejoin="round" />
        <path d="M66 60 L62 34 L84 50 Z" fill="#ff8fb8" />
        <path d="M154 60 L158 34 L136 50 Z" fill="#ff8fb8" />
        <circle cx="110" cy="106" r="58" fill="#ffc93c" stroke="#c98400" strokeWidth="8" />
        <path d="M88 60 q22 10 44 0 M76 74 q34 14 68 0" stroke="#c98400" strokeWidth="6" fill="none" strokeLinecap="round" />
        <ellipse cx="89" cy="98" rx="13" ry={15 * blink} fill={GR} stroke="#0b0f2e" strokeWidth="5" />
        <ellipse cx="131" cy="98" rx="13" ry={15 * blink} fill={GR} stroke="#0b0f2e" strokeWidth="5" />
        <ellipse cx="89" cy="98" rx="4" ry={11 * blink} fill="#0b0f2e" />
        <ellipse cx="131" cy="98" rx="4" ry={11 * blink} fill="#0b0f2e" />
        <path d="M103 116 L117 116 L110 125 Z" fill="#ff8fb8" stroke="#a82354" strokeWidth="3" strokeLinejoin="round" />
        <path d="M110 125 Q102 136 93 130 M110 125 Q118 136 127 130" stroke="#7a4d1f" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M70 118 L30 110 M70 128 L32 130 M150 118 L190 110 M150 128 L188 130" stroke="#7a4d1f" strokeWidth="4" strokeLinecap="round" />
        <Spots pts={SP_GATO} lit={lit} colors={nodeColors} r={11} />
      </g>
    </HeroBox>
  );
};

// ---------- 5. Perro ----------
const SP_PERRO: Spot[] = [[90, 92], [130, 92], [110, 122], [110, 150]];
const HeroPerro: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 5)})`}>
      <ellipse cx="50" cy="96" rx="22" ry="48" fill="#a2703c" stroke="#6b431c" strokeWidth="8" transform={`rotate(${18 + 5 * Math.sin(t * 5)} 50 96)`} />
      <ellipse cx="170" cy="96" rx="22" ry="48" fill="#a2703c" stroke="#6b431c" strokeWidth="8" transform={`rotate(${-18 - 5 * Math.sin(t * 5)} 170 96)`} />
      <circle cx="110" cy="102" r="58" fill="#d39a5c" stroke="#6b431c" strokeWidth="8" />
      <path d="M88 56 q22 12 44 0" stroke="#6b431c" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="89" cy="90" r="10" fill="#2a1a0c" />
      <circle cx="131" cy="90" r="10" fill="#2a1a0c" />
      <circle cx="93" cy="86" r="3" fill={WH} />
      <circle cx="135" cy="86" r="3" fill={WH} />
      <ellipse cx="110" cy="130" rx="34" ry="25" fill="#f3ddc2" stroke="#6b431c" strokeWidth="6" />
      <ellipse cx="110" cy="119" rx="12" ry="9" fill="#2a1a0c" />
      <path d="M110 128 L110 136 M96 136 Q110 148 124 136" stroke="#6b431c" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="110" cy="150" rx="10" ry={11 + 3 * Math.abs(Math.sin(t * 5))} fill="#ff8fb8" stroke="#a82354" strokeWidth="4" />
      <Spots pts={SP_PERRO} lit={lit} colors={nodeColors} r={11} />
    </g>
  </HeroBox>
);

// ---------- 6. Huella de animal ----------
const SP_HUELLA: Spot[] = [[68, 62], [98, 42], [122, 42], [152, 62]];
const HeroHuella: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${-8 + 4 * Math.sin(t * 2.6)} 110 120)`}>
      <ellipse cx="110" cy="138" rx="52" ry="42" fill="#ffb03d" stroke="#c46a0f" strokeWidth="8" transform={`scale(${1 + 0.03 * Math.sin(t * 4)} 1)`} />
      <ellipse cx="68" cy="62" rx="18" ry="24" fill="#ffcf5c" stroke="#c46a0f" strokeWidth="8" transform="rotate(-24 68 62)" />
      <ellipse cx="98" cy="40" rx="18" ry="24" fill="#ffcf5c" stroke="#c46a0f" strokeWidth="8" transform="rotate(-8 98 40)" />
      <ellipse cx="122" cy="40" rx="18" ry="24" fill="#ffcf5c" stroke="#c46a0f" strokeWidth="8" transform="rotate(8 122 40)" />
      <ellipse cx="152" cy="62" rx="18" ry="24" fill="#ffcf5c" stroke="#c46a0f" strokeWidth="8" transform="rotate(24 152 62)" />
      <path d="M86 138 q24 -18 48 0" stroke="#c46a0f" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.6" />
      <Spots pts={SP_HUELLA} lit={lit} colors={nodeColors} r={11} />
    </g>
  </HeroBox>
);

// ---------- 7. Arana ----------
const SP_ARANA: Spot[] = [[110, 84], [110, 124], [56, 118], [164, 118]];
const HeroArana: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${2 * Math.sin(t * 10)} 110 120)`}>
      {[[84, 108, 50, 80, 36, 96], [80, 118, 42, 108, 22, 124], [82, 130, 48, 138, 34, 158], [88, 140, 62, 158, 56, 180]].map((a, i) => (
        <React.Fragment key={i}>
          <path d={`M${a[0]} ${a[1]} L${a[2]} ${a[3]} L${a[4]} ${a[5]}`} stroke="#b9a4ff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`rotate(${4 * Math.sin(t * 10 + i)} 84 120)`} />
          <path d={`M${220 - a[0]} ${a[1]} L${220 - a[2]} ${a[3]} L${220 - a[4]} ${a[5]}`} stroke="#b9a4ff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`rotate(${-4 * Math.sin(t * 10 + i)} 136 120)`} />
        </React.Fragment>
      ))}
      <ellipse cx="110" cy="126" rx="36" ry="34" fill="#7a5cff" stroke="#3d2fc4" strokeWidth="8" />
      <circle cx="110" cy="84" r="24" fill="#9b7bff" stroke="#3d2fc4" strokeWidth="8" />
      <circle cx="101" cy="80" r="5" fill={CY} />
      <circle cx="119" cy="80" r="5" fill={CY} />
      <circle cx="110" cy="92" r="4" fill={CY} />
      <path d="M98 128 q12 -8 24 0" stroke="#3d2fc4" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Spots pts={SP_ARANA} lit={lit} colors={nodeColors} r={12} />
    </g>
  </HeroBox>
);

// ---------- 8. Serpiente ----------
const HeroSerpiente: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => {
  const pos = Array.from({ length: 23 }, (_, i) => {
    const px = 26 + i * 7.4;
    const py = 100 + 36 * Math.sin(px / 28 + t * 5);
    return [px, py] as Spot;
  });
  const line = pos.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const [hx, hy] = pos[pos.length - 1];
  const sp = [2, 6, 10, 14].map((i) => pos[i]);
  return (
    <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
      <polyline points={line} fill="none" stroke="#2f9e4f" strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={line} fill="none" stroke={GR} strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hx} cy={hy} r="26" fill={GR} stroke="#2f9e4f" strokeWidth="8" />
      <circle cx={hx + 6} cy={hy - 8} r="6" fill="#0b0f2e" />
      <circle cx={hx + 8} cy={hy - 10} r="2" fill={WH} />
      <path d={`M${hx + 22} ${hy + 4} l18 -6 M${hx + 22} ${hy + 10} l18 8`} stroke={RED} strokeWidth="6" strokeLinecap="round" opacity={Math.abs(Math.sin(t * 6)) > 0.6 ? 1 : 0.25} />
      <Spots pts={sp} lit={lit} colors={nodeColors} r={12} />
    </HeroBox>
  );
};

// ---------- 9. Buho ----------
const SP_BUHO: Spot[] = [[86, 90], [134, 90], [110, 112], [110, 152]];
const HeroBuho: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => {
  const tilt = 5 * Math.sin(t * 2.4);
  return (
    <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
      <ellipse cx="110" cy="118" rx="56" ry="66" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="8" />
      <path d="M70 152 C80 190 140 190 150 152 C140 168 80 168 70 152 Z" fill="#8f5c2c" stroke="#7a4d1f" strokeWidth="6" />
      <ellipse cx="110" cy="140" rx="32" ry="38" fill="#f3ddc2" stroke="#7a4d1f" strokeWidth="6" />
      <path d="M76 58 L70 26 L98 46 Z" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="8" strokeLinejoin="round" />
      <path d="M144 58 L150 26 L122 46 Z" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="8" strokeLinejoin="round" />
      <g transform={`rotate(${tilt} 110 100)`}>
        <circle cx="110" cy="98" r="52" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="8" />
        <circle cx="88" cy="90" r="23" fill={WH} stroke="#7a4d1f" strokeWidth="6" />
        <circle cx="132" cy="90" r="23" fill={WH} stroke="#7a4d1f" strokeWidth="6" />
        <circle cx={88 + 4 * Math.sin(t * 1.8)} cy="90" r="11" fill={Y} stroke="#0b0f2e" strokeWidth="4" />
        <circle cx={132 + 4 * Math.sin(t * 1.8)} cy="90" r="11" fill={Y} stroke="#0b0f2e" strokeWidth="4" />
        <circle cx={88 + 4 * Math.sin(t * 1.8)} cy="90" r="4" fill="#0b0f2e" />
        <circle cx={132 + 4 * Math.sin(t * 1.8)} cy="90" r="4" fill="#0b0f2e" />
        <path d="M110 100 L100 116 L120 116 Z" fill="#ff9f43" stroke="#7a4d1f" strokeWidth="5" strokeLinejoin="round" />
      </g>
      <Spots pts={SP_BUHO} lit={lit} colors={nodeColors} r={12} />
    </HeroBox>
  );
};

// ---------- 10. Espacio (planeta con anillo) ----------
const SP_ESPACIO: Spot[] = [[110, 100], [76, 72], [146, 124], [142, 70]];
const HeroEspacio: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <defs>
      <clipPath id="clPlaneta"><circle cx="110" cy="100" r="58" /></clipPath>
    </defs>
    {[0, 1, 2, 3].map((i) => {
      const sx = [26, 192, 34, 186][i], sy = [40, 30, 168, 160][i];
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.6 + i * 1.4));
      return <path key={i} d={`M${sx} ${sy - 11} L${sx + 3.4} ${sy - 3.4} L${sx + 11} ${sy} L${sx + 3.4} ${sy + 3.4} L${sx} ${sy + 11} L${sx - 3.4} ${sy + 3.4} L${sx - 11} ${sy} L${sx - 3.4} ${sy - 3.4} Z`} fill={i % 2 ? CY : Y} opacity={tw} />;
    })}
    <g transform="rotate(-18 110 104)">
      <ellipse cx="110" cy="104" rx="98" ry="30" fill="none" stroke="#2c9fd6" strokeWidth="14" opacity="0.9" />
    </g>
    <circle cx="110" cy="100" r="60" fill="#ffb03d" stroke="#c9770f" strokeWidth="8" />
    <g clipPath="url(#clPlaneta)">
      <g transform={`rotate(${t * 34} 110 100)`}>
        <rect x="20" y="58" width="180" height="14" fill="#ff8a3d" />
        <rect x="20" y="92" width="180" height="18" fill="#ff8a3d" />
        <rect x="20" y="128" width="180" height="12" fill="#f26a2e" />
      </g>
    </g>
    <g transform="rotate(-18 110 104)">
      <path d="M12 104 A98 30 0 0 0 208 104" fill="none" stroke={CY} strokeWidth="14" strokeLinecap="round" />
      <path d="M12 104 A98 30 0 0 0 208 104" fill="none" stroke={WH} strokeWidth="4" opacity="0.35" />
    </g>
    <Spots pts={SP_ESPACIO} lit={lit} colors={nodeColors} r={11} />
  </HeroBox>
);

// ---------- 11. Tierra (globo) ----------
const SP_TIERRA: Spot[] = [[110, 100], [80, 70], [140, 130], [112, 58]];
const HeroTierra: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <defs>
      <clipPath id="clTierra"><circle cx="110" cy="100" r="66" /></clipPath>
    </defs>
    <circle cx="110" cy="100" r="70" fill="#2f9fd6" stroke="#1b6f9c" strokeWidth="8" />
    <g clipPath="url(#clTierra)">
      <g transform={`translate(${16 * Math.sin(t * 1.3)} 0)`}>
        <path d="M34 66 C54 46 82 48 88 66 C92 82 72 94 82 108 C90 120 74 140 58 150 C46 132 36 112 30 92 Z" fill={GR} stroke="#2f9e4f" strokeWidth="5" />
        <path d="M118 44 C142 40 166 52 172 72 C164 90 146 88 138 102 C130 116 148 132 134 152 C116 140 106 118 108 96 C110 80 104 64 118 44 Z" fill={GR} stroke="#2f9e4f" strokeWidth="5" />
        <path d="M182 96 C206 92 224 104 216 124 C206 146 184 154 176 138 C170 124 180 112 182 96 Z" fill={GR} stroke="#2f9e4f" strokeWidth="5" />
        <ellipse cx="52" cy="180" rx="34" ry="22" fill={GR} stroke="#2f9e4f" strokeWidth="5" />
      </g>
      <ellipse cx={60 + 12 * Math.sin(t * 0.9)} cy="120" rx="26" ry="10" fill={WH} opacity="0.35" />
      <ellipse cx={160 - 10 * Math.sin(t * 0.8)} cy="70" rx="22" ry="8" fill={WH} opacity="0.3" />
    </g>
    <circle cx="110" cy="100" r="66" fill="none" stroke="#1b6f9c" strokeWidth="8" />
    <Spots pts={SP_TIERRA} lit={lit} colors={nodeColors} r={12} />
  </HeroBox>
);

// ---------- 12. Corazon / cuerpo ----------
const SP_CORAZON: Spot[] = [[70, 70], [150, 70], [110, 110], [110, 148]];
const HeroCorazon: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => {
  const beat = 1 + 0.06 * Math.sin(t * 7) + 0.03 * Math.sin(t * 14);
  return (
    <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
      <g transform={`translate(110 104) scale(${beat}) translate(-110 -104)`}>
        <path d="M110 172 C 40 126 18 94 18 66 C 18 38 42 24 66 30 C 84 34 100 46 110 62 C 120 46 136 34 154 30 C 178 24 202 38 202 66 C 202 94 180 126 110 172 Z" fill={RED} stroke="#a8232f" strokeWidth="8" strokeLinejoin="round" />
        <path d="M46 62 C 50 48 62 42 72 46" stroke={WH} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.45" />
        <Spots pts={SP_CORAZON} lit={lit} colors={nodeColors} r={12} />
      </g>
    </HeroBox>
  );
};

// ---------- 13. Comida (manzana) ----------
const SP_COMIDA: Spot[] = [[78, 86], [142, 86], [110, 132], [110, 56]];
const HeroComida: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${4 * Math.sin(t * 2.4)} 110 150)`}>
      <path d="M110 60 C 96 44 72 38 52 50 C 28 64 26 106 46 138 C 62 164 86 176 100 170 C 104 168 116 168 120 170 C 134 176 158 164 174 138 C 194 106 192 64 168 50 C 148 38 124 44 110 60 Z" fill={RED} stroke="#a8232f" strokeWidth="8" strokeLinejoin="round" />
      <path d="M110 58 C 112 40 118 28 128 18" stroke="#7a4d1f" strokeWidth="9" fill="none" strokeLinecap="round" />
      <g transform={`rotate(${8 * Math.sin(t * 2.4)} 128 30)`}>
        <path d="M122 34 C 140 12 168 14 180 30 C 160 46 136 46 122 34 Z" fill={GR} stroke="#2f9e4f" strokeWidth="6" strokeLinejoin="round" />
      </g>
      <ellipse cx="62" cy="92" rx="13" ry="24" fill={WH} opacity="0.3" transform="rotate(-22 62 92)" />
      <Spots pts={SP_COMIDA} lit={lit} colors={nodeColors} r={12} />
    </g>
  </HeroBox>
);

// ---------- 14. Tecnologia (celular) ----------
const SP_TEC: Spot[] = [[110, 100], [92, 124], [128, 124], [110, 46]];
const HeroTec: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${5 * Math.sin(t * 2.8)})`}>
      <rect x="62" y="16" width="96" height="168" rx="20" fill="#e8ecff" stroke="#7f8bd6" strokeWidth="8" />
      <rect x="72" y="34" width="76" height="130" rx="8" fill="#151b54" stroke="#34409a" strokeWidth="4" />
      {[0, 1, 2].map((i) => {
        const r = 16 + i * 16;
        const op = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 4 - i * 0.9));
        return <path key={i} d={`M${110 - r} 128 A ${r} ${r} 0 0 1 ${110 + r} 128`} fill="none" stroke={i === 2 ? Y : CY} strokeWidth="7" strokeLinecap="round" opacity={op} />;
      })}
      <circle cx="110" cy="140" r="7" fill={Y} />
      <rect x="96" y="171" width="28" height="5" rx="2.5" fill="#7f8bd6" />
      <Spots pts={SP_TEC} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

// ---------- 15. Planta / naturaleza ----------
const SP_PLANTA: Spot[] = [[84, 76], [136, 76], [110, 50], [110, 108]];
const HeroPlanta: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <path d="M95 180 L98 112 Q110 104 122 112 L125 180 Z" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="7" strokeLinejoin="round" />
    <g transform={`rotate(${2.4 * Math.sin(t * 2.2)} 110 170)`}>
      <circle cx="66" cy="102" r="36" fill={GR} stroke="#2f9e4f" strokeWidth="8" />
      <circle cx="154" cy="102" r="36" fill={GR} stroke="#2f9e4f" strokeWidth="8" />
      <circle cx="110" cy="72" r="50" fill={GR} stroke="#2f9e4f" strokeWidth="8" />
      <path d="M86 58 q14 -16 34 -10 M56 96 q-4 10 4 18 M168 94 q6 10 -2 18" stroke="#2f9e4f" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.7" />
      <Spots pts={SP_PLANTA} lit={lit} colors={nodeColors} r={12} />
    </g>
  </HeroBox>
);

// ---------- 16. Atomo / ciencia ----------
const SP_ATOMO: Spot[] = [[110, 100], [110, 34], [174, 136], [46, 136]];
const HeroAtomo: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    {[[0, CY, 70], [60, Y, -55], [120, GR, 85]].map(([base, col, sp], i) => (
      <g key={i} transform={`rotate(${Number(base) + t * Number(sp)} 110 100)`}>
        <ellipse cx="110" cy="100" rx="90" ry="34" fill="none" stroke={String(col)} strokeWidth="6" opacity="0.85" />
        <circle cx="200" cy="100" r="11" fill={String(col)} stroke="#0b0f2e" strokeWidth="4" />
      </g>
    ))}
    <circle cx="110" cy="100" r="26" fill={Y} stroke="#e59b00" strokeWidth="7" />
    <circle cx="100" cy="92" r="10" fill={RED} stroke="#a8232f" strokeWidth="4" />
    <circle cx="122" cy="108" r="9" fill={CY} stroke="#1f8fc7" strokeWidth="4" />
    <Spots pts={SP_ATOMO} lit={lit} colors={nodeColors} r={11} />
  </HeroBox>
);

// ---------- 17. Deporte (pelota) ----------
const SP_DEPORTE: Spot[] = [[84, 90], [136, 90], [110, 138], [110, 66]];
const HeroDeporte: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${-Math.abs(Math.sin(t * 3)) * 20})`}>
      <g transform={`rotate(${t * 70} 110 104)`}>
        <circle cx="110" cy="104" r="62" fill="#f5f7ff" stroke="#1b2350" strokeWidth="8" />
        <path d="M110 80 L133 97 L124 124 L96 124 L87 97 Z" fill="#1b2350" />
        <circle cx="110" cy="42" r="13" fill="#1b2350" />
        <circle cx="55" cy="132" r="13" fill="#1b2350" />
        <circle cx="165" cy="132" r="13" fill="#1b2350" />
        <path d="M110 42 L110 80 M55 132 L96 124 M165 132 L124 124" stroke="#1b2350" strokeWidth="6" />
      </g>
      <Spots pts={SP_DEPORTE} lit={lit} colors={nodeColors} r={11} />
    </g>
  </HeroBox>
);

// ---------- 18. Musica (auriculares) ----------
const SP_MUSICA: Spot[] = [[40, 140], [180, 140], [110, 40], [110, 100]];
const HeroMusica: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${4 * Math.sin(t * 6)})`}>
      <path d="M38 116 A72 72 0 0 1 182 116" fill="none" stroke={Y} strokeWidth="18" strokeLinecap="round" />
      <rect x="16" y="102" width="44" height="74" rx="17" fill={CY} stroke="#1f8fc7" strokeWidth="7" />
      <rect x="160" y="102" width="44" height="74" rx="17" fill={CY} stroke="#1f8fc7" strokeWidth="7" />
      {[0, 1].map((i) => {
        const op = 0.3 + 0.7 * Math.abs(Math.sin(t * 4 + i * 1.1));
        return <path key={i} d={`M${92 - i * 14} 128 q${-8 + i * 8} 14 0 28`} fill="none" stroke={GR} strokeWidth="6" strokeLinecap="round" opacity={op} transform={`translate(${i === 0 ? 0 : 72} 0)`} />;
      })}
      <Spots pts={SP_MUSICA} lit={lit} colors={nodeColors} r={12} />
    </g>
  </HeroBox>
);

// ---------- 19. Dinero (moneda) ----------
const SP_DINERO: Spot[] = [[110, 36], [110, 164], [46, 100], [174, 100]];
const HeroDinero: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => {
  const flip = 0.68 + 0.32 * Math.abs(Math.cos(t * 2));
  return (
    <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
      <g transform={`translate(0 ${5 * Math.sin(t * 3)})`}>
        <g transform={`translate(110 100) scale(${flip} 1) translate(-110 -100)`}>
          <circle cx="110" cy="100" r="64" fill={Y} stroke="#c9850a" strokeWidth="8" />
          <circle cx="110" cy="100" r="48" fill="none" stroke="#e5a100" strokeWidth="8" />
          <text x="110" y="134" textAnchor="middle" fontSize="88" fontWeight="900" fill="#a3680a" fontFamily="'Arial Black', Impact, sans-serif">$</text>
        </g>
        <Spots pts={SP_DINERO} lit={lit} colors={nodeColors} r={11} />
      </g>
    </HeroBox>
  );
};

// ---------- 20. Corona / historia ----------
const SP_CORONA: Spot[] = [[30, 68], [190, 68], [110, 48], [110, 164]];
const HeroCorona: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${2 * Math.sin(t * 2.2)} 110 150)`}>
      <path d="M40 150 L28 66 L72 104 L110 42 L148 104 L192 66 L180 150 Z" fill={Y} stroke="#c9850a" strokeWidth="8" strokeLinejoin="round" />
      <rect x="38" y="140" width="144" height="28" rx="9" fill="#ffb03d" stroke="#c9850a" strokeWidth="7" />
      <circle cx="72" cy="84" r="8" fill={RED} stroke="#a8232f" strokeWidth="3" />
      <circle cx="110" cy="66" r="8" fill={CY} stroke="#1f8fc7" strokeWidth="3" />
      <circle cx="148" cy="84" r="8" fill={GR} stroke="#2f9e4f" strokeWidth="3" />
      <circle cx="110" cy="154" r="9" fill={RED} stroke="#a8232f" strokeWidth="4" />
      <path d="M62 28 L64 36 L72 38 L64 40 L62 48 L60 40 L52 38 L60 36 Z" fill={WH} opacity={0.45 + 0.55 * Math.abs(Math.sin(t * 3))} />
      <path d="M168 12 L170 18 L176 20 L170 22 L168 28 L166 22 L160 20 L166 18 Z" fill={WH} opacity={0.45 + 0.55 * Math.abs(Math.sin(t * 3 + 1.3))} />
      <Spots pts={SP_CORONA} lit={lit} colors={nodeColors} r={11} />
    </g>
  </HeroBox>
);

// ---------- 21. Fantasma / mitos ----------
const SP_FANTASMA: Spot[] = [[90, 96], [130, 96], [110, 126], [110, 54]];
const HeroFantasma: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => {
  const bob = 7 * Math.sin(t * 2.6);
  const wave = 4 * Math.sin(t * 5);
  return (
    <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
      <g transform={`translate(0 ${bob})`}>
        <path d={`M50 ${170 + wave} L50 100 C 50 56 76 28 110 28 C 144 28 170 56 170 100 L170 ${170 - wave} C 160 ${156 + wave} 150 ${156 - wave} 144 ${166 + wave} C 136 ${156 - wave} 124 ${156 + wave} 110 ${168 - wave} C 96 ${156 + wave} 84 ${156 - wave} 76 ${166 - wave} C 70 ${156 + wave} 60 ${156 - wave} 50 ${170 + wave} Z`} fill="#f2f5ff" stroke="#8e9cff" strokeWidth="8" strokeLinejoin="round" />
        <ellipse cx="90" cy="98" rx="11" ry="15" fill="#0b0f2e" />
        <ellipse cx="130" cy="98" rx="11" ry="15" fill="#0b0f2e" />
        <circle cx={92} cy={96} r="4" fill={CY} />
        <circle cx={132} cy={96} r="4" fill={CY} />
        <ellipse cx="110" cy="128" rx="12" ry={10 + 6 * Math.abs(Math.sin(t * 3))} fill="#0b0f2e" />
        <Spots pts={SP_FANTASMA} lit={lit} colors={nodeColors} r={12} />
      </g>
    </HeroBox>
  );
};

// ---------- 22. Lupa (comodin para cualquier tema) ----------
const SP_LUPA: Spot[] = [[96, 56], [54, 92], [138, 92], [96, 128]];
const HeroLupa: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${4 * Math.sin(t * 2.6)})`}>
      <line x1="148" y1="140" x2="196" y2="186" stroke="#7a4d1f" strokeWidth="30" strokeLinecap="round" />
      <line x1="148" y1="140" x2="196" y2="186" stroke="#c98a4b" strokeWidth="18" strokeLinecap="round" />
      <circle cx="96" cy="92" r="62" fill="rgba(77,216,255,0.22)" stroke={CY} strokeWidth="13" />
      <text x="96" y="124" textAnchor="middle" fontSize="92" fontWeight="900" fill={Y} stroke="#0b0f2e" strokeWidth="6" paintOrder="stroke" fontFamily="'Arial Black', Impact, sans-serif">?</text>
      <g transform={`rotate(${t * 55} 96 92)`}>
        <path d="M96 42 A50 50 0 0 1 138 66" fill="none" stroke={WH} strokeWidth="8" strokeLinecap="round" opacity="0.65" />
      </g>
      <Spots pts={SP_LUPA} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

// ---------- registro de temas ----------
export const TEMAS: Record<string, Tema> = {
  cerebro: { id: "cerebro", Hero: HeroCerebro, Alt: ALTS.cerebro, Fondo: FONDOS.cerebro, acento1: "#4dd8ff", acento2: "#ffd23f", silueta: true },
  murcielago: { id: "murcielago", Hero: HeroMurcielago, Alt: ALTS.murcielago, Fondo: FONDOS.murcielago, acento1: "#9b7bff", acento2: "#ffd23f", silueta: false },
  pez: { id: "pez", Hero: HeroPez, Alt: ALTS.pez, Fondo: FONDOS.pez, acento1: "#4dd8ff", acento2: "#ffa53d", silueta: false },
  gato: { id: "gato", Hero: HeroGato, Alt: ALTS.gato, Fondo: FONDOS.gato, acento1: "#7dff9b", acento2: "#ffd23f", silueta: false },
  perro: { id: "perro", Hero: HeroPerro, Alt: ALTS.perro, Fondo: FONDOS.perro, acento1: "#ffd23f", acento2: "#c98a4b", silueta: false },
  huella: { id: "huella", Hero: HeroHuella, Alt: ALTS.huella, Fondo: FONDOS.huella, acento1: "#ffd23f", acento2: "#ffa53d", silueta: false },
  arana: { id: "arana", Hero: HeroArana, Alt: ALTS.arana, Fondo: FONDOS.arana, acento1: "#9b7bff", acento2: "#4dd8ff", silueta: false },
  serpiente: { id: "serpiente", Hero: HeroSerpiente, Alt: ALTS.serpiente, Fondo: FONDOS.serpiente, acento1: "#7dff9b", acento2: "#ffd23f", silueta: false },
  buho: { id: "buho", Hero: HeroBuho, Alt: ALTS.buho, Fondo: FONDOS.buho, acento1: "#ffd23f", acento2: "#c98a4b", silueta: false },
  espacio: { id: "espacio", Hero: HeroEspacio, Alt: ALTS.espacio, Fondo: FONDOS.espacio, acento1: "#9b7bff", acento2: "#4dd8ff", silueta: false },
  tierra: { id: "tierra", Hero: HeroTierra, Alt: ALTS.tierra, Fondo: FONDOS.tierra, acento1: "#4dd8ff", acento2: "#7dff9b", silueta: false },
  corazon: { id: "corazon", Hero: HeroCorazon, Alt: ALTS.corazon, Fondo: FONDOS.corazon, acento1: "#ff4d5a", acento2: "#ff8fb8", silueta: false },
  comida: { id: "comida", Hero: HeroComida, Alt: ALTS.comida, Fondo: FONDOS.comida, acento1: "#ff4d5a", acento2: "#7dff9b", silueta: false },
  tecnologia: { id: "tecnologia", Hero: HeroTec, Alt: ALTS.tecnologia, Fondo: FONDOS.tecnologia, acento1: "#4dd8ff", acento2: "#8e9cff", silueta: false },
  planta: { id: "planta", Hero: HeroPlanta, Alt: ALTS.planta, Fondo: FONDOS.planta, acento1: "#7dff9b", acento2: "#ffd23f", silueta: false },
  atomo: { id: "atomo", Hero: HeroAtomo, Alt: ALTS.atomo, Fondo: FONDOS.atomo, acento1: "#4dd8ff", acento2: "#ffd23f", silueta: false },
  deporte: { id: "deporte", Hero: HeroDeporte, Alt: ALTS.deporte, Fondo: FONDOS.deporte, acento1: "#7dff9b", acento2: "#4dd8ff", silueta: false },
  musica: { id: "musica", Hero: HeroMusica, Alt: ALTS.musica, Fondo: FONDOS.musica, acento1: "#4dd8ff", acento2: "#ffd23f", silueta: false },
  dinero: { id: "dinero", Hero: HeroDinero, Alt: ALTS.dinero, Fondo: FONDOS.dinero, acento1: "#ffd23f", acento2: "#a3680a", silueta: false },
  corona: { id: "corona", Hero: HeroCorona, Alt: ALTS.corona, Fondo: FONDOS.corona, acento1: "#ffd23f", acento2: "#ff4d5a", silueta: false },
  fantasma: { id: "fantasma", Hero: HeroFantasma, Alt: ALTS.fantasma, Fondo: FONDOS.fantasma, acento1: "#8e9cff", acento2: "#9b7bff", silueta: false },
  lupa: { id: "lupa", Hero: HeroLupa, Alt: ALTS.lupa, Fondo: FONDOS.lupa, acento1: "#4dd8ff", acento2: "#ffd23f", silueta: false },
  ...TEMAS_NUEVOS,
};

// Variantes adicionales opcionales por tema (Alt2).
for (const k of Object.keys(ALT2S)) {
  if (TEMAS[k]) TEMAS[k].Alt2 = ALT2S[k];
}

// Palabras clave (sin acentos) -> tema visual. El primero que coincide gana.
const REGLAS: [string, RegExp][] = [
  ["murcielago", /murcielag/],
  ["arana", /arana|aracnid|insecto|bicho|escorpion|garrapata/],
  ["serpiente", /serpiente|vibora|cobra|piton|lagart|dragon/],
  ["buho", /buho|lechuza/],
  ["pez", /\bpez\b|\bpeces\b|tiburon|ballena|delfin|pulpo|medusa|tortuga|sirena|marin|oceano|\bmar\b|\brio\b|pescado|anfibio|\brana\b/],
  ["gato", /\bgato\b|\bgata\b|\bgatos\b|felino|tigre|\bleon\b|pantera/],
  ["perro", /perro|lobo|zorro|cachorro/],
  ["elefante", /elefante|mamut/],
  ["toro", /toro|vaca|bisonte|buey|ganado/],
  ["camaleon", /camaleon/],
  ["pinguino", /pinguino/],
  ["raton", /raton|ratones|lemming|hamster|roedor/],
  ["oso", /\boso\b|\bosos\b/],
  ["mono", /gorila|\bmono\b|\bmonos\b|chimpance|orangutan/],
  ["ave", /avestruz|avestruc|pajaro|\bave\b|\baves\b|aguila|cuervo|loro|gallina|pollo/],
  ["huella", /caballo|oveja|cerdo|ciervo|jirafa|conejo|animal|mascota|abeja|hormiga|mosca|escarabajo|mariposa/],
  ["espacio", /espacio|\bluna\b|\bsol\b|estrella|galaxia|universo|planeta|agujeros? negros?|ovni|alien|marte|jupiter|saturno|cometa|asteroide|astronauta|eclipse|gravedad cero|via lactea|cosmos|nasa|orbit/],
  ["cerebro", /idioma|esperanto|espanol\b/],
  ["tierra", /\btierra\b|globo terraqueo|continente|polo norte|polo sur|ecuador|\bmapa\b|\bpais\b|mundo|geografia|bermudas|lago ness|terremoto|volcan|clima/],
  ["comida", /comida|pizza|sushi|tomate|zanahoria|huevo|yema|\bcafe\b|tequila|\bmsg\b|glutamato|\bpan\b|azucar|chocolate|comer|beber|desayuno|dieta|manzana|fruta|verdura|carne|pasta|\bvino\b|cerveza|refresco|hambre|sabor|\bsal\b|pimienta|\bajo\b|cebolla|\bpapa\b|arroz|queso|manteca|miel|helado|dulce/],
  ["corazon", /corazon|sangre|cuerpo|hueso|huesos|\bpelo\b|\bunas\b|\bvista\b|\bojo\b|\bojos\b|acne|sudor|calcio|colesterol|vitamina|gluten|desodorante|antibiotico|salud|\bgrasa|musculo|estomago|digestion|diente|piel\b|vacuna|virus|bacteria|\bcelula\b|\bcelulas\b|resfrio/],
  ["tecnologia", /celular|telefono|wifi|bluetooth|internet|\bapp\b|\bapps\b|\bram\b|\bpc\b|computadora|bateria|cargar|incognito|disco duro|\biman\b|\bimanes\b|tecnologia|robot|inteligencia artificial|redes sociales|instagram|tiktok|videos? virales|\bfoto\b|\bfotos\b|pantalla|camara|\busb\b|email|correo|contrasen/],
  ["planta", /\bplanta|arbol|arboles|bambu|\bhoja\b|\bhojas\b|\bflor\b|\bflores\b|oxigeno|fotosintesis|naturaleza|cactus|semilla|bosque|selva|jardin|madera|pasto|cesped|\braiz\b|raices/],
  ["lupa", /\barte\b|artista|actor|actores|\bcine\b|pelicula|director|guion/],
  ["dinero", /dinero|impuesto|\brico\b|\bricos\b|economia|banco|moneda|billete|salario|sueldo|\btrabajo|exito|empresa|negocio|bitcoin|cripto|precio|inflacion|deuda/],
  ["deporte", /futbol|deporte|boxeo|maraton|correr|gimnasio|pelota|tenis|basquet|\bgol\b|atlet|olimp|mundial|entrenar|ejercicio|nadar|natacion|ciclismo|\bbici\b/],
  ["atomo", /atomo|molecula|quimica|\bfisica|gravedad|energia|electricidad|\brayo\b|\brayos\b|vidrio|diamante|\bhierro\b|metal|calor|\bfrio\b|temperatura|hervir|hierve|hielo|vapor|\bluz\b|centrifuga|\bagua\b|h2o|\bgas\b|electron|particula|materia|magnetic|\boro\b|caer|caen|pesad/],
  ["musica", /musica|\boido\b|\brock\b|clasica|guitarra|piano|cancion|\boir\b|audicion|\bruido\b|\bsonido\b|melodia|concierto|bailar|baile/],
  ["corona", /historia|napoleon|vikingo|\bcolon\b|brujas|salem|gladiador|romano|romanos|egipcio|piramide|maria antonieta|\bcowboy|reyes magos|\brey\b|\breina\b|jesus|religion|iglesia|biblia|\beden\b|genesis|infierno|navidad|diciembre|imperio|\bdni\b|matrimonio|libreta|tramite|democracia|politica|comunismo|presidente|gobierno|\bvoto\b|constitucion|ciudadania|antiguedad|edad media|castillo|caballero|trono|emperador|faraon|dioses|\bdios\b/],
  ["cerebro", /cerebro|neurona|memoria|\bmente\b|dormir|duerme|\bsueno\b|zurdo|creativ|inteligencia|coeficiente|psicolog|introvertido|timido|depresion|\bgenio\b|\blocos\b|aprender|aprende|examen|educacion|letra cursiva|escuela|estudiar|hablar|lengua|concentracion|estres|emocion|felicidad|autoestima|habito|sentidos?\b/],
  ["fantasma", /mito|mala suerte|karma|espejo|escalera|paraguas|numero 13|leyenda|monstruo|fantasma|duende|pie grande|hipnot|\bsuerte\b|amuleto|horoscopo|zodiaco|astrologia|magia|brujeria|espiritu|\balma\b/],
];

export function elegirTema(tema: string, escenas: Array<{ title?: string; subtitle?: string; lines?: string[]; caption?: string }>): Tema {
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const txtTema = norm(tema || "");
  const txtTodo = norm([tema || "", ...escenas.flatMap((e) => [e.title || "", e.subtitle || "", ...(e.lines || []), e.caption || ""])].join(" "));
  // Primero manda el tema del video; si no coincide con ningun dibujo, se mira el texto del guion.
  for (const [id, re] of REGLAS) if (re.test(txtTema)) return TEMAS[id];
  for (const [id, re] of REGLAS) if (re.test(txtTodo)) return TEMAS[id];
  return TEMAS.lupa;
}
