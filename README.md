# Modo Curioso

Canal de YouTube Shorts + Instagram Reels automatizado. Todos los dias se generan y publican 8 Shorts (2 a las 00:00, 2 a las 06:00, 2 a las 12:00 y 2 a las 18:00, hora Argentina) sobre temas del tipo "cosas que crees que sabes y no".

## Estructura

- `animacion/`: proyecto Remotion (React) que renderiza cada Short.
- `datos/temas.json`: banco de temas. `datos/temas_usados.json`: temas ya usados (no se repiten).
- `scripts/`: pipeline (elegir tema, guion, voz, imagenes, render, subida, aviso).
- `estilo/estilo.json`: colores, fuentes, ritmo.
- `.github/workflows/`: automatizacion diaria.

## Secrets necesarios (GitHub -> Settings -> Secrets and variables -> Actions)

- Guion (IA): elegir UNA clave gratis, sin tarjeta:
  - `GEMINI_API_KEY`: clave de Google AI Studio (https://aistudio.google.com/apikey). El modelo se elige solo entre los disponibles para tu clave (por ejemplo `gemini-3.8-flash` o `gemini-3.5-flash-lite`).
  - `GROQ_API_KEY`: clave de Groq (https://console.groq.com/keys). Default del modelo: `llama-3.3-70b-versatile`.
  - `OPENAI_API_KEY`: clave de OpenAI (pago).
- `OPENAI_MODEL`: modelo (opcional). `OPENAI_BASE_URL`: solo si usas OpenAI compatible (opcional).
- Voz (TTS): gratis con edge-tts (Microsoft Edge). No requiere secret. Opcional: `EDGE_TTS_VOICE` (default `es-AR-ElenaNeural`).
- `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`: OAuth de YouTube Data API. El refresh token se genera una vez con `node scripts/obtener_refresh_token.mjs <client_id> <client_secret>` (ver instrucciones abajo).
- `IG_USER_ID`, `IG_ACCESS_TOKEN`: Instagram Graph API.
- `MAIL_USER`, `MAIL_APP_PASSWORD`, `MAIL_TO`: SMTP (Gmail) para avisos.

## Modo borrador

El workflow acepta `modo` (borrador o publicar). En borrador sube los videos como privados y no publica en Instagram. El workflow `diario` (cron) publica automaticamente; el `preparar` arranca en borrador.

## Problemas frecuentes

- `invalid_grant` / `Token has been expired or revoked` al subir a YouTube: el refresh token vencio o fue revocado. Genera uno nuevo con `node scripts/obtener_refresh_token.mjs <client_id> <client_secret>` y actualiza `YT_REFRESH_TOKEN`. Si la app de Google Cloud esta en modo Prueba, el token dura 7 dias; pasala a Produccion (Publicar app) para que no venza.
- `Username and Password not accepted` en Gmail: `MAIL_APP_PASSWORD` tiene que ser una Contrasena de aplicacion de Gmail (16 caracteres, sin espacios) y la cuenta necesita verificacion en 2 pasos. No sirve tu contrasena normal.
- `La IA no respondio bien en ningun proveedor`: revisa que `GEMINI_API_KEY` o `GROQ_API_KEY` este cargada y sea valida. El sistema elige solo un modelo disponible de tu cuenta.
- Cada fallo deja el detalle en `datos/ultimo_error.txt` y se borra cuando una corrida sale bien.
