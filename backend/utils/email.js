import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (!env.smtp.host || !env.smtp.user) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, html, text }) {
  const t = getTransporter();
  if (!t) {
    console.info(`[Email skipped - SMTP not configured] To: ${to} | Subject: ${subject}`);
    return { skipped: true };
  }
  return t.sendMail({ from: env.smtp.from, to, subject, html, text });
}

export function passwordResetEmail(name, resetUrl) {
  return {
    subject: 'Reset your Glowora password',
    text: `Hello ${name}, reset your password using this link: ${resetUrl}. This link expires in 30 minutes.`,
    html: `<div style="font-family:Georgia,serif;color:#382B2B;max-width:520px;margin:auto;padding:32px;background:#FFF9F5">
      <h1 style="color:#C58B8B">Glowora</h1>
      <p>Hello ${name},</p>
      <p>We received a request to reset your password. Click the button below to choose a new one.</p>
      <p style="margin:28px 0"><a href="${resetUrl}" style="background:#C58B8B;color:#fff;text-decoration:none;padding:12px 26px;border-radius:999px">Reset Password</a></p>
      <p style="font-size:13px;color:#6B5A5A">This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>
    </div>`,
  };
}
