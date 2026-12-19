import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generarGuion(tema) {
  if (!process.env.OPENAI_API_KEY) throw new Error("Falta OPENAI_API_KEY");
  const sys = "Sos guionista de YouTube Shorts en espanol rioplatense (Argentina). Tu trabajo: desmentir mitos del tipo cosas que crees que sabes y no. Responde SOLO con JSON valido, sin markdown, con esta forma: {\"titulo\":\"titulo corto\",\"duracionObjetivoSeg\":45,\"bloques\":[{\"id\":\"s1\",\"tipo\":\"title\",\"duracion\":6,\"titulo\":\"TEXTO EN PANTALLA\",\"subtitulo\":\"MENTIRA\",\"caption\":\"frase que lee la voz\"}]}. Tipos permitidos: title, regions, scan, timeline, bars, cta, brain. Reglas: 5 a 7 bloques, duracion total entre 40 y 55 segundos, frases cortas, tono directo, datos correctos y verificables. El caption es lo que la voz lee en voz alta para ese bloque.";
  const res = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: sys },
      { role: "user", content: `Tema del Short: ${tema}` },
    ],
  });
  const txt = res.choices?.[0]?.message?.content || "{}";
  let data;
  try { data = JSON.parse(txt); } catch (e) { throw new Error("La IA no devolvio JSON valido: " + txt.slice(0, 200)); }
  if (!data.bloques || !Array.isArray(data.bloques)) throw new Error("Guion sin bloques");
  return data;
}
