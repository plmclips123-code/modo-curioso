import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { sintetizarVoz } from "./lib/tts.mjs";

const folder = process.argv[2];
if (!folder) { console.error("Uso: node scripts/voz.mjs <carpeta>"); process.exit(1); }
const guion = JSON.parse(readFileSync(`${folder}/guion.json`, "utf8"));

const Pausa = 0.25;
const tiempos = [];
const concatList = [];

for (const escena of guion.escenas) {
  const texto = escena.caption || escena.title || "";
  if (!texto) { tiempos.push({ id: escena.id, duracionAudioSeg: 1, boundaries: [] }); continue; }
  const wav = `${folder}/voz_${escena.id}.wav`;
  const boundaries = await sintetizarVoz(texto, wav);
  const ultimo = boundaries.length ? boundaries[boundaries.length - 1] : null;
  const durAudio = ultimo ? (ultimo.offsetMs + ultimo.duracionMs) / 1000 + 0.15 : 2;
  escena.duration = Math.max(3, Math.round((durAudio + Pausa) * 10) / 10);
  tiempos.push({ id: escena.id, duracionAudioSeg: durAudio, boundaries });
  concatList.push(wav);
}

writeFileSync(`${folder}/guion.json`, JSON.stringify(guion, null, 2));
writeFileSync(`${folder}/tiempos.json`, JSON.stringify(tiempos, null, 2));

const listFile = `${folder}/concat.txt`;
let content = "";
for (const w of concatList) content += `file '${resolve(w).replace(/\\/g, "/").replace(/'/g, "'\\''")}'\n`;
writeFileSync(listFile, content);
execFileSync("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", listFile, "-c:a", "pcm_s16le", `${folder}/voz.wav`], { stdio: "inherit" });

console.log("OK", folder);
