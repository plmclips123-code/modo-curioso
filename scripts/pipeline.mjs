import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { enviarAviso } from "./lib/mail.mjs";

const count = parseInt(process.argv[2] || "2", 10);
const modo = process.argv[3] || "borrador";

function detalleError(e) {
  const stderr = e?.stderr ? e.stderr.toString().trim() : "";
  const stdout = e?.stdout ? e.stdout.toString().trim() : "";
  return [stderr, stdout, e?.message || String(e)]
    .filter(Boolean)
    .join("\n")
    .slice(-3000);
}

const fallos = [];

try {
  const out = execFileSync("node", ["scripts/elegir_tema.mjs", String(count)], { encoding: "utf8" });
  const temas = JSON.parse(out.trim());
  console.log("Temas:", temas.map((t) => t.tema).join(" | "));

  for (const t of temas) {
    try {
      const folder = execFileSync("node", ["scripts/guion.mjs", t.tema, "output", t.categoria], { encoding: "utf8" }).trim();
      console.log("Guion:", folder);
      execFileSync("node", ["scripts/voz.mjs", folder], { stdio: "inherit" });
      execFileSync("node", ["scripts/render.mjs", folder], { stdio: "inherit" });
      execFileSync("node", ["scripts/subir.mjs", folder, modo], { stdio: "inherit" });
    } catch (e) {
      const detalle = detalleError(e);
      console.error("Fallo en", t.tema, detalle);
      fallos.push(`${t.tema}:\n${detalle}`);
    }
  }
} catch (e) {
  const detalle = detalleError(e);
  console.error("Fallo general:", detalle);
  fallos.push(`General:\n${detalle}`);
}

if (fallos.length > 0) {
  const cuerpo = `Modo: ${modo}\nFallos:\n${fallos.join("\n\n")}`;
  try { writeFileSync("datos/ultimo_error.txt", cuerpo + "\n"); } catch {}
  try { await enviarAviso("Error al generar el video", cuerpo); } catch (e) { console.error("No se pudo enviar el mail:", e?.message || e); }
  process.exit(1);
}
