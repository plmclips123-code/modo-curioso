import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, join } from "node:path";
import os from "node:os";

const folder = process.argv[2];
if (!folder) { console.error("Uso: node scripts/render.mjs <carpeta>"); process.exit(1); }
const absFolder = resolve(folder);
const guion = JSON.parse(readFileSync(join(absFolder, "guion.json"), "utf8"));

const props = { scenes: guion.escenas };
const propsPath = join(absFolder, "props.json");
writeFileSync(propsPath, JSON.stringify(props));

const outSilent = join(absFolder, "video_silencio.mp4");
const animDir = resolve("animacion");
const cli = join(animDir, "node_modules", "@remotion", "cli", "remotion-cli.js");
if (!existsSync(cli)) throw new Error("Falta Remotion en animacion/node_modules (ejecuta npm install en animacion)");

const cpus = typeof os.availableParallelism === "function" ? os.availableParallelism() : os.cpus().length;
const concurrencia = Math.max(1, Math.min(4, cpus));

execFileSync(
  "node",
  [cli, "render", "src/index.ts", "Short", outSilent, `--props=${propsPath}`, `--concurrency=${concurrencia}`],
  { stdio: "inherit", cwd: animDir }
);

execFileSync(
  "ffmpeg",
  ["-y", "-i", outSilent, "-i", join(absFolder, "voz.wav"), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-shortest", join(absFolder, "video.mp4")],
  { stdio: "inherit" }
);
console.log("OK", join(absFolder, "video.mp4"));
