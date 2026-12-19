const BASE = "https://graph.facebook.com/v20.0";

export async function subirInstagram(videoUrl, caption) {
  const userId = (process.env.IG_USER_ID || "").trim();
  const token = (process.env.IG_ACCESS_TOKEN || "").trim();
  if (!userId || !token) throw new Error("Faltan IG_USER_ID o IG_ACCESS_TOKEN");

  const createRes = await fetch(`${BASE}/${userId}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      media_type: "REELS",
      video_url: videoUrl,
      caption: caption.slice(0, 2200),
      share_to_feed: true,
      access_token: token,
    }),
  });
  const createData = await createRes.json();
  if (!createData.id) throw new Error("IG contenedor: " + JSON.stringify(createData));
  const containerId = createData.id;

  let terminado = false;
  let ultimoEstado = "";
  for (let i = 0; i < 60; i++) {
    const st = await fetch(`${BASE}/${containerId}?fields=status_code&access_token=${token}`);
    const sd = await st.json();
    ultimoEstado = sd.status_code || ultimoEstado;
    if (sd.status_code === "FINISHED") { terminado = true; break; }
    if (sd.status_code === "ERROR") throw new Error("IG procesamiento: " + JSON.stringify(sd));
    await new Promise((r) => setTimeout(r, 5000));
  }
  if (!terminado) throw new Error(`IG: el video no termino de procesarse (estado: ${ultimoEstado || "desconocido"})`);

  const pubRes = await fetch(`${BASE}/${userId}/media_publish`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ creation_id: containerId, access_token: token }),
  });
  const pubData = await pubRes.json();
  if (!pubData.id) throw new Error("IG publicar: " + JSON.stringify(pubData));
  return pubData.id;
}
