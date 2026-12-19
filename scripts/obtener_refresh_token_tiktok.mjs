// Obtiene el TIKTOK_REFRESH_TOKEN para TikTok.
// Uso:
//   node scripts/obtener_refresh_token_tiktok.mjs <client_key> <client_secret>
// o con las variables TIKTOK_CLIENT_KEY y TIKTOK_CLIENT_SECRET en el entorno.
//
// Requiere que en la app de TikTok for Developers tengas registrado como
// "Redirect URI": http://localhost:53682/oauth2callback
// (agregalo en la configuracion de Login Kit de la app).
// Scopes necesarios: video.publish (y user.info.basic).

import http from "node:http";

const clientKey = process.argv[2] || process.env.TIKTOK_CLIENT_KEY;
const clientSecret = process.argv[3] || process.env.TIKTOK_CLIENT_SECRET;

if (!clientKey || !clientSecret) {
  console.error("Falta el client key o el client secret.");
  console.error("Uso: node scripts/obtener_refresh_token_tiktok.mjs <client_key> <client_secret>");
  process.exit(1);
}

const PORT = 53682;
const redirectUri = `http://localhost:${PORT}/oauth2callback`;
const scope = "video.publish,user.info.basic";

const authUrl =
  "https://www.tiktok.com/v2/auth/authorize/" +
  "?client_key=" + encodeURIComponent(clientKey) +
  "&scope=" + encodeURIComponent(scope) +
  "&response_type=code" +
  "&redirect_uri=" + encodeURIComponent(redirectUri) +
  "&state=modo-curioso";

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, `http://localhost:${PORT}`);
    if (u.pathname !== "/oauth2callback") {
      res.writeHead(404).end("Not found");
      return;
    }
    const code = u.searchParams.get("code");
    const error = u.searchParams.get("error");
    if (error) throw new Error(`TikTok devolvio: ${error} ${u.searchParams.get("error_description") || ""}`);
    if (!code) throw new Error("No llego el codigo de autorizacion");

    const tokenRes = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      }),
    });
    const data = await tokenRes.json();
    if (!data.access_token) throw new Error("TikTok no devolvio access token: " + JSON.stringify(data));

    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end("<h2>Listo. Volve a la terminal y copia el refresh token.</h2>");
    console.log("\n================ COPIA ESTO ================");
    console.log(data.refresh_token);
    console.log("============================================\n");
    console.log("Guardalo en GitHub como secret TIKTOK_REFRESH_TOKEN.");
    console.log("open_id:", data.open_id);
  } catch (e) {
    res.writeHead(500).end("Error: " + e.message);
    console.error("\nError:", e.message);
  } finally {
    setTimeout(() => server.close(), 500);
  }
});

server.on("error", (e) => {
  if (e.code === "EADDRINUSE") {
    console.error(`El puerto ${PORT} ya esta ocupado. Cierra otra ventana que este corriendo este script y proba de nuevo.`);
  } else {
    console.error("Error:", e.message);
  }
  process.exit(1);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("\n1) Abri este link en el navegador con la cuenta del canal:");
  console.log("\n" + authUrl + "\n");
  console.log("2) Acepta los permisos. El refresh token va a aparecer aca abajo.\n");
});