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

const TimingSchema = z.object({
  id: z.string(),
  duracionAudioSeg: z.number().optional(),
  boundaries: z.array(z.object({ palabra: z.string(), offsetMs: z.number(), duracionMs: z.number() })).optional(),
});

const PropsSchema = z.object({
  scenes: z.array(SceneSchema),
  images: z.array(z.string()).optional(),
  timings: z.array(TimingSchema).optional(),
  tema: z.string().optional(),
});

// Guion de muestra: maximo 4 palabras visibles por escena; el caption es el subtitulo hablado.
export const sampleScenes = [
  { id: "s1", type: "title" as const, duration: 5, title: "10% DEL CEREBRO", subtitle: "MENTIRA", caption: "Usás solo el diez por ciento de tu cerebro. Mentira." },
  { id: "s2", type: "myth" as const, duration: 9, title: "MITO", subtitle: "REALIDAD", lines: ["10%", "100%"], caption: "No usás solo el diez por ciento. Usás todo el cerebro." },
  { id: "s3", type: "data" as const, duration: 9, title: "TU CEREBRO", lines: ["2%", "20%"], caption: "Tu cerebro pesa el dos por ciento y gasta el veinte de tu energía." },
  { id: "s4", type: "steps" as const, duration: 9, title: "RESONANCIAS", lines: ["TODO ACTIVO"], caption: "Las resonancias muestran actividad en todo el cerebro. Hasta dormido." },
  { id: "s5", type: "compare" as const, duration: 8, title: "10% VS 100%", caption: "El mito dice diez por ciento. La realidad dice cien por ciento." },
  { id: "s6", type: "cta" as const, duration: 4, title: "MODO CURIOSO", subtitle: "CADA DÍA", caption: "Seguí en Modo Curioso. Un dato nuevo cada día." },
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
        return { durationInFrames: Math.max(1, Math.ceil(total * 30)) };
      }}
    />
  );
};
