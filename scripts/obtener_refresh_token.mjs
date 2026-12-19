// Obtiene el YT_REFRESH_TOKEN para YouTube.
// Uso:
//   node scripts/obtener_refresh_token.mjs <client_id> <client_secret>
// o con las variables YT_CLIENT_ID y YT_CLIENT_SECRET en el entorno.
//
// Requiere que en Google Cloud Console el cliente OAuth tenga como
// "Authorized redirect URI": http://localhost:53682/oauth2callback
// (si el cliente es de tipo "Desktop app", no hace falta agregarlo).

import http from "node:http";
import { google } from "googleapis";

const clientId = process.argv[2] || process.env.YT_CLIENT_ID;
const clientSecret = process.argv[3] || process.env.YT_CLIENT_SECRET;

if (!clientId || !clientSecret) {
  console.error("Falta el client id o el client secret.");
  console.error("Uso: node scripts/obtener_refresh_token.mjs <client_id> <client_secret>");
  process.exit(1);
}

const PORT = 53682;
const redirectUri = `http://localhost:${PORT}/oauth2callback`;

const oauth2 = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

const url = oauth2.generateAuthUrl({
  access_type: "offline",
  prompt: "consent",
  scope: ["https://www.googleapis.com/auth/youtube.upload"],
});

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, `http://localhost:${PORT}`);
    if (u.pathname !== "/oauth2callback") {
      res.writeHead(404).end("Not found");
      return;
    }
    const code = u.searchParams.get("code");
    const error = u.searchParams.get("error");
    if (error) throw new Error(`Google devolvio: ${error}`);
    if (!code) throw new Error("No llego el codigo de autorizacion");

    const { tokens } = await oauth2.getToken(code);
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    if (tokens.refresh_token) {
      res.end("<h2>Listo. Volve a la terminal y copia el refresh token.</h2>");
      console.log("\n================ COPIA ESTO ================");
      console.log(tokens.refresh_token);
      console.log("============================================\n");
      console.log("Guardalo en GitHub como secret YT_REFRESH_TOKEN.");
    } else {
      res.end("<h2>No vino refresh token. Revisa la terminal.</h2>");
      console.error("\nGoogle no devolvio refresh token. Proba de nuevo y acepta todos los permisos.");
    }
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
  console.log("\n" + url + "\n");
  console.log("2) Acepta los permisos. El refresh token va a aparecer aca abajo.\n");
});
