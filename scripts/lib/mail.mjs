import nodemailer from "nodemailer";

export async function enviarAviso(asunto, cuerpo) {
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_APP_PASSWORD;
  const to = process.env.MAIL_TO || user;
  if (!user || !pass) {
    console.log("Sin MAIL_USER/MAIL_APP_PASSWORD, aviso omitido. Asunto:", asunto);
    return;
  }
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
  await transporter.sendMail({
    from: `"Modo Curioso" <${user}>`,
    to,
    subject: asunto,
    text: cuerpo,
  });
}
