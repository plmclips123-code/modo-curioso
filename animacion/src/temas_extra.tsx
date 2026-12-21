import React from "react";
import type { FondoProps, HeroProps } from "./temas";

// ---------- animaciones extra por tema ----------
// Cada tema tiene una segunda animacion (Alt), dibujitos animados de fondo (Fondo)
// y hay 8 temas de animales nuevos. Mismo estilo y calidad que los heroes de temas.tsx.

const Y = "#ffd23f";
const RED = "#ff4d5a";
const CY = "#4dd8ff";
const GR = "#7dff9b";
const WH = "#ffffff";

type Spot = [number, number];
type MiniShape = React.FC<{ c: string }>;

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

const Spots: React.FC<{ pts: Spot[]; lit?: number[]; colors?: string[]; r?: number }> = ({ pts, lit, colors, r = 11 }) => {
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

// ---------- variantes: cerebro, murcielago, pez, gato, perro, huella ----------
const SP_NEURONA: Spot[] = [[98, 86], [80, 114], [116, 116], [98, 142]];
const HeroNeurona: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${2 * Math.sin(t * 2.6)} 110 100)`}>
      <path d="M128 100 L166 100 M166 100 l22 -20 M166 100 l26 4 M166 100 l20 22" stroke="#ffb03d" strokeWidth="11" strokeLinecap="round" fill="none" />
      {[[188, 80], [194, 104], [186, 122]].map(([bx, by], i) => (
        <circle key={i} cx={bx} cy={by} r={10 + 2 * Math.sin(t * 5 + i)} fill={CY} stroke="#1f8fc7" strokeWidth="5" />
      ))}
      <path d="M104 78 C84 62 64 68 54 46 M104 122 C82 138 60 134 50 156 M84 98 C64 104 50 96 36 104 M70 62 L58 54 M66 130 L52 134" stroke="#ffb03d" strokeWidth="10" fill="none" strokeLinecap="round" />
      <circle cx="98" cy="100" r="36" fill={Y} stroke="#e59b00" strokeWidth="8" />
      <circle cx="98" cy="100" r="15" fill="#ffb03d" stroke="#c9770f" strokeWidth="6" />
      <Spots pts={SP_NEURONA} lit={lit} colors={nodeColors} r={9} />
    </g>
  </HeroBox>
);

const SP_ECO: Spot[] = [[84, 88], [136, 88], [110, 112], [110, 134]];
const HeroEco: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 3.5)})`}>
      {[0, 1, 2].map((i) => {
        const ph = (t * 0.8 + i * 0.33) % 1;
        return <circle key={i} cx="110" cy="104" r={56 + ph * 50} fill="none" stroke={CY} strokeWidth="7" opacity={(1 - ph) * 0.85} />;
      })}
      <g transform={`rotate(${6 * Math.sin(t * 8)} 110 108)`}>
        <path d="M108 106 C88 78 56 68 30 82 C46 90 52 102 44 118 C62 112 74 118 68 136 C84 124 98 126 110 132 Z" fill="#9b7bff" stroke="#5a3ce0" strokeWidth="7" strokeLinejoin="round" />
        <path d="M112 106 C132 78 164 68 190 82 C174 90 168 102 176 118 C158 112 146 118 152 136 C136 124 122 126 110 132 Z" fill="#9b7bff" stroke="#5a3ce0" strokeWidth="7" strokeLinejoin="round" />
        <path d="M90 82 L84 52 L104 70 Z" fill="#b9a4ff" stroke="#5a3ce0" strokeWidth="7" strokeLinejoin="round" />
        <path d="M130 82 L136 52 L116 70 Z" fill="#b9a4ff" stroke="#5a3ce0" strokeWidth="7" strokeLinejoin="round" />
        <ellipse cx="110" cy="112" rx="26" ry="36" fill="#b9a4ff" stroke="#5a3ce0" strokeWidth="7" />
        <circle cx="100" cy="104" r="5" fill={Y} /><circle cx="120" cy="104" r="5" fill={Y} />
        <path d="M102 128 l3 12 l4 -12 M114 128 l4 12 l4 -12" fill={WH} stroke="#5a3ce0" strokeWidth="3" strokeLinejoin="round" />
        <Spots pts={SP_ECO} lit={lit} colors={nodeColors} r={10} />
      </g>
    </g>
  </HeroBox>
);

const SP_PULPO: Spot[] = [[90, 88], [130, 88], [110, 74], [110, 120]];
const HeroPulpo: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${5 * Math.sin(t * 3)})`}>
      {[0, 1, 2, 3].map((k) => {
        const bx = 62 + k * 32;
        const sw = 12 * Math.sin(t * 4 + k * 1.3);
        return <path key={`l${k}`} d={`M${bx} 124 C ${bx - 14 + sw} 154, ${bx - 6 - sw} 172, ${bx - 18 + sw} 190`} fill="none" stroke="#c96bd6" strokeWidth="17" strokeLinecap="round" />;
      })}
      <ellipse cx="110" cy="92" rx="58" ry="52" fill="#e07be8" stroke="#8f359c" strokeWidth="8" />
      <circle cx="90" cy="88" r="14" fill={WH} stroke="#8f359c" strokeWidth="5" />
      <circle cx="130" cy="88" r="14" fill={WH} stroke="#8f359c" strokeWidth="5" />
      <circle cx="92" cy="90" r="6" fill="#0b0f2e" /><circle cx="132" cy="90" r="6" fill="#0b0f2e" />
      <path d="M96 116 Q110 126 124 116" stroke="#8f359c" strokeWidth="6" fill="none" strokeLinecap="round" />
      <Spots pts={SP_PULPO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_GATO2: Spot[] = [[96, 66], [124, 66], [110, 120], [110, 154]];
const HeroGatoCuerpo: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => {
  const blink = (t % 3.1) < 0.13 ? 0.15 : 1;
  return (
    <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
      <g transform={`translate(0 ${2 * Math.sin(t * 2.5)})`}>
        <g transform={`rotate(${12 * Math.sin(t * 2.8)} 148 168)`}>
          <path d="M146 168 C186 172 196 140 184 114 C176 100 160 102 162 118 C166 134 156 146 142 148 Z" fill="#ffc93c" stroke="#c98400" strokeWidth="7" strokeLinejoin="round" />
        </g>
        <ellipse cx="110" cy="140" rx="42" ry="48" fill="#ffc93c" stroke="#c98400" strokeWidth="8" />
        <ellipse cx="102" cy="146" rx="20" ry="32" fill="#fff0c2" opacity="0.85" />
        <path d="M78 42 L68 8 L100 30 Z" fill="#ffc93c" stroke="#c98400" strokeWidth="7" strokeLinejoin="round" />
        <path d="M142 42 L152 8 L120 30 Z" fill="#ffc93c" stroke="#c98400" strokeWidth="7" strokeLinejoin="round" />
        <circle cx="110" cy="70" r="38" fill="#ffc93c" stroke="#c98400" strokeWidth="8" />
        <ellipse cx="96" cy="66" rx="10" ry={11 * blink} fill={GR} stroke="#0b0f2e" strokeWidth="4" />
        <ellipse cx="124" cy="66" rx="10" ry={11 * blink} fill={GR} stroke="#0b0f2e" strokeWidth="4" />
        <path d="M104 80 L116 80 L110 87 Z" fill="#ff8fb8" stroke="#a82354" strokeWidth="3" strokeLinejoin="round" />
        <path d="M110 87 Q104 95 97 91 M110 87 Q116 95 123 91" stroke="#7a4d1f" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M76 82 L44 76 M76 90 L46 94 M144 82 L176 76 M144 90 L174 94" stroke="#7a4d1f" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="84" cy="172" rx="16" ry="9" fill="#fff0c2" stroke="#c98400" strokeWidth="6" />
        <ellipse cx="136" cy="172" rx="16" ry="9" fill="#fff0c2" stroke="#c98400" strokeWidth="6" />
        <Spots pts={SP_GATO2} lit={lit} colors={nodeColors} r={9} />
      </g>
    </HeroBox>
  );
};

const SP_LOBO: Spot[] = [[92, 100], [128, 100], [110, 74], [110, 146]];
const HeroLobo: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 2.6)})`}>
      <path d="M186 20 A46 46 0 1 0 212 78 A36 36 0 1 1 186 20 Z" fill={Y} stroke="#e59b00" strokeWidth="6" strokeLinejoin="round" />
      {[0, 1].map((i) => {
        const ph = (t * 0.7 + i * 0.5) % 1;
        return <path key={i} d={`M${164 + ph * 20} ${104 - ph * 34} q16 -10 28 2`} fill="none" stroke={CY} strokeWidth="6" strokeLinecap="round" opacity={1 - ph} />;
      })}
      <path d="M52 140 C46 112 58 88 80 76 L76 34 L104 62 C112 60 120 60 128 62 L156 34 L152 76 C170 88 180 112 172 140 C160 160 140 170 112 170 C84 170 64 160 52 140 Z" fill="#8f9bd6" stroke="#3c4691" strokeWidth="8" strokeLinejoin="round" />
      <ellipse cx="94" cy="104" rx="9" ry="7" fill={Y} /><ellipse cx="130" cy="104" rx="9" ry="7" fill={Y} />
      <ellipse cx="112" cy="144" rx="17" ry={18 + 6 * Math.abs(Math.sin(t * 4))} fill="#2a1a3a" stroke="#3c4691" strokeWidth="6" />
      <path d="M100 128 L104 138 L108 128 M116 128 L120 138 L124 128" fill={WH} />
      <Spots pts={SP_LOBO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_HUESO: Spot[] = [[62, 96], [64, 122], [158, 96], [156, 122]];
const HeroHueso: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${-12 + 5 * Math.sin(t * 2.4)} 110 110)`}>
      <path d="M64 80 C50 62 26 70 28 88 C12 96 14 124 30 130 C28 150 54 156 64 140 L156 140 C166 156 192 150 190 130 C206 124 208 96 192 88 C194 70 170 62 156 80 Z" fill="#f2f5ff" stroke="#8e9cff" strokeWidth="8" strokeLinejoin="round" />
      <path d="M80 106 q14 -12 30 -2 M110 114 q16 -10 30 0" stroke="#8e9cff" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.7" />
      <Spots pts={SP_HUESO} lit={lit} colors={nodeColors} r={11} />
    </g>
  </HeroBox>
);

// ---------- variantes: arana, serpiente, buho, espacio, tierra, corazon, comida, tecnologia ----------
const SP_TELA: Spot[] = [[130, 84], [130, 120], [92, 104], [168, 104]];
const HeroTelarana: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g>
      {[[40, 14, 196, 104], [40, 14, 168, 168], [40, 14, 86, 186], [40, 14, 200, 36]].map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={WH} strokeWidth="4" opacity="0.5" />
      ))}
      {[44, 82, 122].map((r, i) => (
        <path key={i} d={`M${40 + r * 0.96} ${14 + r * 0.28} Q${40 + r * 0.72} ${14 + r * 0.7} ${40 + r * 0.38} ${14 + r * 0.92}`} fill="none" stroke={WH} strokeWidth="4" opacity="0.5" />
      ))}
      <g transform={`translate(0 ${4 * Math.sin(t * 2.2)})`}>
        <line x1="132" y1="26" x2="132" y2="94" stroke={WH} strokeWidth="4" opacity="0.6" />
        {[[112, 110, 88, 90], [108, 120, 82, 116], [110, 130, 86, 146], [114, 138, 100, 166]].map(([ax, ay, bx, by], i) => (
          <React.Fragment key={i}>
            <path d={`M${ax} ${ay} L${bx} ${by}`} stroke="#b9a4ff" strokeWidth="7" strokeLinecap="round" transform={`rotate(${5 * Math.sin(t * 9 + i)} ${ax} ${ay})`} />
            <path d={`M${264 - ax} ${ay} L${264 - bx} ${by}`} stroke="#b9a4ff" strokeWidth="7" strokeLinecap="round" transform={`rotate(${-5 * Math.sin(t * 9 + i)} ${264 - ax} ${ay})`} />
          </React.Fragment>
        ))}
        <ellipse cx="132" cy="124" rx="30" ry="28" fill="#7a5cff" stroke="#3d2fc4" strokeWidth="8" />
        <circle cx="132" cy="92" r="20" fill="#9b7bff" stroke="#3d2fc4" strokeWidth="8" />
        <circle cx="124" cy="88" r="5" fill={CY} /><circle cx="140" cy="88" r="5" fill={CY} />
        <Spots pts={SP_TELA} lit={lit} colors={nodeColors} r={10} />
      </g>
    </g>
  </HeroBox>
);

const SP_SERP2: Spot[] = [[88, 156], [132, 156], [128, 56], [110, 96]];
const HeroSerpienteEnrollada: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => {
  const wob = 10 * Math.sin(t * 5);
  return (
    <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
      <g transform={`translate(0 ${3 * Math.sin(t * 3)})`}>
        <ellipse cx="110" cy="156" rx="74" ry="28" fill="none" stroke="#2f9e4f" strokeWidth="28" />
        <ellipse cx="110" cy="156" rx="74" ry="28" fill="none" stroke={GR} strokeWidth="16" />
        <path d={`M110 132 C ${100 + wob} 104 140 96 128 64`} fill="none" stroke="#2f9e4f" strokeWidth="26" strokeLinecap="round" />
        <path d={`M110 132 C ${100 + wob} 104 140 96 128 64`} fill="none" stroke={GR} strokeWidth="14" strokeLinecap="round" />
        <circle cx="128" cy="54" r="24" fill={GR} stroke="#2f9e4f" strokeWidth="8" />
        <circle cx="136" cy="48" r="5" fill="#0b0f2e" /><circle cx="138" cy="46" r="2" fill={WH} />
        <path d="M148 60 l20 -4 M148 66 l20 8" stroke={RED} strokeWidth="6" strokeLinecap="round" opacity={Math.abs(Math.sin(t * 6)) > 0.5 ? 1 : 0.25} />
        <Spots pts={SP_SERP2} lit={lit} colors={nodeColors} r={10} />
      </g>
    </HeroBox>
  );
};

const SP_BUHOV: Spot[] = [[98, 68], [122, 68], [110, 104], [110, 130]];
const HeroBuhoVuela: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${5 * Math.sin(t * 2.8)})`}>
      <circle cx="180" cy="36" r="20" fill={Y} stroke="#e59b00" strokeWidth="6" />
      <g transform={`rotate(${10 * Math.sin(t * 7)} 108 110)`}>
        <path d="M104 96 C80 60 40 50 10 70 C30 78 38 94 28 114 C50 106 66 114 60 136 C78 122 96 124 108 130 Z" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="8" strokeLinejoin="round" />
      </g>
      <g transform={`rotate(${-10 * Math.sin(t * 7)} 112 110)`}>
        <path d="M116 96 C140 60 180 50 210 70 C190 78 182 94 192 114 C170 106 154 114 160 136 C142 122 124 124 112 130 Z" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="8" strokeLinejoin="round" />
      </g>
      <ellipse cx="110" cy="104" rx="32" ry="40" fill="#f3ddc2" stroke="#7a4d1f" strokeWidth="8" />
      <circle cx="110" cy="72" r="30" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="8" />
      <circle cx="98" cy="68" r="11" fill={WH} stroke="#7a4d1f" strokeWidth="4" /><circle cx="122" cy="68" r="11" fill={WH} stroke="#7a4d1f" strokeWidth="4" />
      <circle cx="98" cy="68" r="5" fill={Y} /><circle cx="122" cy="68" r="5" fill={Y} />
      <path d="M110 76 L104 88 L116 88 Z" fill="#ff9f43" stroke="#7a4d1f" strokeWidth="4" strokeLinejoin="round" />
      <Spots pts={SP_BUHOV} lit={lit} colors={nodeColors} r={9} />
    </g>
  </HeroBox>
);

const SP_COHETE: Spot[] = [[110, 80], [86, 110], [134, 110], [110, 50]];
const HeroCohete: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${-16 + 5 * Math.sin(t * 2.6)} 110 100) translate(0 ${3 * Math.sin(t * 3)})`}>
      <path d={`M86 130 Q110 ${148 + 16 * Math.abs(Math.sin(t * 11))} 134 130 Z`} fill={Y} stroke="#e59b00" strokeWidth="6" strokeLinejoin="round" />
      <path d={`M96 130 Q110 ${142 + 10 * Math.abs(Math.sin(t * 11 + 1))} 124 130 Z`} fill={RED} />
      <path d="M80 108 L52 144 L82 134 Z" fill={RED} stroke="#a8232f" strokeWidth="7" strokeLinejoin="round" />
      <path d="M140 108 L168 144 L138 134 Z" fill={RED} stroke="#a8232f" strokeWidth="7" strokeLinejoin="round" />
      <path d="M110 14 C138 44 146 84 140 128 L80 128 C74 84 82 44 110 14 Z" fill="#f2f5ff" stroke="#8e9cff" strokeWidth="8" strokeLinejoin="round" />
      <circle cx="110" cy="80" r="20" fill={CY} stroke="#1f8fc7" strokeWidth="7" />
      <path d="M76 44 L82 40 M74 54 L80 50" stroke="#8e9cff" strokeWidth="5" strokeLinecap="round" />
      <Spots pts={SP_COHETE} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_MONT: Spot[] = [[82, 86], [152, 102], [68, 144], [176, 144]];
const HeroMontana: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${2 * Math.sin(t * 2)})`}>
      <circle cx="170" cy="48" r="26" fill={Y} stroke="#e59b00" strokeWidth="6" />
      <path d="M18 168 L82 62 L124 128 L152 86 L204 168 Z" fill="#8e9cff" stroke="#4d5bd1" strokeWidth="8" strokeLinejoin="round" />
      <path d="M82 62 L100 92 L88 86 L76 96 L64 88 Z" fill={WH} />
      <path d="M152 86 L164 106 L156 102 L148 108 L140 102 Z" fill={WH} />
      <g transform={`translate(${10 * Math.sin(t * 1.2)} 0)`}>
        <path d="M34 60 C34 44 50 38 60 46 C66 30 90 30 96 46 C112 42 124 54 118 66 L38 66 Z" fill={WH} opacity="0.92" />
      </g>
      <Spots pts={SP_MONT} lit={lit} colors={nodeColors} r={11} />
    </g>
  </HeroBox>
);

const SP_PULSO: Spot[] = [[72, 66], [148, 66], [110, 106], [110, 150]];
const HeroPulso: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(110 104) scale(${1 + 0.05 * Math.sin(t * 7)}) translate(-110 -104)`}>
      <path d="M110 172 C 40 126 18 94 18 66 C 18 38 42 24 66 30 C 84 34 100 46 110 62 C 120 46 136 34 154 30 C 178 24 202 38 202 66 C 202 94 180 126 110 172 Z" fill="#ff7a86" stroke="#a8232f" strokeWidth="8" strokeLinejoin="round" />
      <polyline points="36,102 70,102 84,74 100,132 116,90 128,108 186,108" fill="none" stroke={WH} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" opacity={0.65 + 0.35 * Math.abs(Math.sin(t * 5))} />
      <Spots pts={SP_PULSO} lit={lit} colors={nodeColors} r={11} />
    </g>
  </HeroBox>
);

const SP_HAMB: Spot[] = [[72, 62], [148, 62], [110, 108], [110, 150]];
const HeroHamburguesa: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${4 * Math.sin(t * 3)})`}>
      <path d="M40 140 C40 164 56 172 110 172 C164 172 180 164 180 140 Z" fill="#f0a93d" stroke="#c9770f" strokeWidth="8" strokeLinejoin="round" />
      <rect x="34" y="114" width="152" height="26" rx="13" fill="#8a4b2a" stroke="#5a2e17" strokeWidth="8" />
      <path d="M32 104 L62 116 L92 102 L122 116 L152 102 L188 112" fill="none" stroke={Y} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M34 94 L56 82 L78 96 L100 80 L122 96 L144 82 L166 96 L186 84 L188 100 L32 104 Z" fill={GR} stroke="#2f9e4f" strokeWidth="6" strokeLinejoin="round" />
      <path d="M38 90 C38 44 74 28 110 28 C146 28 182 44 182 90 Z" fill="#f0a93d" stroke="#c9770f" strokeWidth="8" strokeLinejoin="round" />
      {[[72, 58], [104, 46], [136, 62], [96, 68], [150, 74]].map(([sx, sy], i) => (
        <ellipse key={i} cx={sx} cy={sy} rx="7" ry="4" fill="#fff3d1" transform={`rotate(${i % 2 ? 20 : -20} ${sx} ${sy})`} />
      ))}
      <Spots pts={SP_HAMB} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_ROBOT: Spot[] = [[92, 82], [128, 82], [110, 126], [110, 56]];
const HeroRobot: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${4 * Math.sin(t * 3)})`}>
      <line x1="110" y1="32" x2="110" y2="10" stroke="#7f8bd6" strokeWidth="8" strokeLinecap="round" />
      <circle cx="110" cy="8" r={9 + 3 * Math.abs(Math.sin(t * 5))} fill={Y} stroke="#e59b00" strokeWidth="5" />
      <rect x="46" y="84" width="20" height="34" rx="9" fill="#7f8bd6" />
      <rect x="154" y="84" width="20" height="34" rx="9" fill="#7f8bd6" />
      <rect x="52" y="40" width="116" height="104" rx="26" fill="#e8ecff" stroke="#7f8bd6" strokeWidth="8" />
      <rect x="70" y="60" width="80" height="44" rx="14" fill="#151b54" stroke="#34409a" strokeWidth="5" />
      <circle cx="92" cy="82" r="10" fill={CY} /><circle cx="128" cy="82" r="10" fill={CY} />
      <rect x="84" y="116" width="52" height="10" rx="5" fill="#34409a" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={92 + i * 18} cy="132" r="5" fill={[GR, Y, RED][i]} opacity={0.45 + 0.55 * Math.abs(Math.sin(t * 4 + i))} />
      ))}
      <Spots pts={SP_ROBOT} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

// ---------- variantes: planta, atomo, deporte, musica, dinero, corona, fantasma, lupa ----------
const SP_ARBOL: Spot[] = [[86, 60], [134, 60], [110, 92], [110, 130]];
const HeroArbol: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g>
      {[0, 1, 2].map((i) => {
        const ph = (t * 0.35 + i * 0.33) % 1;
        return <ellipse key={i} cx={34 + i * 142 + 12 * Math.sin(t * 3 + i)} cy={54 + ph * 116} rx="10" ry="6" fill={i % 2 ? Y : GR} opacity={1 - ph} transform={`rotate(${ph * 220} ${34 + i * 142} ${54 + ph * 116})`} />;
      })}
      <path d="M96 176 L98 106 L122 106 L124 176 Z" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="7" strokeLinejoin="round" />
      <g transform={`rotate(${2.6 * Math.sin(t * 2)} 110 120)`}>
        <circle cx="74" cy="88" r="38" fill="#3fa85a" stroke="#1f7a38" strokeWidth="8" />
        <circle cx="146" cy="88" r="38" fill="#3fa85a" stroke="#1f7a38" strokeWidth="8" />
        <circle cx="110" cy="58" r="46" fill={GR} stroke="#2f9e4f" strokeWidth="8" />
        <path d="M88 44 q14 -14 32 -8" stroke="#2f9e4f" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.6" />
        <Spots pts={SP_ARBOL} lit={lit} colors={nodeColors} r={10} />
      </g>
    </g>
  </HeroBox>
);

const SP_GOTA: Spot[] = [[96, 112], [124, 112], [110, 150], [110, 70]];
const HeroGota: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${5 * Math.sin(t * 3)})`}>
      {[0, 1, 2].map((i) => {
        const ph = (t * 0.5 + i * 0.33) % 1;
        return <circle key={i} cx={170 + i * 14} cy={150 - ph * 90} r={7 + i * 2} fill="none" stroke={CY} strokeWidth="5" opacity={1 - ph} />;
      })}
      <path d="M110 24 C140 70 164 98 164 128 C164 162 140 180 110 180 C80 180 56 162 56 128 C56 98 80 70 110 24 Z" fill={CY} stroke="#1f8fc7" strokeWidth="8" strokeLinejoin="round" />
      <path d="M82 120 C82 104 92 94 102 92" stroke={WH} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.7" />
      <text x="110" y="148" textAnchor="middle" fontSize="44" fontWeight="900" fill={WH} stroke="#0b0f2e" strokeWidth="4" paintOrder="stroke" fontFamily="'Arial Black', Impact, sans-serif">H₂O</text>
      <Spots pts={SP_GOTA} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_TROFEO: Spot[] = [[84, 54], [136, 54], [110, 86], [110, 132]];
const HeroTrofeo: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 3)})`}>
      <path d="M64 36 L44 36 C40 70 54 92 76 96" fill="none" stroke={Y} strokeWidth="12" strokeLinecap="round" />
      <path d="M156 36 L176 36 C180 70 166 92 144 96" fill="none" stroke={Y} strokeWidth="12" strokeLinecap="round" />
      <path d="M60 28 L160 28 C160 84 148 110 110 114 C72 110 60 84 60 28 Z" fill={Y} stroke="#c9850a" strokeWidth="8" strokeLinejoin="round" />
      <rect x="100" y="112" width="20" height="34" fill="#e5a100" stroke="#c9850a" strokeWidth="7" />
      <rect x="72" y="144" width="76" height="26" rx="9" fill="#ffb03d" stroke="#c9850a" strokeWidth="8" />
      <path d="M110 48 L118 68 L140 70 L124 84 L129 106 L110 94 L91 106 L96 84 L80 70 L102 68 Z" fill={WH} opacity="0.85" />
      <Spots pts={SP_TROFEO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_NOTA: Spot[] = [[84, 60], [166, 44], [74, 140], [150, 124]];
const HeroNota: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${5 * Math.sin(t * 5)})`}>
      {[0, 1, 2].map((i) => {
        const ph = (t * 0.6 + i * 0.33) % 1;
        return <path key={i} d={`M${190 + ph * 18} ${84 - ph * 30} q16 -10 24 2`} fill="none" stroke={GR} strokeWidth="6" strokeLinecap="round" opacity={1 - ph} />;
      })}
      <path d="M84 140 L84 48 L166 28 L166 120" fill="none" stroke={Y} strokeWidth="14" strokeLinejoin="round" />
      <path d="M84 66 L166 46" stroke={Y} strokeWidth="16" />
      <ellipse cx="66" cy="146" rx="26" ry="19" fill={CY} stroke="#1f8fc7" strokeWidth="8" transform="rotate(-16 66 146)" />
      <ellipse cx="148" cy="126" rx="26" ry="19" fill={CY} stroke="#1f8fc7" strokeWidth="8" transform="rotate(-16 148 126)" />
      <Spots pts={SP_NOTA} lit={lit} colors={nodeColors} r={9} />
    </g>
  </HeroBox>
);

const SP_BILLETE: Spot[] = [[56, 92], [164, 92], [110, 140], [110, 80]];
const HeroBillete: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${-6 + 3 * Math.sin(t * 2.4)} 110 110) translate(0 ${4 * Math.sin(t * 3)})`}>
      {[0, 1].map((i) => {
        const ph = (t * 0.5 + i * 0.5) % 1;
        return <circle key={i} cx={176 - i * 130} cy={50 - ph * 44} r="15" fill={Y} stroke="#c9850a" strokeWidth="5" opacity={1 - ph * 0.7} />;
      })}
      <rect x="26" y="62" width="168" height="94" rx="14" fill="#7dff9b" stroke="#2f9e4f" strokeWidth="8" />
      <rect x="40" y="76" width="140" height="66" rx="8" fill="none" stroke="#2f9e4f" strokeWidth="5" />
      <circle cx="110" cy="109" r="26" fill={Y} stroke="#c9850a" strokeWidth="6" />
      <text x="110" y="124" textAnchor="middle" fontSize="42" fontWeight="900" fill="#a3680a" fontFamily="'Arial Black', Impact, sans-serif">$</text>
      <circle cx="56" cy="109" r="7" fill="#2f9e4f" /><circle cx="164" cy="109" r="7" fill="#2f9e4f" />
      <Spots pts={SP_BILLETE} lit={lit} colors={nodeColors} r={9} />
    </g>
  </HeroBox>
);

const SP_CASTILLO: Spot[] = [[46, 104], [174, 104], [110, 74], [110, 150]];
const HeroCastillo: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${2 * Math.sin(t * 2)})`}>
      <path d="M110 26 L110 4 L136 12 L110 20" fill={RED} stroke="#a8232f" strokeWidth="5" strokeLinejoin="round" />
      <rect x="46" y="86" width="128" height="86" fill="#b9a4ff" stroke="#5a3ce0" strokeWidth="8" />
      <rect x="30" y="62" width="40" height="110" fill="#cbb9ff" stroke="#5a3ce0" strokeWidth="8" />
      <rect x="150" y="62" width="40" height="110" fill="#cbb9ff" stroke="#5a3ce0" strokeWidth="8" />
      <rect x="86" y="44" width="48" height="128" fill="#d9ccff" stroke="#5a3ce0" strokeWidth="8" />
      {[[30, 62], [54, 62], [86, 44], [110, 44], [134, 44], [150, 62], [174, 62]].map(([bx, by], i) => (
        <rect key={i} x={bx} y={by - 16} width="16" height="18" fill="#cbb9ff" stroke="#5a3ce0" strokeWidth="6" />
      ))}
      <path d="M96 172 L96 132 C96 114 124 114 124 132 L124 172 Z" fill="#3c2a8f" stroke="#5a3ce0" strokeWidth="6" />
      <rect x="62" y="104" width="16" height="24" rx="8" fill={Y} stroke="#c9850a" strokeWidth="4" />
      <rect x="142" y="104" width="16" height="24" rx="8" fill={Y} stroke="#c9850a" strokeWidth="4" />
      <Spots pts={SP_CASTILLO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_CALAVERA: Spot[] = [[86, 102], [134, 102], [110, 136], [110, 58]];
const HeroCalavera: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${4 * Math.sin(t * 2.6)})`}>
      <path d="M52 112 C52 64 78 34 110 34 C142 34 168 64 168 112 C168 132 156 144 144 148 L144 166 L76 166 L76 148 C64 144 52 132 52 112 Z" fill="#f2f5ff" stroke="#8e9cff" strokeWidth="8" strokeLinejoin="round" />
      <ellipse cx="86" cy="102" rx="17" ry="20" fill="#0b0f2e" /><ellipse cx="134" cy="102" rx="17" ry="20" fill="#0b0f2e" />
      <circle cx="86" cy="102" r={6 + 2 * Math.sin(t * 6)} fill={CY} /><circle cx="134" cy="102" r={6 + 2 * Math.sin(t * 6)} fill={CY} />
      <path d="M110 118 L102 134 L118 134 Z" fill="#0b0f2e" />
      <path d="M90 152 L90 166 M104 152 L104 166 M118 152 L118 166 M132 152 L132 166" stroke="#8e9cff" strokeWidth="5" strokeLinecap="round" />
      <Spots pts={SP_CALAVERA} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_BOMBILLA: Spot[] = [[92, 74], [128, 74], [110, 110], [110, 150]];
const HeroBombilla: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${4 * Math.sin(t * 3)})`}>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4 + 0.2 * Math.sin(t * 3);
        const r2 = 78 + 14 * (0.6 + 0.4 * Math.abs(Math.sin(t * 4 + i)));
        return <line key={i} x1={110 + Math.cos(a) * 78} y1={92 + Math.sin(a) * 78} x2={110 + Math.cos(a) * r2} y2={92 + Math.sin(a) * r2} stroke={Y} strokeWidth="8" strokeLinecap="round" opacity="0.75" />;
      })}
      <path d="M84 140 C70 122 62 108 62 88 C62 60 84 38 110 38 C136 38 158 60 158 88 C158 108 150 122 136 140 Z" fill={Y} stroke="#c9850a" strokeWidth="8" strokeLinejoin="round" />
      <path d="M92 132 L92 108 L102 96 L110 110 L118 96 L128 108 L128 132" fill="none" stroke="#c9850a" strokeWidth="7" strokeLinejoin="round" />
      <rect x="88" y="140" width="44" height="18" rx="6" fill="#8e9cff" stroke="#3c4691" strokeWidth="6" />
      <rect x="92" y="158" width="36" height="14" rx="5" fill="#8e9cff" stroke="#3c4691" strokeWidth="6" />
      <Spots pts={SP_BOMBILLA} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

// ---------- temas nuevos: toro, elefante, raton, camaleon ----------
const SP_TORO: Spot[] = [[88, 72], [132, 72], [110, 108], [110, 144]];
const HeroToro: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 3)})`}>
      <path d="M58 64 C34 58 20 40 18 16 C38 22 54 36 66 52" fill="#f5e6cf" stroke="#9a7b4f" strokeWidth="8" strokeLinejoin="round" />
      <path d="M162 64 C186 58 200 40 202 16 C182 22 166 36 154 52" fill="#f5e6cf" stroke="#9a7b4f" strokeWidth="8" strokeLinejoin="round" />
      <ellipse cx="42" cy="78" rx="20" ry="12" fill="#b06a3b" stroke="#6b3a1c" strokeWidth="6" transform="rotate(-25 42 78)" />
      <ellipse cx="178" cy="78" rx="20" ry="12" fill="#b06a3b" stroke="#6b3a1c" strokeWidth="6" transform="rotate(25 178 78)" />
      <path d="M54 90 C54 60 80 42 110 42 C140 42 166 60 166 90 C166 132 146 168 110 172 C74 168 54 132 54 90 Z" fill="#8a4b2a" stroke="#5a2e17" strokeWidth="8" strokeLinejoin="round" />
      <path d="M78 92 L102 100 M142 92 L118 100" stroke="#2a1a0c" strokeWidth="8" strokeLinecap="round" />
      <circle cx="88" cy="108" r="8" fill={WH} /><circle cx="132" cy="108" r="8" fill={WH} />
      <circle cx="90" cy="108" r="4" fill="#0b0f2e" /><circle cx="130" cy="108" r="4" fill="#0b0f2e" />
      <ellipse cx="110" cy="146" rx="34" ry="24" fill="#e8b58c" stroke="#5a2e17" strokeWidth="7" />
      <circle cx="96" cy="142" r="6" fill="#5a2e17" /><circle cx="124" cy="142" r="6" fill="#5a2e17" />
      <circle cx="110" cy="164" r="14" fill="none" stroke={Y} strokeWidth="7" />
      <Spots pts={SP_TORO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_TOROC: Spot[] = [[80, 120], [120, 132], [162, 102], [56, 150]];
const HeroToroCarga: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(${4 * Math.sin(t * 7)} 0)`}>
      <path d="M44 118 C24 108 14 116 6 126 M48 138 C28 136 18 146 10 156 M154 118 C176 106 190 114 198 122 M150 142 C172 142 184 152 194 160" stroke="#5a2e17" strokeWidth="13" strokeLinecap="round" />
      <ellipse cx="102" cy="128" rx="62" ry="42" fill="#8a4b2a" stroke="#5a2e17" strokeWidth="8" />
      <circle cx="162" cy="102" r="34" fill="#8a4b2a" stroke="#5a2e17" strokeWidth="8" />
      <path d="M176 74 C190 62 200 46 200 28 C184 38 172 50 166 66" fill="#f5e6cf" stroke="#9a7b4f" strokeWidth="7" strokeLinejoin="round" />
      <path d="M132 74 C120 62 112 50 112 34 C126 44 136 52 144 64" fill="#f5e6cf" stroke="#9a7b4f" strokeWidth="7" strokeLinejoin="round" />
      <ellipse cx="184" cy="118" rx="22" ry="16" fill="#e8b58c" stroke="#5a2e17" strokeWidth="6" />
      <circle cx="170" cy="98" r="6" fill={WH} /><circle cx="172" cy="98" r="3" fill="#0b0f2e" />
      <circle cx="176" cy="110" r="5" fill="#5a2e17" />
      <Spots pts={SP_TOROC} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_ELEF: Spot[] = [[86, 84], [134, 84], [110, 62], [110, 146]];
const HeroElefante: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 2.8)})`}>
      <ellipse cx="54" cy="92" rx="36" ry="48" fill="#9aa6c9" stroke="#4a5680" strokeWidth="8" transform={`rotate(${-6 + 4 * Math.sin(t * 2.5)} 54 92)`} />
      <ellipse cx="166" cy="92" rx="36" ry="48" fill="#9aa6c9" stroke="#4a5680" strokeWidth="8" transform={`rotate(${6 - 4 * Math.sin(t * 2.5)} 166 92)`} />
      <ellipse cx="110" cy="92" rx="52" ry="58" fill="#b6c1e0" stroke="#4a5680" strokeWidth="8" />
      <circle cx="86" cy="84" r="8" fill="#0b0f2e" /><circle cx="134" cy="84" r="8" fill="#0b0f2e" />
      <circle cx="89" cy="81" r="3" fill={WH} /><circle cx="137" cy="81" r="3" fill={WH} />
      <path d="M96 118 C86 142 96 160 104 174 C108 184 124 186 128 174 C118 168 116 156 116 144 C116 134 122 126 126 118 Z" fill="#b6c1e0" stroke="#4a5680" strokeWidth="8" strokeLinejoin="round" transform={`rotate(${6 * Math.sin(t * 3)} 110 118)`} />
      <path d="M78 130 C66 142 62 154 66 168" fill="none" stroke={WH} strokeWidth="12" strokeLinecap="round" />
      <path d="M142 130 C154 142 158 154 154 168" fill="none" stroke={WH} strokeWidth="12" strokeLinecap="round" />
      <Spots pts={SP_ELEF} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_RATON: Spot[] = [[88, 100], [120, 100], [104, 132], [64, 66]];
const HeroRaton: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 4)})`}>
      <path d={`M150 150 C 182 ${156 + 8 * Math.sin(t * 5)} 192 136 176 120`} fill="none" stroke="#b9a4ff" strokeWidth="12" strokeLinecap="round" />
      <ellipse cx="112" cy="132" rx="54" ry="44" fill="#c9c2e8" stroke="#6d62a8" strokeWidth="8" />
      <circle cx="64" cy="66" r="28" fill="#d9d3f2" stroke="#6d62a8" strokeWidth="8" /><circle cx="64" cy="66" r="14" fill="#ffb3c7" />
      <circle cx="138" cy="58" r="28" fill="#d9d3f2" stroke="#6d62a8" strokeWidth="8" /><circle cx="138" cy="58" r="14" fill="#ffb3c7" />
      <ellipse cx="104" cy="108" rx="44" ry="38" fill="#d9d3f2" stroke="#6d62a8" strokeWidth="8" />
      <circle cx="88" cy="100" r="7" fill="#0b0f2e" /><circle cx="120" cy="100" r="7" fill="#0b0f2e" />
      <circle cx="90" cy="98" r="2.5" fill={WH} /><circle cx="122" cy="98" r="2.5" fill={WH} />
      <ellipse cx="104" cy="124" rx="10" ry="8" fill="#ff8fb8" stroke="#a82354" strokeWidth="4" />
      <path d="M48 118 L16 108 M48 126 L14 130 M160 118 L192 108 M160 126 L194 130" stroke="#6d62a8" strokeWidth="4" strokeLinecap="round" />
      <Spots pts={SP_RATON} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_CAMALEON: Spot[] = [[104, 108], [136, 118], [158, 100], [100, 142]];
const HeroCamaleon: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 2.6)})`}>
      <line x1="14" y1="168" x2="206" y2="156" stroke="#7a4d1f" strokeWidth="14" strokeLinecap="round" />
      <path d="M74 152 C38 150 26 122 42 106 C58 90 82 102 74 120 C68 132 56 128 58 118" fill="none" stroke="#3fa85a" strokeWidth="20" strokeLinecap="round" />
      <path d="M80 148 C74 110 96 84 132 86 C158 88 172 108 168 132 C164 152 144 158 124 156 Z" fill={GR} stroke="#2f9e4f" strokeWidth="8" strokeLinejoin="round" />
      <path d="M96 88 L106 62 L122 82 L138 64 L146 86" fill="#2f9e4f" stroke="#2f9e4f" strokeWidth="6" strokeLinejoin="round" />
      <circle cx="148" cy="104" r="22" fill={Y} stroke="#2f9e4f" strokeWidth="7" />
      <circle cx={150 + 4 * Math.sin(t * 3)} cy="104" r="9" fill="#0b0f2e" />
      <circle cx="152" cy="102" r="3" fill={WH} />
      <path d="M98 128 q18 -12 38 2 M112 146 q14 0 22 -8" stroke="#2f9e4f" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.8" />
      <Spots pts={SP_CAMALEON} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_LENGUA: Spot[] = [[86, 100], [112, 124], [126, 92], [70, 138]];
const HeroLengua: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 3)})`}>
      <path d="M40 150 C34 102 66 62 104 64 C136 66 156 92 150 126 C146 152 118 164 86 158 Z" fill={GR} stroke="#2f9e4f" strokeWidth="8" strokeLinejoin="round" />
      <path d="M66 72 L78 40 L96 64 L114 44 L124 70" fill="#2f9e4f" stroke="#2f9e4f" strokeWidth="6" strokeLinejoin="round" />
      <circle cx="126" cy="92" r="24" fill={Y} stroke="#2f9e4f" strokeWidth="7" />
      <circle cx="128" cy="92" r="10" fill="#0b0f2e" /><circle cx="131" cy="89" r="3" fill={WH} />
      <path d="M138 116 q28 -14 40 -30" fill="none" stroke={RED} strokeWidth="10" strokeLinecap="round" strokeDasharray="60" strokeDashoffset={14 * Math.sin(t * 8)} />
      <circle cx="184" cy="82" r="11" fill="#2a1a3a" stroke="#0b0f2e" strokeWidth="4" />
      <ellipse cx="178" cy="74" rx="10" ry="5" fill={CY} opacity="0.8" transform={`rotate(${-20 + 20 * Math.sin(t * 9)} 178 74)`} />
      <Spots pts={SP_LENGUA} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_QUESO: Spot[] = [[62, 104], [128, 108], [160, 136], [110, 74]];
const HeroQueso: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${2 * Math.sin(t * 2)} 110 110) translate(0 ${4 * Math.sin(t * 3)})`}>
      <path d="M26 156 L26 96 L146 46 L192 90 L192 156 Z" fill={Y} stroke="#c9850a" strokeWidth="8" strokeLinejoin="round" />
      <path d="M26 96 L146 46 L192 90 L86 142 Z" fill="#ffdf7a" stroke="#c9850a" strokeWidth="8" strokeLinejoin="round" />
      <ellipse cx="70" cy="130" rx="14" ry="10" fill="#c9850a" /><ellipse cx="130" cy="122" rx="16" ry="11" fill="#c9850a" /><ellipse cx="160" cy="142" rx="11" ry="8" fill="#c9850a" /><ellipse cx="96" cy="84" rx="10" ry="7" fill="#e5a100" />
      <Spots pts={SP_QUESO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

// ---------- temas nuevos: pinguino, oso, mono, ave ----------
const SP_PINGUINO: Spot[] = [[98, 54], [122, 54], [110, 104], [110, 136]];
const HeroPinguino: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${2 * Math.sin(t * 3)})`}>
      <ellipse cx="110" cy="172" rx="84" ry="16" fill="#dff6ff" stroke="#7fc8e8" strokeWidth="7" />
      <ellipse cx="66" cy="112" rx="18" ry={40 - 8 * Math.sin(t * 5)} fill="#1b2350" transform={`rotate(${-24 + 14 * Math.sin(t * 5)} 66 112)`} />
      <ellipse cx="154" cy="112" rx="18" ry={40 - 8 * Math.sin(t * 5)} fill="#1b2350" transform={`rotate(${24 - 14 * Math.sin(t * 5)} 154 112)`} />
      <ellipse cx="110" cy="106" rx="52" ry="62" fill="#1b2350" stroke="#0b0f2e" strokeWidth="8" />
      <ellipse cx="110" cy="118" rx="34" ry="44" fill={WH} />
      <circle cx="110" cy="54" r="40" fill="#1b2350" stroke="#0b0f2e" strokeWidth="8" />
      <ellipse cx="110" cy="60" rx="26" ry="24" fill={WH} />
      <circle cx="98" cy="54" r="6" fill="#0b0f2e" /><circle cx="122" cy="54" r="6" fill="#0b0f2e" />
      <circle cx="100" cy="52" r="2" fill={WH} /><circle cx="124" cy="52" r="2" fill={WH} />
      <path d="M100 64 L110 78 L120 64 Z" fill="#ff9f43" stroke="#c46a0f" strokeWidth="5" strokeLinejoin="round" />
      <ellipse cx="88" cy="176" rx="22" ry="10" fill="#ff9f43" stroke="#c46a0f" strokeWidth="6" />
      <ellipse cx="132" cy="176" rx="22" ry="10" fill="#ff9f43" stroke="#c46a0f" strokeWidth="6" />
      <Spots pts={SP_PINGUINO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_COPO: Spot[] = [[110, 64], [146, 118], [74, 118], [110, 100]];
const HeroCopo: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${t * 22} 110 100) translate(0 ${3 * Math.sin(t * 2)})`}>
      {[0, 60, 120, 180, 240, 300].map((a, i) => (
        <g key={i} transform={`rotate(${a} 110 100)`}>
          <line x1="110" y1="100" x2="110" y2="30" stroke={CY} strokeWidth="10" strokeLinecap="round" />
          <line x1="110" y1="54" x2="92" y2="38" stroke={CY} strokeWidth="8" strokeLinecap="round" />
          <line x1="110" y1="54" x2="128" y2="38" stroke={CY} strokeWidth="8" strokeLinecap="round" />
          <line x1="110" y1="76" x2="96" y2="64" stroke={CY} strokeWidth="6" strokeLinecap="round" />
          <line x1="110" y1="76" x2="124" y2="64" stroke={CY} strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
      <circle cx="110" cy="100" r="16" fill={WH} stroke={CY} strokeWidth="7" />
      <Spots pts={SP_COPO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_OSO: Spot[] = [[90, 80], [130, 80], [110, 110], [110, 152]];
const HeroOso: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 2.6)})`}>
      <circle cx="62" cy="46" r="24" fill="#a2703c" stroke="#6b431c" strokeWidth="8" />
      <circle cx="158" cy="46" r="24" fill="#a2703c" stroke="#6b431c" strokeWidth="8" />
      <circle cx="62" cy="46" r="11" fill="#d9a77a" /><circle cx="158" cy="46" r="11" fill="#d9a77a" />
      <ellipse cx="110" cy="148" rx="58" ry="48" fill="#a2703c" stroke="#6b431c" strokeWidth="8" />
      <circle cx="110" cy="88" r="52" fill="#b98048" stroke="#6b431c" strokeWidth="8" />
      <circle cx="90" cy="80" r="8" fill="#2a1a0c" /><circle cx="130" cy="80" r="8" fill="#2a1a0c" />
      <circle cx="93" cy="77" r="3" fill={WH} /><circle cx="133" cy="77" r="3" fill={WH} />
      <ellipse cx="110" cy="108" rx="26" ry="20" fill="#f3ddc2" stroke="#6b431c" strokeWidth="6" />
      <ellipse cx="110" cy="102" rx="10" ry="7" fill="#2a1a0c" />
      <path d="M110 108 L110 116 M98 116 Q110 126 122 116" stroke="#6b431c" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="76" cy="164" rx="17" ry="11" fill="#d9a77a" stroke="#6b431c" strokeWidth="6" />
      <ellipse cx="144" cy="164" rx="17" ry="11" fill="#d9a77a" stroke="#6b431c" strokeWidth="6" />
      <Spots pts={SP_OSO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_MIEL: Spot[] = [[78, 112], [142, 112], [110, 140], [110, 64]];
const HeroMiel: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 3)})`}>
      <g transform={`rotate(${-16 + 6 * Math.sin(t * 3)} 150 60)`}>
        <rect x="142" y="18" width="14" height="68" rx="7" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="6" />
        <ellipse cx="149" cy="88" rx="20" ry="12" fill="#ffb03d" stroke="#a3680a" strokeWidth="6" />
      </g>
      <path d="M52 96 C40 124 42 164 66 178 L154 178 C178 164 180 124 168 96 Z" fill="#e5a100" stroke="#a3680a" strokeWidth="8" strokeLinejoin="round" />
      <rect x="46" y="80" width="128" height="26" rx="12" fill="#ffb03d" stroke="#a3680a" strokeWidth="8" />
      <text x="110" y="158" textAnchor="middle" fontSize="44" fontWeight="900" fill="#7a4a06" fontFamily="'Arial Black', Impact, sans-serif">MIEL</text>
      <path d={`M120 96 C120 ${112 + 6 * Math.sin(t * 4)} 132 ${114 + 6 * Math.sin(t * 4)} 132 92`} fill={Y} stroke="#c9850a" strokeWidth="5" />
      <Spots pts={SP_MIEL} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_MONO: Spot[] = [[90, 100], [130, 100], [110, 74], [110, 146]];
const HeroMono: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${3 * Math.sin(t * 2.8)})`}>
      <ellipse cx="110" cy="188" rx="80" ry="30" fill="#4a4460" stroke="#2a263a" strokeWidth="8" />
      <circle cx="44" cy="94" r="20" fill="#6b6488" stroke="#2a263a" strokeWidth="7" />
      <circle cx="176" cy="94" r="20" fill="#6b6488" stroke="#2a263a" strokeWidth="7" />
      <path d="M52 84 C52 52 78 26 110 26 C142 26 168 52 168 84 C168 104 162 116 152 124 L152 148 C152 166 132 176 110 176 C88 176 68 166 68 148 L68 124 C58 116 52 104 52 84 Z" fill="#6b6488" stroke="#2a263a" strokeWidth="8" strokeLinejoin="round" />
      <path d="M72 78 C86 64 134 64 148 78 C140 88 80 88 72 78 Z" fill="#4a4460" stroke="#2a263a" strokeWidth="6" />
      <circle cx="90" cy="100" r="8" fill={Y} /><circle cx="130" cy="100" r="8" fill={Y} />
      <circle cx="90" cy="100" r="4" fill="#0b0f2e" /><circle cx="130" cy="100" r="4" fill="#0b0f2e" />
      <ellipse cx="110" cy="146" rx="36" ry="24" fill="#8a83a8" stroke="#2a263a" strokeWidth="7" />
      <circle cx="100" cy="140" r="5" fill="#2a263a" /><circle cx="120" cy="140" r="5" fill="#2a263a" />
      <path d="M88 160 Q110 168 132 160" stroke="#2a263a" strokeWidth="6" fill="none" strokeLinecap="round" />
      <Spots pts={SP_MONO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_BANANA: Spot[] = [[84, 96], [128, 110], [112, 74], [150, 146]];
const HeroBanana: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${-10 + 6 * Math.sin(t * 3)} 110 110) translate(0 ${3 * Math.sin(t * 4)})`}>
      <path d="M32 64 C40 128 88 168 154 164 C176 162 190 146 186 128 C150 140 104 126 78 96 C66 82 58 70 54 58 Z" fill={Y} stroke="#c9850a" strokeWidth="8" strokeLinejoin="round" />
      <path d="M32 64 L24 44 L46 50 Z" fill="#8a6b1f" stroke="#5a4310" strokeWidth="6" strokeLinejoin="round" />
      <path d="M66 126 C90 148 122 156 152 152" fill="none" stroke="#e5a100" strokeWidth="7" strokeLinecap="round" />
      <circle cx="98" cy="108" r="6" fill="#0b0f2e" /><circle cx="120" cy="114" r="6" fill="#0b0f2e" />
      <path d="M96 124 Q108 134 120 128" stroke="#7a4d1f" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Spots pts={SP_BANANA} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_AVE: Spot[] = [[102, 120], [138, 138], [140, 34], [118, 88]];
const HeroAvestruz: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${2 * Math.sin(t * 3)})`}>
      <path d="M96 150 L92 184 M136 150 L140 184" stroke="#e5a100" strokeWidth="10" strokeLinecap="round" />
      <path d="M78 188 L108 188 M128 188 L158 188" stroke="#e5a100" strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="116" cy="130" rx="62" ry="40" fill="#3a3550" stroke="#1b1830" strokeWidth="8" />
      <path d="M76 138 C96 162 140 162 160 134 C146 150 98 154 76 138 Z" fill="#f2f5ff" opacity="0.85" />
      <path d={`M136 108 C${146 + 8 * Math.sin(t * 2.5)} 82 ${128 - 8 * Math.sin(t * 2.5)} 60 138 36`} fill="none" stroke="#ffb3c7" strokeWidth="22" strokeLinecap="round" />
      <circle cx="140" cy="34" r="24" fill="#ffc9d8" stroke="#c46a8f" strokeWidth="7" />
      <path d="M136 14 L128 2 L144 8 L152 2 L152 16" fill="#ffc9d8" stroke="#c46a8f" strokeWidth="6" strokeLinejoin="round" />
      <circle cx="150" cy="30" r="6" fill="#0b0f2e" /><circle cx="152" cy="28" r="2" fill={WH} />
      <path d="M162 36 L188 42 L162 48 Z" fill="#ff9f43" stroke="#c46a0f" strokeWidth="5" strokeLinejoin="round" />
      <Spots pts={SP_AVE} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_NIDO: Spot[] = [[88, 112], [132, 116], [110, 142], [110, 76]];
const HeroNido: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${2 * Math.sin(t * 3)})`}>
      <ellipse cx="110" cy="142" rx="72" ry="38" fill="#a2703c" stroke="#6b431c" strokeWidth="8" />
      <path d="M44 140 C70 160 150 160 176 140" fill="none" stroke="#6b431c" strokeWidth="7" strokeLinecap="round" />
      <path d="M56 132 C76 146 144 146 164 132" fill="none" stroke="#6b431c" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="88" cy="112" rx="26" ry="32" fill="#fff6e0" stroke="#c9a25c" strokeWidth="7" />
      <ellipse cx="132" cy="116" rx="24" ry="30" fill="#dff6ff" stroke="#7fc8e8" strokeWidth="7" />
      <circle cx="80" cy="108" r="4" fill="#c9a25c" /><circle cx="94" cy="120" r="4" fill="#c9a25c" /><circle cx="88" cy="98" r="3" fill="#c9a25c" />
      <circle cx="126" cy="112" r="4" fill="#7fc8e8" /><circle cx="138" cy="122" r="4" fill="#7fc8e8" />
      <Spots pts={SP_NIDO} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

// ---------- dibujitos animados de fondo por tema ----------
const MBrote: MiniShape = ({ c }) => <path d="M0 -34 L9 -10 L34 0 L9 10 L0 34 L-9 10 L-34 0 L-9 -10 Z" fill={c} />;
const MBurbuja: MiniShape = ({ c }) => (
  <g fill="none" stroke={c} strokeWidth={7}>
    <circle r={26} />
    <circle cx={-9} cy={-9} r={5} fill={c} stroke="none" />
  </g>
);
const MNota: MiniShape = ({ c }) => (
  <g fill={c}>
    <ellipse cx={-12} cy={20} rx={16} ry={12} transform="rotate(-18 -12 20)" />
    <path d="M2 16 L2 -30 L28 -22 L28 -10 L10 -16 L10 16 Z" />
  </g>
);
const MCorazonMini: MiniShape = ({ c }) => (
  <path d="M0 30 C-36 6 -42 -10 -42 -20 C-42 -34 -30 -42 -20 -40 C-10 -38 -3 -30 0 -22 C3 -30 10 -38 20 -40 C30 -42 42 -34 42 -20 C42 -10 36 6 0 30 Z" fill={c} />
);
const MHueso: MiniShape = ({ c }) => (
  <g fill={c}>
    <rect x={-28} y={-8} width={56} height={16} rx={8} />
    <circle cx={-30} cy={-9} r={11} /><circle cx={-30} cy={9} r={11} />
    <circle cx={30} cy={-9} r={11} /><circle cx={30} cy={9} r={11} />
  </g>
);
const MHuellaMini: MiniShape = ({ c }) => (
  <g fill={c}>
    <ellipse cx={0} cy={12} rx={22} ry={18} />
    <ellipse cx={-24} cy={-16} rx={8} ry={11} transform="rotate(-20 -24 -16)" />
    <ellipse cx={-8} cy={-26} rx={8} ry={11} />
    <ellipse cx={8} cy={-26} rx={8} ry={11} />
    <ellipse cx={24} cy={-16} rx={8} ry={11} transform="rotate(20 24 -16)" />
  </g>
);
const MHoja: MiniShape = ({ c }) => (
  <g>
    <path d="M-30 26 C-34 -14 -8 -34 32 -30 C34 8 10 32 -30 26 Z" fill={c} />
    <path d="M-26 22 L12 -14" stroke="rgba(0,0,0,0.28)" strokeWidth={5} strokeLinecap="round" />
  </g>
);
const MRayo: MiniShape = ({ c }) => <path d="M10 -36 L-20 4 L-2 4 L-10 36 L22 -6 L4 -6 Z" fill={c} />;
const MNube: MiniShape = ({ c }) => (
  <path d="M-32 18 C-44 18 -44 0 -30 -2 C-30 -20 -8 -26 2 -12 C16 -24 38 -12 34 4 C46 8 42 20 30 20 Z" fill={c} opacity={0.85} />
);
const MMoneda: MiniShape = ({ c }) => (
  <g>
    <circle r={24} fill={c} />
    <circle r={15} fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth={5} />
  </g>
);
const MLinea: MiniShape = ({ c }) => <path d="M-34 0 Q-20 -20 -8 0 T18 0 T40 0" fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" />;
const MPezMini: MiniShape = ({ c }) => <path d="M-28 0 C-14 -18 10 -18 22 0 C10 18 -14 18 -28 0 Z M22 0 L38 -15 L38 15 Z" fill={c} />;
const MCoronaMini: MiniShape = ({ c }) => <path d="M-30 20 L-34 -14 L-14 2 L0 -24 L14 2 L34 -14 L30 20 Z" fill={c} />;

const P_FONDO: [number, number][] = [[110, 400], [962, 450], [120, 680], [958, 760], [105, 990], [968, 1090], [125, 1280], [960, 1330], [540, 320], [540, 1600], [260, 520], [820, 1500]];

const Mini: React.FC<{ x: number; y: number; size?: number; t: number; i: number; opacity?: number; children: React.ReactNode }> = ({ x, y, size = 100, t, i, opacity = 1, children }) => {
  const ph = i * 1.7;
  const dx = 16 * Math.sin(t * (0.35 + 0.06 * (i % 3)) + ph);
  const dy = 22 * Math.sin(t * (0.5 + 0.08 * (i % 4)) + ph * 1.3);
  const r = 8 * Math.sin(t * 0.7 + ph) + (i % 2 ? 8 : -8);
  const sc = size / 100;
  return (
    <g transform={`translate(${x + dx} ${y + dy}) rotate(${r}) scale(${sc})`} opacity={opacity}>
      {children}
    </g>
  );
};

const FondoTema: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: 0.4 }}>
    {children}
  </svg>
);

const hacerFondo = (A: MiniShape, B: MiniShape): React.FC<FondoProps> => {
  const F: React.FC<FondoProps> = ({ t, a1, a2 }) => (
    <FondoTema>
      {P_FONDO.map(([x, y], i) => (
        <Mini key={i} x={x} y={y} size={82 + (i % 3) * 16} t={t} i={i}>
          {i % 2 === 0 ? <A c={i % 4 === 0 ? a2 : a1} /> : <B c={i % 4 === 1 ? a1 : a2} />}
        </Mini>
      ))}
    </FondoTema>
  );
  return F;
};

export const FONDOS: Record<string, React.FC<FondoProps>> = {
  cerebro: hacerFondo(MBrote, MLinea),
  murcielago: hacerFondo(MBurbuja, MBrote),
  pez: hacerFondo(MBurbuja, MPezMini),
  gato: hacerFondo(MHuellaMini, MBrote),
  perro: hacerFondo(MHueso, MHuellaMini),
  huella: hacerFondo(MHuellaMini, MBrote),
  arana: hacerFondo(MLinea, MBrote),
  serpiente: hacerFondo(MLinea, MHoja),
  buho: hacerFondo(MBrote, MLinea),
  espacio: hacerFondo(MBrote, MBurbuja),
  tierra: hacerFondo(MHoja, MNube),
  corazon: hacerFondo(MCorazonMini, MLinea),
  comida: hacerFondo(MHoja, MBrote),
  tecnologia: hacerFondo(MLinea, MBurbuja),
  planta: hacerFondo(MHoja, MBrote),
  atomo: hacerFondo(MBurbuja, MLinea),
  deporte: hacerFondo(MBrote, MBurbuja),
  musica: hacerFondo(MNota, MLinea),
  dinero: hacerFondo(MMoneda, MBrote),
  corona: hacerFondo(MCoronaMini, MBrote),
  fantasma: hacerFondo(MBrote, MBurbuja),
  lupa: hacerFondo(MLinea, MBrote),
  toro: hacerFondo(MBrote, MHuellaMini),
  elefante: hacerFondo(MHuellaMini, MBrote),
  camaleon: hacerFondo(MHoja, MBrote),
  raton: hacerFondo(MMoneda, MHuellaMini),
  pinguino: hacerFondo(MBrote, MBurbuja),
  oso: hacerFondo(MHuellaMini, MHoja),
  mono: hacerFondo(MHoja, MBrote),
  ave: hacerFondo(MHoja, MLinea),
};

// Segunda animacion de cada tema (HeroProps compatible con los heroes de temas.tsx).
export const ALTS: Record<string, React.FC<HeroProps>> = {
  cerebro: HeroNeurona,
  murcielago: HeroEco,
  pez: HeroPulpo,
  gato: HeroGatoCuerpo,
  perro: HeroLobo,
  huella: HeroHueso,
  arana: HeroTelarana,
  serpiente: HeroSerpienteEnrollada,
  buho: HeroBuhoVuela,
  espacio: HeroCohete,
  tierra: HeroMontana,
  corazon: HeroPulso,
  comida: HeroHamburguesa,
  tecnologia: HeroRobot,
  planta: HeroArbol,
  atomo: HeroGota,
  deporte: HeroTrofeo,
  musica: HeroNota,
  dinero: HeroBillete,
  corona: HeroCastillo,
  fantasma: HeroCalavera,
  lupa: HeroBombilla,
};

export { HeroToroCarga, HeroRaton, HeroLengua, HeroQueso, HeroCopo, HeroMiel, HeroBanana, HeroNido, MRayo };

// Temas nuevos de animales (se suman al registro de temas.tsx).
export const TEMAS_NUEVOS = {
  toro: { id: "toro", Hero: HeroToro, Alt: HeroToroCarga, Fondo: FONDOS.toro, acento1: "#ff4d5a", acento2: "#ffd23f", silueta: false },
  elefante: { id: "elefante", Hero: HeroElefante, Alt: HeroRaton, Fondo: FONDOS.elefante, acento1: "#4dd8ff", acento2: "#8e9cff", silueta: false },
  camaleon: { id: "camaleon", Hero: HeroCamaleon, Alt: HeroLengua, Fondo: FONDOS.camaleon, acento1: "#7dff9b", acento2: "#ffd23f", silueta: false },
  raton: { id: "raton", Hero: HeroRaton, Alt: HeroQueso, Fondo: FONDOS.raton, acento1: "#8e9cff", acento2: "#ffd23f", silueta: false },
  pinguino: { id: "pinguino", Hero: HeroPinguino, Alt: HeroCopo, Fondo: FONDOS.pinguino, acento1: "#4dd8ff", acento2: "#ffffff", silueta: false },
  oso: { id: "oso", Hero: HeroOso, Alt: HeroMiel, Fondo: FONDOS.oso, acento1: "#c98a4b", acento2: "#ffd23f", silueta: false },
  mono: { id: "mono", Hero: HeroMono, Alt: HeroBanana, Fondo: FONDOS.mono, acento1: "#8e9cff", acento2: "#ffd23f", silueta: false },
  ave: { id: "ave", Hero: HeroAvestruz, Alt: HeroNido, Fondo: FONDOS.ave, acento1: "#ffd23f", acento2: "#7dff9b", silueta: false },
};


// ---------- variantes adicionales (Alt2) para mas variedad ----------
const SP_CEREBRO2: Spot[] = [[60, 70], [160, 70], [110, 120], [110, 170]];
const HeroCerebro2: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${2 * Math.sin(t * 2.4)} 110 100)`}>
      <path d="M108 30 C92 12 58 12 44 34 C22 32 8 56 18 78 C2 96 10 126 32 134 C34 162 64 178 88 166 C98 176 108 172 108 158 Z" fill="#ffd23f" stroke="#e59b00" strokeWidth="8" strokeLinejoin="round" />
      <path d="M112 30 C128 12 162 12 176 34 C198 32 212 56 202 78 C218 96 210 126 188 134 C186 162 156 178 132 166 C122 176 112 172 112 158 Z" fill="#ffd23f" stroke="#e59b00" strokeWidth="8" strokeLinejoin="round" />
      <path d="M100 60 L120 80 L104 96 L124 116 L108 132" fill="none" stroke="#ff4d5a" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      {[0,1,2].map((i) => {
        const ph = (t * 0.9 + i * 0.33) % 1;
        return <circle key={i} cx={170 - ph * 40} cy={60 + i * 30 - ph * 20} r={8} fill="#4dd8ff" opacity={1 - ph} />;
      })}
      <Spots pts={SP_CEREBRO2} lit={lit} colors={nodeColors} r={11} />
    </g>
  </HeroBox>
);

const SP_SOL: Spot[] = [[110, 100], [60, 60], [160, 60], [60, 140], [160, 140]];
const HeroSol: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`rotate(${t * 12} 110 100)`}>
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        const r1 = 52, r2 = 88 + 12 * Math.abs(Math.sin(t * 4 + i));
        return <line key={i} x1={110 + Math.cos(a) * r1} y1={100 + Math.sin(a) * r1} x2={110 + Math.cos(a) * r2} y2={100 + Math.sin(a) * r2} stroke="#ffd23f" strokeWidth="10" strokeLinecap="round" />;
      })}
      <circle cx="110" cy="100" r="52" fill="#ffd23f" stroke="#e59b00" strokeWidth="8" />
      <circle cx="110" cy="100" r="38" fill="#ffdf7a" stroke="#e59b00" strokeWidth="6" />
      <circle cx="96" cy="92" r="6" fill="#a3680a" /><circle cx="124" cy="92" r="6" fill="#a3680a" />
      <path d="M96 112 Q110 124 124 112" stroke="#a3680a" strokeWidth="6" fill="none" strokeLinecap="round" />
      <Spots pts={SP_SOL} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_CORAZON2: Spot[] = [[70, 70], [150, 70], [110, 110], [110, 148]];
const HeroCorazon2: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(110 104) scale(${1 + 0.07 * Math.sin(t * 6)}) translate(-110 -104)`}>
      <path d="M110 172 C 40 126 18 94 18 66 C 18 38 42 24 66 30 C 84 34 100 46 110 62 C 120 46 136 34 154 30 C 178 24 202 38 202 66 C 202 94 180 126 110 172 Z" fill="#ff4d5a" stroke="#a8232f" strokeWidth="8" strokeLinejoin="round" />
      <polyline points="30,104 62,104 76,78 92,132 108,90 122,112 186,112" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" opacity="0.85" />
      <Spots pts={SP_CORAZON2} lit={lit} colors={nodeColors} r={11} />
    </g>
  </HeroBox>
);

const SP_COMIDA2: Spot[] = [[80, 90], [140, 90], [110, 130], [110, 50]];
const HeroComida2: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${4 * Math.sin(t * 3)})`}>
      <ellipse cx="110" cy="150" rx="70" ry="22" fill="#c98a4b" stroke="#7a4d1f" strokeWidth="7" />
      <path d="M40 140 C40 100 70 70 110 70 C150 70 180 100 180 140 Z" fill="#f2f5ff" stroke="#8e9cff" strokeWidth="8" strokeLinejoin="round" />
      {[0,1,2].map((i) => {
        const ph = (t * 0.7 + i * 0.33) % 1;
        return <ellipse key={i} cx={70 + i * 34} cy={50 - ph * 40} rx={12} ry={8} fill="#ffffff" opacity={1 - ph} />;
      })}
      <circle cx="92" cy="108" r="10" fill="#ff4d5a" /><circle cx="128" cy="112" r="10" fill="#7dff9b" />
      <Spots pts={SP_COMIDA2} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

const SP_TEC2: Spot[] = [[92, 82], [128, 82], [110, 126], [110, 56]];
const HeroTec2: React.FC<HeroProps> = ({ x, y, size = 460, dim, glow, glowColor, lit, nodeColors, scale, rotate, opacity, t = 0 }) => (
  <HeroBox x={x} y={y} size={size} dim={dim} glow={glow} glowColor={glowColor} scale={scale} rotate={rotate} opacity={opacity}>
    <g transform={`translate(0 ${4 * Math.sin(t * 3)})`}>
      <rect x="52" y="40" width="116" height="120" rx="18" fill="#e8ecff" stroke="#7f8bd6" strokeWidth="8" />
      <rect x="70" y="60" width="80" height="50" rx="10" fill="#151b54" stroke="#34409a" strokeWidth="5" />
      {[0,1,2,3].map((i) => {
        const ph = (t * 0.6 + i * 0.25) % 1;
        return <rect key={i} x={78 + i * 16} y={68 + ph * 30} width="8" height="14" fill="#4dd8ff" opacity={1 - ph} />;
      })}
      <circle cx="92" cy="132" r="8" fill="#ffd23f" /><circle cx="110" cy="132" r="8" fill="#7dff9b" /><circle cx="128" cy="132" r="8" fill="#ff4d5a" />
      <Spots pts={SP_TEC2} lit={lit} colors={nodeColors} r={10} />
    </g>
  </HeroBox>
);

export const ALT2S: Record<string, React.FC<HeroProps>> = {
  cerebro: HeroCerebro2,
  espacio: HeroSol,
  corazon: HeroCorazon2,
  comida: HeroComida2,
  tecnologia: HeroTec2,
};
