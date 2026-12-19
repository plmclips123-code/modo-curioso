import { google } from "googleapis";
import { createReadStream } from "node:fs";

export async function subirYouTube(videoPath, meta, modo) {
  const oauth2 = new google.auth.OAuth2(
    (process.env.YT_CLIENT_ID || "").trim(),
    (process.env.YT_CLIENT_SECRET || "").trim()
  );
  oauth2.setCredentials({ refresh_token: (process.env.YT_REFRESH_TOKEN || "").trim() });
  const youtube = google.youtube({ version: "v3", auth: oauth2 });

  const privacidad = modo === "publicar" ? "public" : "private";

  const res = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: meta.titulo.slice(0, 95),
        description: `${meta.tema}\n\n#Shorts #ModoCurioso\n\nEste video contiene contenido generado con ayuda de inteligencia artificial.`,
        tags: ["Shorts", "Modo Curioso", "curiosidades", "mitos"],
        categoryId: "27",
        defaultLanguage: "es",
      },
      status: {
        privacyStatus: privacidad,
        selfDeclaredMadeForKids: false,
      },
    },
    media: { body: createReadStream(videoPath) },
  });

  return res.data.id;
}
