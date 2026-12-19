import { readFileSync } from "node:fs";
import { subirYouTube } from "./lib/youtube.mjs";
import { subirInstagram } from "./lib/instagram.mjs";
import { subirRelease, borrarRelease } from "./lib/storage.mjs";
import { enviarAviso } from "./lib/mail.mjs";

const folder = process.argv[2];
const modo = process.argv[3] || "borrador";
if (!folder) { console.error("Uso: node scripts/subir.mjs <carpeta> <borrador|publicar>"); process.exit(1); }

const meta = JSON.parse(readFileSync(`${folder}/meta.json`, "utf8"));
const videoPath = `${folder}/video.mp4`;
const titulo = meta.titulo || meta.tema;

let releaseId = null;
try {
  const rel = await subirRelease(videoPath, "video.mp4");
  releaseId = rel.releaseId;

  const ytId = await subirYouTube(videoPath, { titulo, tema: meta.tema }, modo);
  console.log("YouTube:", ytId);

  let igId = null;
  if (modo === "publicar") {
    igId = await subirInstagram(rel.url, `${titulo}. ${meta.tema} #Shorts #ModoCurioso`);
    console.log("Instagram:", igId);
  }

  await borrarRelease(releaseId);
  releaseId = null;

  await enviarAviso(
    "Se ha publicado el video",
    `Tema: ${meta.tema}\nTitulo: ${titulo}\nYouTube ID: ${ytId}\nInstagram ID: ${igId || "(borrador, no publicado)"}\nModo: ${modo}`
  );
  console.log("OK");
} catch (err) {
  console.error(err);
  if (releaseId) await borrarRelease(releaseId).catch(() => {});
  await enviarAviso(
    "Error al publicar el video",
    `Tema: ${meta.tema}\nError: ${err?.message || err}\nModo: ${modo}`
  );
  process.exit(1);
}
