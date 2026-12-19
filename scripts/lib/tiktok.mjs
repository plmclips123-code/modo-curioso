// Subida de videos a TikTok via Content Posting API (Direct Post).
// Usa FILE_UPLOAD (bytes locales), asi no se necesita verificar un dominio.
// Requiere los secrets: TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, TIKTOK_REFRESH_TOKEN.
// El refresh token se rota en cada uso: se intenta guardar el nuevo en GitHub Secrets
// con GH_PAT (PAT con scope repo). Si no se puede, se avisa para actualizarlo a mano.

import { readFileSync, statSync } from "node:fs";

const BASE = "https://open.tiktokapis.com";

function env(name) {
  return (process.env[name] || "").trim();
}

async function persistirRefreshToken(nuevoToken) {
  const pat = env("GH_PAT") || env("GITHUB_TOKEN");
  const owner = env("GITHUB_REPOSITORY_OWNER") || "plmclips123-code";
  const repo = env("GITHUB_REPOSITORY_NAME") || "modo-curioso";
  if (!pat) {
    console.warn("No hay GH_PAT/GITHUB_TOKEN para actualizar TIKTOK_REFRESH_TOKEN. Actualizalo manualmente. Token nuevo (parcial):", nuevoToken.slice(0, 6) + "..." + nuevoToken.slice(-4));
    return;
  }
  try {
    const keyRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/actions/secrets/public-key`, {
      headers: { Authorization: `Bearer ${pat}`, "User-Agent": "modo-curioso", Accept: "application/vnd.github+json" },
    });
    const keyData = await keyRes.json();
    if (!keyData.key || !keyData.key_id) throw new Error("No se pudo obtener la clave publica: " + JSON.stringify(keyData));

    const { createRequire } = await import("node:module");
    const require = createRequire(import.meta.url);
    const sodium = require("libsodium-wrappers");
    await sodium.ready;
    const msgBytes = sodium.from_string(nuevoToken);
    const keyBytes = sodium.from_base64(keyData.key, sodium.base64_variants.ORIGINAL);
    const cipher = sodium.crypto_box_seal(msgBytes, keyBytes);
    const encrypted = sodium.to_base64(cipher, sodium.base64_variants.ORIGINAL);

    const putRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/actions/secrets/TIKTOK_REFRESH_TOKEN`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${pat}`, "Content-Type": "application/json", "User-Agent": "modo-curioso", Accept: "application/vnd.github+json" },
      body: JSON.stringify({ encrypted_value: encrypted, key_id: keyData.key_id }),
    });
    if (!putRes.ok) {
      const txt = await putRes.text();
      throw new Error(`HTTP ${putRes.status}: ${txt}`);
    }
    console.log("TIKTOK_REFRESH_TOKEN actualizado en GitHub Secrets.");
  } catch (e) {
    console.warn("No se pudo actualizar TIKTOK_REFRESH_TOKEN automaticamente:", e?.message || e);
    console.warn("Actualizalo manualmente en GitHub Secrets. Token nuevo (parcial):", nuevoToken.slice(0, 6) + "..." + nuevoToken.slice(-4));
  }
}

async function obtenerAccessToken() {
  const clientKey = env("TIKTOK_CLIENT_KEY");
  const clientSecret = env("TIKTOK_CLIENT_SECRET");
  const refresh = env("TIKTOK_REFRESH_TOKEN");
  if (!clientKey || !clientSecret || !refresh) throw new Error("Faltan TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET o TIKTOK_REFRESH_TOKEN");

  const res = await fetch(`${BASE}/v2/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      grant_type: "refresh_token",
      refresh_token: refresh,
    }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error("TikTok refresh: " + JSON.stringify(data));

  const nuevoRefresh = data.refresh_token;
  if (nuevoRefresh && nuevoRefresh !== refresh) {
    await persistirRefreshToken(nuevoRefresh);
  }
  return data.access_token;
}

export async function subirTikTok(videoPath, caption, modo) {
  const token = await obtenerAccessToken();

  // 1) Consultar info del creador (obligatorio antes de postear)
  const ciRes = await fetch(`${BASE}/v2/post/publish/creator_info/query/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({}),
  });
  const ciData = await ciRes.json();
  if (ciData?.error?.code && ciData.error.code !== "ok") {
    throw new Error("TikTok creator_info: " + JSON.stringify(ciData));
  }
  const opciones = ciData?.data?.privacy_level_options || [];
  let privacidad = "SELF_ONLY";
  if (modo === "publicar" && opciones.includes("PUBLIC_TO_EVERYONE")) {
    privacidad = "PUBLIC_TO_EVERYONE";
  } else if (opciones.length) {
    privacidad = opciones.includes("SELF_ONLY") ? "SELF_ONLY" : opciones[0];
  }
  if (!opciones.includes(privacidad)) privacidad = opciones[0] || "SELF_ONLY";

  // 2) Plan de chunks (FILE_UPLOAD)
  const size = statSync(videoPath).size;
  let chunkSize;
  let chunkCount;
  if (size <= 64 * 1024 * 1024) {
    chunkSize = size;
    chunkCount = 1;
  } else {
    chunkSize = 10 * 1024 * 1024;
    chunkCount = Math.floor(size / chunkSize);
    if (chunkCount < 1) { chunkSize = size; chunkCount = 1; }
  }

  // 3) Inicializar el post
  const initRes = await fetch(`${BASE}/v2/post/publish/video/init/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({
      post_info: {
        title: (caption || "").slice(0, 2200),
        privacy_level: privacidad,
        disable_duet: false,
        disable_comment: false,
        disable_stitch: false,
        brand_content_toggle: false,
        brand_organic_toggle: false,
      },
      source_info: {
        source: "FILE_UPLOAD",
        video_size: size,
        chunk_size: chunkSize,
        total_chunk_count: chunkCount,
      },
    }),
  });
  const initData = await initRes.json();
  if (initData?.error?.code && initData.error.code !== "ok") {
    throw new Error("TikTok init: " + JSON.stringify(initData));
  }
  const publishId = initData?.data?.publish_id;
  const uploadUrl = initData?.data?.upload_url;
  if (!publishId || !uploadUrl) throw new Error("TikTok init sin publish_id/upload_url: " + JSON.stringify(initData));

  // 4) Subir los chunks en orden
  const buf = readFileSync(videoPath);
  let offset = 0;
  for (let i = 0; i < chunkCount; i++) {
    const isLast = i === chunkCount - 1;
    const start = offset;
    const end = isLast ? size - 1 : offset + chunkSize - 1;
    const chunk = buf.subarray(start, end + 1);
    const putRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "video/mp4",
        "Content-Length": String(chunk.length),
        "Content-Range": `bytes ${start}-${end}/${size}`,
      },
      body: chunk,
    });
    if (!putRes.ok) {
      const txt = await putRes.text();
      throw new Error(`TikTok upload chunk ${i + 1}/${chunkCount}: HTTP ${putRes.status} ${txt}`);
    }
    offset = end + 1;
  }

  // 5) Esperar a que se publique
  let status = "";
  let failReason = "";
  for (let i = 0; i < 120; i++) {
    const stRes = await fetch(`${BASE}/v2/post/publish/status/fetch/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify({ publish_id: publishId }),
    });
    const stData = await stRes.json();
    status = stData?.data?.status || status;
    failReason = stData?.data?.fail_reason || failReason;
    if (status === "PUBLISH_COMPLETE") break;
    if (status === "FAILED") throw new Error("TikTok publicacion fallida: " + (failReason || JSON.stringify(stData)));
    await new Promise((r) => setTimeout(r, 5000));
  }
  if (status !== "PUBLISH_COMPLETE") {
    throw new Error("TikTok: no termino de publicar (estado: " + (status || "desconocido") + ")");
  }

  return publishId;
}