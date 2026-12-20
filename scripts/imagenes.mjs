// Busca y descarga imagenes libres del tema para usar como fondo animado.
// Uso: node scripts/imagenes.mjs <carpeta>
// Nunca falla: si no consigue imagenes, el video se genera igual sin fondos.

import { readFileSync, mkdirSync, writeFileSync } from "node:fs";

const folder = process.argv[2];
if (!folder) { console.error("Uso: node scripts/imagenes.mjs <carpeta>"); process.exit(1); }

const API = "https://commons.wikimedia.org/w/api.php";
const UA = "ModoCurioso/1.0 (automatizacion de videos)";

function limpiar(txt) {
  return String(txt || "")
    .replace(/[¿?¡!.,;:()"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function buscar(query) {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrsearch: `filetype:bitmap ${query}`,
    gsrnamespace: "6",
    gsrlimit: "10",
    prop: "imageinfo",
    iiprop: "url|size|mime",
    iiurlwidth: "1080",
  });
  const res = await fetch(`${API}?${params}`, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const pages = data?.query?.pages || {};
  const out = [];
  for (const p of Object.values(pages)) {
    const info = p?.imageinfo?.[0];
    if (!info) continue;
    if (!/image\/(jpeg|png|webp)/i.test(info.mime || "")) continue;
    if ((info.width || 0) < 500) continue;
    const url = info.thumburl || info.url;
    if (!url) continue;
    out.push({ title: p.title, url });
  }
  return out;
}

async function bajar(url, destino) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 8000) throw new Error("imagen demasiado chica");
  writeFileSync(destino, buf);
}

async function main() {
  let tema = "";
  try {
    tema = JSON.parse(readFileSync(`${folder}/meta.json`, "utf8")).tema || "";
  } catch {}
  if (!tema) return;

  const outDir = `${folder}/imagenes`;
  mkdirSync(outDir, { recursive: true });

  const consultas = [
    limpiar(tema),
    limpiar(tema).split(" ").slice(0, 3).join(" "),
    limpiar(tema).split(" ").slice(0, 2).join(" "),
  ].filter(Boolean);

  const vistos = new Set();
  let n = 0;
  const MAX = 4;
  for (const q of consultas) {
    if (n >= MAX) break;
    let items = [];
    try { items = await buscar(q); } catch (e) { console.warn("Busqueda fallo:", e?.message || e); continue; }
    for (const it of items) {
      if (n >= MAX) break;
      if (vistos.has(it.url)) continue;
      vistos.add(it.url);
      const ext = /\.png/i.test(it.url) ? "png" : "jpg";
      try {
        await bajar(it.url, `${outDir}/${n + 1}.${ext}`);
        n++;
      } catch (e) {
        console.warn("No se pudo bajar imagen:", e?.message || e);
      }
    }
  }
  console.log(`Imagenes descargadas: ${n}`);
}

try {
  await main();
} catch (e) {
  console.warn("No se pudieron obtener imagenes:", e?.message || e);
}
