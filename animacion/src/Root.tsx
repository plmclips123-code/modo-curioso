import { Composition } from "remotion";
import { z } from "zod";
import { Short } from "./Short";

const SceneSchema = z.object({
  id: z.string(),
  type: z.enum(["title", "brain", "regions", "scan", "timeline", "bars", "cta"]),
  duration: z.number().positive(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  lines: z.array(z.string()).optional(),
  caption: z.string().optional(),
});

const PropsSchema = z.object({
  scenes: z.array(SceneSchema),
});

const sampleScenes = [
  { id: "s1", type: "title" as const, duration: 6, title: "USAS SOLO EL 10% DE TU CEREBRO", subtitle: "MENTIRA", caption: "Usas solo el diez por ciento de tu cerebro. Mentira." },
  { id: "s2", type: "regions" as const, duration: 10, title: "SI TE FALTARA EL 90%", lines: ["90% APAGADO", "NO PODRIAS CAMINAR", "NI RESPIRAR"], caption: "Si te faltara el noventa por ciento, no podrias caminar ni respirar." },
  { id: "s3", type: "scan" as const, duration: 11, title: "RESONANCIA MAGNETICA", lines: ["ACTIVIDAD 100%", "TODO EL CEREBRO TRABAJA", "HASTA DORMIDO"], caption: "La resonancia muestra actividad en todo el cerebro. Incluso dormido." },
  { id: "s4", type: "timeline" as const, duration: 9, title: "EL MITO TIENE +100 ANOS", lines: ["NUNCA SE COMPROBO", "SIN NINGUNA PRUEBA"], caption: "El mito tiene mas de cien anos. Nunca se comprobo." },
  { id: "s5", type: "bars" as const, duration: 8, title: "TU CEREBRO", lines: ["PESA 2%", "GASTA 20%"], caption: "Tu cerebro pesa el dos por ciento y gasta el veinte por ciento de tu energia." },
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
