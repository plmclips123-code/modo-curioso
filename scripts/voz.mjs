import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { sintetizarVoz } from "./lib/tts.mjs";

const folder = process.argv[2];
if (!folder) { console.error("Uso: node scripts/voz.mjs <carpeta>"); process.exit(1); }
const guion = JSON.parse(readFileSync(`${folder}/guion.json`, "utf8"));

// Mismo ritmo y misma voz que antes: el texto se sintetiza igual y entre escenas hay 0.25 s de pausa.
const Pausa = 0.25;

function duracionWav(path) {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
    { encoding: "utf8" }
  );
  const n = parseFloat(String(out).trim());
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function silencio(path, segundos) {
  execFileSync(
    "ffmpeg",
    ["-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", String(segundos), "-c:a", "pcm_s16le", path],
    { stdio: "ignore" }
  );
}

const tiempos = [];
const wavs = [];

for (const escena of guion.escenas) {
  const texto = escena.caption || escena.title || "";
  const wav = `${folder}/voz_${escena.id}.wav`;
  if (!texto) {
    const dur = Number(escena.duration) > 0 ? Number(escena.duration) : 3;
    silencio(wav, dur);
    escena.duration = dur;
    tiempos.push({ id: escena.id, duracionAudioSeg: dur, boundaries: [] });
    wavs.push(wav);
    continue;
  }
  const boundaries = await sintetizarVoz(texto, wav);
  // Duracion real del wav (no solo la de los boundaries): la escena dura lo que dura su audio mas la pausa.
  // Asi la voz de cada escena arranca justo cuando arranca su imagen y los subtitulos quedan sincronizados.
  const durAudio = Math.max(0.3, duracionWav(wav));
  escena.duration = Math.round((durAudio + Pausa) * 1000) / 1000;
  tiempos.push({ id: escena.id, duracionAudioSeg: durAudio, boundaries });
  wavs.push(wav);
}

writeFileSync(`${folder}/guion.json`, JSON.stringify(guion, null, 2));
writeFileSync(`${folder}/tiempos.json`, JSON.stringify(tiempos, null, 2));

// La pausa tambien va en el audio: sin esto la voz se adelantaba a la imagen escena por escena.
const pausaPath = `${folder}/pausa.wav`;
silencio(pausaPath, Pausa);
const listFile = `${folder}/concat.txt`;
const linea = (p) => `file '${resolve(p).replace(/\\/g, "/").replace(/'/g, "'\\''")}'\n`;
let content = "";
for (const w of wavs) {
  content += linea(w);
  content += linea(pausaPath);
}
writeFileSync(listFile, content);
execFileSync("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", listFile, "-c:a", "pcm_s16le", `${folder}/voz.wav`], { stdio: "inherit" });
try { unlinkSync(pausaPath); } catch {}

console.log("OK", folder);
