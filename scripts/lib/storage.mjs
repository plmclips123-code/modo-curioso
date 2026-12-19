import { readFileSync } from "node:fs";

const OWNER = process.env.GITHUB_REPOSITORY_OWNER || "plmclips123-code";
const REPO = process.env.GITHUB_REPOSITORY_NAME || "modo-curioso";
const TOKEN = process.env.GITHUB_TOKEN;

export async function subirRelease(videoPath, nombre) {
  if (!TOKEN) throw new Error("Falta GITHUB_TOKEN");
  const tag = `video-${Date.now()}`;
  const relRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/releases`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json", "User-Agent": "modo-curioso" },
    body: JSON.stringify({ tag_name: tag, name: nombre, draft: false, prerelease: true }),
  });
  const rel = await relRes.json();
  if (!rel.id) throw new Error("Release: " + JSON.stringify(rel));
  const releaseId = rel.id;
  const uploadUrl = rel.upload_url.split("{")[0];

  const buf = readFileSync(videoPath);
  const upRes = await fetch(`${uploadUrl}?name=${encodeURIComponent(nombre)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "video/mp4",
      "Content-Length": String(buf.length),
      "User-Agent": "modo-curioso",
    },
    body: buf,
  });
  const asset = await upRes.json();
  if (!asset.browser_download_url) throw new Error("Asset: " + JSON.stringify(asset));
  return { releaseId, assetId: asset.id, url: asset.browser_download_url };
}

export async function borrarRelease(releaseId) {
  if (!TOKEN || !releaseId) return;
  await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/releases/${releaseId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${TOKEN}`, "User-Agent": "modo-curioso" },
  });
}
