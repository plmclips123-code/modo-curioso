# Modo Curioso

Canal de YouTube Shorts + Instagram Reels automatizado. Todos los dias se generan y publican 4 Shorts (2 a las 02:00 y 2 a las 14:00, hora Argentina) sobre temas del tipo "cosas que crees que sabes y no".

## Estructura

- `animacion/`: proyecto Remotion (React) que renderiza cada Short.
- `datos/temas.json`: banco de temas. `datos/temas_usados.json`: temas ya usados (no se repiten).
- `scripts/`: pipeline (elegir tema, guion, voz, render, subida, aviso).
- `estilo/estilo.json`: colores, fuentes, ritmo.
- `.github/workflows/`: automatizacion diaria.

## Secrets necesarios (GitHub -> Settings -> Secrets and variables -> Actions)

- `OPENAI_API_KEY`: clave de OpenAI (guion).
- `OPENAI_MODEL`: modelo (opcional, default gpt-4o-mini).
- `AZURE_SPEECH_KEY`: clave de Azure Speech (voz).
- `AZURE_SPEECH_REGION`: region de Azure Speech (ej: eastus).
- `AZURE_SPEECH_VOICE`: voz (opcional, default es-AR-ElenaNeural).
- `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`: OAuth de YouTube Data API.
- `IG_USER_ID`, `IG_ACCESS_TOKEN`: Instagram Graph API.
- `MAIL_USER`, `MAIL_APP_PASSWORD`, `MAIL_TO`: SMTP (Gmail) para avisos.

## Modo borrador

El workflow acepta `modo` (borrador o publicar). En borrador sube los videos como privados y no publica en Instagram.
