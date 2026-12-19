import { mkdirSync, writeFileSync } from "node:fs";
import { generarGuion } from "./lib/llm.mjs";

const tema = process.argv[2];
if (!tema) { console.error("Uso: node scripts/guion.mjs \"tema\" [outdir] [categoria]"); process.exit(1); }
const outdir = process.argv[3] || "output";
const categoria = process.argv[4] || "";
const slug = tema.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
const folder = `${outdir}/${slug}-${Date.now()}`;
mkdirSync(folder, { recursive: true });

const guion = await generarGuion(tema);
const escenas = guion.bloques.map((b) => ({
  id: b.id,
  type: b.tipo,
  duration: b.duracion,
  title: b.titulo,
  subtitle: b.subtitulo,
  lines: b.lineas,
  caption: b.caption,
}));
writeFileSync(`${folder}/guion.json`, JSON.stringify({ tema, escenas }, null, 2));
writeFileSync(`${folder}/meta.json`, JSON.stringify({
  tema,
  titulo: guion.titulo,
  duracionObjetivoSeg: guion.duracionObjetivoSeg,
  categoria,
}, null, 2));

console.log(folder);
