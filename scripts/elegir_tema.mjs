import { readFileSync, writeFileSync } from "node:fs";

const temas = JSON.parse(readFileSync("datos/temas.json", "utf8"));
const usados = JSON.parse(readFileSync("datos/temas_usados.json", "utf8"));
const usadosSet = new Set(usados.usados.map((u) => u.id));
const disponibles = temas.filter((t) => !usadosSet.has(t.id));

const cantidad = parseInt(process.argv[2] || "1", 10);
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

for (const t of elegidos) usados.usados.push({ id: t.id, fecha: new Date().toISOString() });
writeFileSync("datos/temas_usados.json", JSON.stringify(usados, null, 2) + "\n");

console.log(JSON.stringify(elegidos));
