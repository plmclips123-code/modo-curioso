import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { enviarAviso } from "./lib/mail.mjs";

const count = parseInt(process.argv[2] || "2", 10);
const modo = process.argv[3] || "borrador";
const USADOS_PATH = "datos/temas_usados.json";
const ERROR_PATH = "datos/ultimo_error.txt";

function detalleError(e) {
  const stderr = e?.stderr ? e.stderr.toString().trim() : "";
  const stdout = e?.stdout ? e.stdout.toString().trim() : "";
  return [stderr, stdout, e?.message || String(e)]
    .filter(Boolean)
    .join("\n")
    .slice(-3000);
}

function correr(script, args) {
  const r = spawnSync(process.execPath, [script, ...args], {
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
  });
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  if (r.error) throw r.error;
  if (r.status !== 0) {
    const e = new Error(
      `Fallo ${script} (codigo ${r.status}${r.signal ? ", senal " + r.signal : ""})`
    );
    e.stderr = r.stderr;
    e.stdout = r.stdout;
    throw e;
  }
  return (r.stdout || "").trim();
}

function marcarUsado(id) {
  let data = { usados: [] };
  try {
    data = JSON.parse(readFileSync(USADOS_PATH, "utf8"));
  } catch {}
  if (!Array.isArray(data.usados)) data.usados = [];
  if (!data.usados.find((u) => u.id === id)) {
    data.usados.push({ id, fecha: new Date().toISOString() });
  }
  writeFileSync(USADOS_PATH, JSON.stringify(data, null, 2) + "\n");
}

const fallos = [];
const hechos = [];

try {
  const out = correr("scripts/elegir_tema.mjs", [String(count)]);
  const temas = JSON.parse(out.split("\n").filter(Boolean).pop());
  console.log("Temas:", temas.map((t) => t.tema).join(" | "));

  for (const t of temas) {
    try {
      const folder = correr("scripts/guion.mjs", [t.tema, "output", t.categoria || ""])
        .split("\n")
        .filter(Boolean)
        .pop();
      console.log("Guion:", folder);
      correr("scripts/voz.mjs", [folder]);
      correr("scripts/imagenes.mjs", [folder]);
      correr("scripts/render.mjs", [folder]);
      correr("scripts/subir.mjs", [folder, modo]);
      marcarUsado(t.id);
      hechos.push(t.tema);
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
  const cuerpo = `Modo: ${modo}\nHechos: ${hechos.length ? hechos.join(" | ") : "(ninguno)"}\nFallos:\n${fallos.join("\n\n")}`;
  try { writeFileSync(ERROR_PATH, cuerpo + "\n"); } catch {}
  try { await enviarAviso("Error al generar el video", cuerpo); } catch (e) { console.error("No se pudo enviar el mail:", e?.message || e); }
  process.exit(1);
} else {
  try { unlinkSync(ERROR_PATH); } catch {}
  console.log("Listo. Videos creados:", hechos.length);
}
