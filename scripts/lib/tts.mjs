import { readFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const scriptPath = join(dirname(fileURLToPath(import.meta.url)), "tts_edge.py");

function pythonCmd() {
  for (const c of ["python3", "python"]) {
    try {
      execFileSync(c, ["--version"], { stdio: "ignore" });
      return c;
    } catch {}
  }
  throw new Error("No se encontro Python (se necesita para edge-tts)");
}

export async function sintetizarVoz(texto, salidaPath) {
  const voice =
    process.env.EDGE_TTS_VOICE ||
    process.env.AZURE_SPEECH_VOICE ||
    "es-AR-ElenaNeural";

  const mp3Path = `${salidaPath}.mp3`;
  const jsonPath = `${salidaPath}.json`;

  execFileSync(
    pythonCmd(),
    [scriptPath, texto, voice, mp3Path, jsonPath],
    { stdio: "inherit" }
  );

  execFileSync(
    "ffmpeg",
    ["-y", "-i", mp3Path, "-ar", "24000", "-ac", "1", salidaPath],
    { stdio: "inherit" }
  );

  const boundaries = JSON.parse(readFileSync(jsonPath, "utf8"));

  try { unlinkSync(mp3Path); } catch {}
  try { unlinkSync(jsonPath); } catch {}

  return boundaries;
}
