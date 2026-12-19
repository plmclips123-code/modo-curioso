import { execFileSync } from "node:child_process";

const count = parseInt(process.argv[2] || "2", 10);
const modo = process.argv[3] || "borrador";

const out = execFileSync("node", ["scripts/elegir_tema.mjs", String(count)], { encoding: "utf8" });
const temas = JSON.parse(out.trim());
console.log("Temas:", temas.map((t) => t.tema).join(" | "));

for (const t of temas) {
  const folder = execFileSync("node", ["scripts/guion.mjs", t.tema, "output", t.categoria], { encoding: "utf8" }).trim();
  console.log("Guion:", folder);
  try {
    execFileSync("node", ["scripts/voz.mjs", folder], { stdio: "inherit" });
    execFileSync("node", ["scripts/render.mjs", folder], { stdio: "inherit" });
    execFileSync("node", ["scripts/subir.mjs", folder, modo], { stdio: "inherit" });
  } catch (e) {
    console.error("Fallo en", t.tema, e?.message || e);
  }
}
