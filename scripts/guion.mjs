import { mkdirSync, writeFileSync } from "node:fs";
import { generarGuion } from "./lib/llm.mjs";

const tema = process.argv[2];
if (!tema) { console.error("Uso: node scripts/guion.mjs \"tema\" [outdir] [categoria]"); process.exit(1); }
const outdir = process.argv[3] || "output";
const categoria = process.argv[4] || "";
const slug = tema.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
const folder = `${outdir}/${slug}-${Date.now()}`;
mkdirSync(folder, { recursive: true });

const TIPOS = ["title", "regions", "scan", "timeline", "bars", "brain", "myth", "data", "steps", "compare", "cta"];
const str = (v) => (typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim());

const guion = await generarGuion(tema);
const bloques = (Array.isArray(guion.bloques) ? guion.bloques : [])
  .filter((b) => b && typeof b === "object")
  .slice(0, 10);
if (bloques.length === 0) throw new Error("La IA devolvio un guion sin bloques");

let titulo = str(guion.titulo) || tema;
const escenas = bloques.map((b, i) => {
  const tipo = str(b.tipo).toLowerCase();
  const tituloEscena = str(b.titulo) || titulo;
  const duracion = Number(b.duracion);
  const lineas = Array.isArray(b.lineas) ? b.lineas.map(str).filter(Boolean).slice(0, 4) : [];
  return {
    id: str(b.id) || `s${i + 1}`,
    type: TIPOS.includes(tipo) ? tipo : "title",
    duration: Number.isFinite(duracion) && duracion > 0 ? Math.min(20, duracion) : 8,
    title: tituloEscena,
    subtitle: str(b.subtitulo),
    lines: lineas,
    caption: str(b.caption) || tituloEscena || tema,
  };
});

writeFileSync(`${folder}/guion.json`, JSON.stringify({ tema, escenas }, null, 2));
writeFileSync(`${folder}/meta.json`, JSON.stringify({
  tema,
  titulo,
  duracionObjetivoSeg: Number(guion.duracionObjetivoSeg) || 45,
  categoria,
}, null, 2));

console.log(folder);
