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

function pistaError(err) {
  let data = "";
  try { data = err?.response?.data ? JSON.stringify(err.response.data) : ""; } catch {}
  const t = [
    err?.response?.data?.error_description,
    err?.response?.data?.error?.message,
    err?.response?.data?.error,
    err?.message,
    data,
  ].filter(Boolean).join(" ").toLowerCase();
  if (/invalid_grant|token has been expired or revoked/.test(t)) {
    return "El token de YouTube vencio o fue revocado. Genera uno nuevo con: node scripts/obtener_refresh_token.mjs <client_id> <client_secret> y actualiza el secret YT_REFRESH_TOKEN. Si la app de Google Cloud esta en modo Prueba, el token vence a los 7 dias: pasala a Produccion (Publicar app) para que no venza.";
  }
  if (/535|badcredentials|username and password not accepted|eauth/.test(t)) {
    return "Gmail rechazo el usuario o la contrasena. Revisa MAIL_USER y MAIL_APP_PASSWORD: la contrasena debe ser una 'Contrasena de aplicacion' de 16 caracteres (requiere verificacion en 2 pasos en la cuenta de Gmail).";
  }
  if (/instagram|graph\.facebook/.test(t) && /invalid|expired|error|token|permission/i.test(t)) {
    return "Instagram rechazo la publicacion. Revisa IG_USER_ID e IG_ACCESS_TOKEN (el token vence cada 60 dias y la cuenta debe ser profesional vinculada a una pagina de Facebook).";
  }
  if (/quota|dailyLimitExceeded|rateLimitExceeded/.test(t)) {
    return "Se agoto la cuota diaria de la API. Reintenta mas tarde o revisa la cuota en Google Cloud / Meta.";
  }
  return "";
}

async function avisar(asunto, cuerpo) {
  try {
    await enviarAviso(asunto, cuerpo);
  } catch (e) {
    console.error("No se pudo enviar el mail:", e?.message || e);
  }
}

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

  await avisar(
    "Se ha publicado el video",
    `Tema: ${meta.tema}\nTitulo: ${titulo}\nYouTube ID: ${ytId}\nInstagram ID: ${igId || "(borrador, no publicado)"}\nModo: ${modo}`
  );
  console.log("OK");
} catch (err) {
  const pista = pistaError(err);
  const base = String(err?.response?.data?.error_description || err?.message || err).slice(0, 1500);
  const detalle = pista ? `${base}\n\nPISTA: ${pista}` : base;
  console.error(detalle);
  if (releaseId) await borrarRelease(releaseId).catch(() => {});
  await avisar(
    "Error al publicar el video",
    `Tema: ${meta.tema}\nError: ${detalle}\nModo: ${modo}`
  );
  process.exit(1);
}
