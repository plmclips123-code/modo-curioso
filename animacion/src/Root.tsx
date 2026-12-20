import { Composition } from "remotion";
import { z } from "zod";
import { Short } from "./Short";

const SceneSchema = z.object({
  id: z.string(),
  type: z.enum(["title", "brain", "regions", "scan", "timeline", "bars", "myth", "data", "steps", "compare", "cta"]),
  duration: z.number().positive(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  lines: z.array(z.string()).optional(),
  caption: z.string().optional(),
});

const PropsSchema = z.object({
  scenes: z.array(SceneSchema),
  images: z.array(z.string()).optional(),
});

const sampleScenes = [
  { id: "s1", type: "title" as const, duration: 5, title: "USAS SOLO EL 10% DE TU CEREBRO", subtitle: "MENTIRA", caption: "Usas solo el diez por ciento de tu cerebro. Mentira." },
  { id: "s2", type: "myth" as const, duration: 9, title: "EL MITO DE SIEMPRE", lines: ["SOLO USAS EL 10%", "USAS TODO EL CEREBRO"], caption: "No usas solo el diez por ciento. Usas todo el cerebro." },
  { id: "s3", type: "data" as const, duration: 9, title: "TU CEREBRO", lines: ["2%", "ESO PESA TU CEREBRO", "Y GASTA EL 20% DE TU ENERGIA"], caption: "Tu cerebro pesa el dos por ciento y gasta el veinte de tu energia." },
  { id: "s4", type: "steps" as const, duration: 9, title: "COMO LO SABEMOS", lines: ["RESONANCIAS", "ACTIVIDAD EN TODO", "HASTA DORMIDO"], caption: "Las resonancias muestran actividad en todo el cerebro. Hasta dormido." },
  { id: "s5", type: "compare" as const, duration: 8, title: "MITO VS REALIDAD", lines: ["10% APAGADO", "100% ACTIVO"], caption: "El mito dice diez por ciento. La realidad dice cien por ciento." },
  { id: "s6", type: "cta" as const, duration: 4, title: "SEGUI EN MODO CURIOSO", subtitle: "UN DATO NUEVO CADA DIA", caption: "Segui en Modo Curioso. Un dato nuevo cada dia." },
];

export const RemotionRoot = () => {
  return (
    <Composition
      id="Short"
      component={Short}
      durationInFrames={1500}
      fps={30}
      width={1080}
      height={1920}
      schema={PropsSchema}
      defaultProps={{ scenes: sampleScenes }}
      calculateMetadata={({ props }) => {
        const total = props.scenes.reduce((a, s) => a + s.duration, 0);
        return { durationInFrames: Math.ceil(total * 30) };
      }}
    />
  );
};
