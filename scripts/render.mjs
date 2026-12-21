import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, join } from "node:path";
import os from "node:os";

const folder = process.argv[2];
if (!folder) { console.error("Uso: node scripts/render.mjs <carpeta>"); process.exit(1); }
const absFolder = resolve(folder);
const guion = JSON.parse(readFileSync(join(absFolder, "guion.json"), "utf8"));

const animDir = resolve("animacion");
const publicDir = join(animDir, "public");

// Copiar imagenes del tema a public/ para que Remotion las pueda mostrar.
const images = [];
const imgDir = join(absFolder, "imagenes");
const tmpName = `render-${Date.now()}`;
let tmpPublic = null;
if (existsSync(imgDir)) {
  const files = readdirSync(imgDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
  if (files.length > 0) {
    tmpPublic = join(publicDir, tmpName);
    mkdirSync(tmpPublic, { recursive: true });
    for (const f of files) {
      copyFileSync(join(imgDir, f), join(tmpPublic, f));
      images.push(`${tmpName}/${f}`);
    }
  }
}

// Tiempos por palabra (edge-tts) para sincronizar acciones y subtitulos.
let timings = [];
const tiemposPath = join(absFolder, "tiempos.json");
if (existsSync(tiemposPath)) {
  try { timings = JSON.parse(readFileSync(tiemposPath, "utf8")); } catch {}
}

// El tema define el dibujo animado propio de cada video (cerebro, murcielago, pez, espacio, etc.).
const props = { scenes: guion.escenas, images, timings, tema: guion.tema || "" };
const propsPath = join(absFolder, "props.json");
writeFileSync(propsPath, JSON.stringify(props));

const outSilent = join(absFolder, "video_silencio.mp4");
const cli = join(animDir, "node_modules", "@remotion", "cli", "remotion-cli.js");
if (!existsSync(cli)) throw new Error("Falta Remotion en animacion/node_modules (ejecuta npm install en animacion)");

// Si falta la musica o algun efecto de sonido, se vuelven a generar (son propios, ver crear_audio.mjs).
const audioFiles = ["musica.wav", "pop.wav", "whoosh.wav", "impacto.wav", "ding.wav", "buzz.wav"];
if (!audioFiles.every((f) => existsSync(join(publicDir, "audio", f)))) {
  execFileSync("node", [resolve("scripts", "crear_audio.mjs")], { stdio: "inherit" });
}

const cpus = typeof os.availableParallelism === "function" ? os.availableParallelism() : os.cpus().length;
const concurrencia = Math.max(1, Math.min(4, cpus));

try {
  execFileSync(
    "node",
    [cli, "render", "src/index.ts", "Short", outSilent, `--props=${propsPath}`, `--concurrency=${concurrencia}`],
    { stdio: "inherit", cwd: animDir }
  );
} finally {
  if (tmpPublic) { try { rmSync(tmpPublic, { recursive: true, force: true }); } catch {} }
}

// Mezcla la voz con la musica y los efectos que ya trae el video de Remotion.
// La voz queda al volumen original; la musica y los efectos van muy bajos.
let tieneAudio = false;
try {
  const out = execFileSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", outSilent], { encoding: "utf8" });
  tieneAudio = out.trim().length > 0;
} catch {}

if (tieneAudio) {
  execFileSync(
    "ffmpeg",
    [
      "-y", "-i", outSilent, "-i", join(absFolder, "voz.wav"),
      "-filter_complex", "[0:a:0]aresample=48000[a0];[1:a:0]aresample=48000[a1];[a0][a1]amix=inputs=2:duration=longest:normalize=0[a]",
      "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", join(absFolder, "video.mp4"),
    ],
    { stdio: "inherit" }
  );
} else {
  execFileSync(
    "ffmpeg",
    ["-y", "-i", outSilent, "-i", join(absFolder, "voz.wav"), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", join(absFolder, "video.mp4")],
    { stdio: "inherit" }
  );
}
console.log("OK", join(absFolder, "video.mp4"));
