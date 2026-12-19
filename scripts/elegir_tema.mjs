import { readFileSync } from "node:fs";

const temas = JSON.parse(readFileSync("datos/temas.json", "utf8"));
const usados = JSON.parse(readFileSync("datos/temas_usados.json", "utf8"));
const usadosSet = new Set((usados.usados || []).map((u) => u.id));
const disponibles = temas.filter((t) => !usadosSet.has(t.id));

const cantidad = parseInt(process.argv[2] || "1", 10);
if (disponibles.length === 0) {
  console.error("No quedan temas sin usar en datos/temas.json. Agrega temas nuevos.");
  process.exit(1);
}
const elegidos = [];
const categorias = new Set();
for (const t of disponibles) {
  if (elegidos.length >= cantidad) break;
  if (categorias.has(t.categoria) && disponibles.length > cantidad * 2) continue;
  elegidos.push(t);
  categorias.add(t.categoria);
}
if (elegidos.length < cantidad) {
  for (const t of disponibles) {
    if (elegidos.length >= cantidad) break;
    if (elegidos.find((e) => e.id === t.id)) continue;
    elegidos.push(t);
  }
}

// Los temas se marcan como usados en pipeline.mjs solo cuando el video sale bien.
console.log(JSON.stringify(elegidos));
