import fs from "node:fs";
import { enviarAviso } from "./lib/mail.mjs";

const mask = (v) => {
  const s = (v || "").trim();
  if (!s) return "(vacio)";
  const [u, d] = s.split("@");
  return u.slice(0, 2) + "***@" + (d || "?");
};

let resultado = "OK: mail enviado";
try {
  await enviarAviso("Prueba Modo Curioso", "Este es un mail de prueba de Modo Curioso.");
} catch (e) {
  resultado = "ERROR: " + String(e?.message || e).replace(/\s+/g, " ");
}

const salida =
  "MAIL_USER=" + mask(process.env.MAIL_USER) + "\n" +
  "MAIL_TO=" + mask(process.env.MAIL_TO) + "\n" +
  "LARGO_PASSWORD=" + (process.env.MAIL_APP_PASSWORD || "").replace(/\s+/g, "").length + "\n" +
  resultado + "\n";
fs.mkdirSync("datos", { recursive: true });
fs.writeFileSync("datos/prueba_mail.txt", salida);
console.log(salida);
