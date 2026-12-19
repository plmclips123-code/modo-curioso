import nodemailer from "nodemailer";

export async function enviarAviso(asunto, cuerpo) {
  const user = (process.env.MAIL_USER || "").trim();
  const pass = (process.env.MAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  const to = (process.env.MAIL_TO || user).trim();
  if (!user || !pass) {
    console.log("Sin MAIL_USER/MAIL_APP_PASSWORD, aviso omitido. Asunto:", asunto);
    return;
  }
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
    connectionTimeout: 20000,
    greetingTimeout: 20000,
    socketTimeout: 30000,
  });
  try {
    await transporter.sendMail({
      from: `"Modo Curioso" <${user}>`,
      to,
      subject: asunto,
      text: cuerpo,
    });
  } catch (e) {
    const msg = String(e?.message || e);
    if (e?.code === "EAUTH" || /BadCredentials|Username and Password not accepted|535/.test(msg)) {
      throw new Error("Gmail rechazo el inicio de sesion: revisa MAIL_USER y MAIL_APP_PASSWORD (debe ser una Contrasena de aplicacion de 16 caracteres). Detalle: " + msg);
    }
    throw e;
  }
}
