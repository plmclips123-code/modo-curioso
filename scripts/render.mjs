import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const folder = process.argv[2];
if (!folder) { console.error("Uso: node scripts/render.mjs <carpeta>"); process.exit(1); }
const guion = JSON.parse(readFileSync(`${folder}/guion.json`, "utf8"));

const props = { scenes: guion.escenas };
writeFileSync(`${folder}/props.json`, JSON.stringify(props));

const outSilent = `${folder}/video_silencio.mp4`;
execFileSync("npx", ["remotion", "render", "animacion/src/index.ts", "Short", outSilent, `--props=${folder}/props.json`], {
  stdio: "inherit",
  cwd: process.cwd(),
});

execFileSync("ffmpeg", ["-y", "-i", outSilent, "-i", `${folder}/voz.wav`, "-c:v", "copy", "-c:a", "aac", "-shortest", `${folder}/video.mp4`], { stdio: "inherit" });
console.log("OK", `${folder}/video.mp4`);
