import OpenAI from "openai";

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/openai/";
const GROQ_BASE = "https://api.groq.com/openai/v1";

function dormir(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function proveedores() {
  const lista = [];
  const modeloForzado = (process.env.OPENAI_MODEL || "").trim();
  if ((process.env.GEMINI_API_KEY || "").trim()) {
    lista.push({
      nombre: "Gemini",
      apiKey: process.env.GEMINI_API_KEY.trim(),
      baseURL: GEMINI_BASE,
      kind: "gemini",
      modeloForzado,
    });
  }
  if ((process.env.GROQ_API_KEY || "").trim()) {
    lista.push({
      nombre: "Groq",
      apiKey: process.env.GROQ_API_KEY.trim(),
      baseURL: GROQ_BASE,
      kind: "groq",
      modeloForzado,
    });
  }
  if ((process.env.OPENAI_API_KEY || "").trim()) {
    lista.push({
      nombre: "OpenAI",
      apiKey: process.env.OPENAI_API_KEY.trim(),
      baseURL: (process.env.OPENAI_BASE_URL || "").trim() || undefined,
      kind: "openai",
      modeloForzado,
    });
  }
  if (lista.length === 0) {
    throw new Error(
      "Falta clave de IA: configurá GEMINI_API_KEY o GROQ_API_KEY (gratis) u OPENAI_API_KEY"
    );
  }
  return lista;
}

async function listarModelos(p) {
  const base = (p.baseURL || "https://api.openai.com/v1").replace(/\/+$/, "");
  try {
    const res = await fetch(`${base}/models`, {
      headers: { Authorization: `Bearer ${p.apiKey}` },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const lista = Array.isArray(data?.data) ? data.data : [];
    return lista
      .map((m) => String(m?.id || "").replace(/^models\//, ""))
      .filter(Boolean);
  } catch {
    return [];
  }
}

function versionDe(nombre) {
  const m = nombre.match(/(\d+)(?:[.-](\d+))?/);
  if (!m) return 0;
  return parseInt(m[1], 10) * 100 + parseInt(m[2] || "0", 10);
}

function modelosGemini(disponibles, forzado) {
  const candidatos = [];
  const agregar = (m) => {
    if (m && !candidatos.includes(m)) candidatos.push(m);
  };
  agregar(forzado);
  const utiles = disponibles.filter(
    (m) =>
      /gemini/i.test(m) &&
      !/embed|image|tts|audio|live|realtime|aqa|learnlm|computer-use|robotics/i.test(m)
  );
  const flash = utiles.filter((m) => /flash/i.test(m));
  const ordenar = (arr) =>
    [...arr].sort((a, b) => {
      const pa = /preview|exp/i.test(a) ? 1 : 0;
      const pb = /preview|exp/i.test(b) ? 1 : 0;
      if (pa !== pb) return pa - pb;
      return versionDe(b) - versionDe(a);
    });
  for (const m of ordenar(flash)) agregar(m);
  for (const m of ordenar(utiles)) agregar(m);
  for (const m of [
    "gemini-3.8-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
  ]) {
    agregar(m);
  }
  return candidatos;
}

function modelosGroq(disponibles, forzado) {
  const candidatos = [];
  const agregar = (m) => {
    if (m && !candidatos.includes(m)) candidatos.push(m);
  };
  agregar(forzado);
  for (const m of ["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "llama-3.1-8b-instant"]) {
    agregar(m);
  }
  const utiles = disponibles.filter(
    (m) => !/whisper|tts|guard|embed|vision-preview/i.test(m)
  );
  for (const m of utiles) {
    if (/llama|gpt-oss|qwen|kimi|deepseek/i.test(m)) agregar(m);
  }
  return candidatos;
}

function modelosOpenAI(disponibles, forzado, baseURL) {
  const candidatos = [];
  const agregar = (m) => {
    if (m && !candidatos.includes(m)) candidatos.push(m);
  };
  agregar(forzado);
  const esOficial = !baseURL || /api\.openai\.com/i.test(baseURL);
  if (esOficial) agregar("gpt-4o-mini");
  for (const m of disponibles) {
    if (/^(gpt-|o\d|chatgpt-)/i.test(m) && !/audio|realtime|image|tts|embed|search/i.test(m)) {
      agregar(m);
    }
  }
  return candidatos;
}

function extraerJson(txt) {
  let t = String(txt || "").trim();
  t = t.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const i = t.indexOf("{");
  const j = t.lastIndexOf("}");
  if (i >= 0 && j > i) t = t.slice(i, j + 1);
  return JSON.parse(t);
}

function esErrorTransitorio(err) {
  const status = err?.status;
  if (status === 429 || status === 408 || (status >= 500 && status < 600)) return true;
  const msg = String(err?.message || "");
  return /ECONNRESET|ETIMEDOUT|ENOTFOUND|socket|fetch failed|network/i.test(msg);
}

function esErrorDeModelo(err) {
  const status = err?.status;
  const msg = String(err?.message || "").toLowerCase();
  if (status === 404) return true;
  if (status === 400 && /model|not found|not supported|unsupported|invalid argument/i.test(msg)) return true;
  return false;
}

export async function generarGuion(tema) {
  const sys =
    'Sos guionista de YouTube Shorts en espanol rioplatense (Argentina). Tu trabajo: desmentir mitos del tipo "cosas que crees que sabes y no". Responde SOLO con JSON valido, sin markdown, con esta forma: {"titulo":"titulo corto","duracionObjetivoSeg":40,"bloques":[{"id":"s1","tipo":"title","duracion":5,"titulo":"TEXTO EN PANTALLA","subtitulo":"MENTIRA","caption":"frase que lee la voz"}]}. Tipos permitidos: title, regions, scan, timeline, bars, brain, myth, data, steps, compare, cta. Significado: title=portada con titulo y sello; regions=partes o zonas; scan=escaneo o analisis; timeline=fecha o linea de tiempo (lines[0] cifra o ano clave, lines[1] etiqueta corta); bars=comparacion de dos numeros (lines[0] y lines[1] con numero); brain=idea o cerebro; myth=mito contra realidad (lines[0] cifra del mito, lines[1] cifra de la verdad); data=dato con dos cifras (lines[0] primera cifra con %, lines[1] segunda cifra con %); steps=2 a 4 pasos o datos (cada element de lines es un item corto); compare=comparacion de dos cosas (titulo "X VS Y", lines vacio); cta=cierre. Reglas: 5 a 7 bloques, duracion total entre 35 y 45 segundos. El PRIMER bloque es title (gancho fuerte en los primeros 3 segundos, pregunta o afirmacion impactante) y el ULTIMO es cta. VARIEDAD OBLIGATORIA: no repitas tipos entre bloques (salvo title y cta); usa al menos 4 tipos distintos por guion, combinando myth, data, steps, compare, bars, timeline, scan y regions. TEXTO EN PANTALLA: entre titulo, subtitulo y lines de cada bloque suman como maximo 4 palabras en total (los numeros y porcentajes cuentan como una palabra); textos en MAYUSCULAS, sin signos de puntuacion. El caption es el subtitulo hablado: lleva la explicacion completa, maximo 10 palabras, tono directo y energetico, datos correctos y verificables. No uses comillas triples ni texto fuera del JSON.';

  const errores = [];

  for (const p of proveedores()) {
    let client;
    try {
      client = new OpenAI({ apiKey: p.apiKey, ...(p.baseURL ? { baseURL: p.baseURL } : {}) });
    } catch (e) {
      errores.push(`${p.nombre}: ${e?.message || e}`);
      continue;
    }

    const disponibles = await listarModelos(p);
    let candidatos;
    if (p.kind === "gemini") candidatos = modelosGemini(disponibles, p.modeloForzado);
    else if (p.kind === "groq") candidatos = modelosGroq(disponibles, p.modeloForzado);
    else candidatos = modelosOpenAI(disponibles, p.modeloForzado, p.baseURL);

    for (const model of candidatos) {
      let pasarAlSiguienteProveedor = false;
      let texto = null;

      for (let intento = 0; intento < 3; intento++) {
        try {
          const res = await client.chat.completions.create({
            model,
            messages: [
              { role: "system", content: sys },
              { role: "user", content: `Tema del Short: ${tema}` },
            ],
          });
          texto = res.choices?.[0]?.message?.content || "";
          break;
        } catch (e) {
          if (esErrorDeModelo(e)) {
            errores.push(`${p.nombre}/${model}: ${e?.status} modelo no disponible`);
            break;
          }
          if (esErrorTransitorio(e) && intento < 2) {
            await dormir(4000 * (intento + 1) * (intento + 1));
            continue;
          }
          errores.push(`${p.nombre}/${model}: ${e?.status || ""} ${e?.message || e}`.trim());
          if (e?.status === 401 || e?.status === 403) pasarAlSiguienteProveedor = true;
          if (!esErrorTransitorio(e) && !esErrorDeModelo(e)) pasarAlSiguienteProveedor = true;
          texto = null;
          break;
        }
      }

      if (texto === null) {
        if (pasarAlSiguienteProveedor) break;
        continue;
      }

      try {
        const data = extraerJson(texto);
        if (!data || !Array.isArray(data.bloques) || data.bloques.length === 0) {
          throw new Error("guion sin bloques");
        }
        return data;
      } catch (e) {
        errores.push(`${p.nombre}/${model}: respuesta invalida (${e?.message || e})`);
        continue;
      }
    }
  }

  throw new Error("La IA no respondio bien en ningun proveedor:\n" + errores.join("\n"));
}
