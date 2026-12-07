const nodemailer = require("nodemailer");

let transporter = null;

// Vendor-agnostic: works with any SMTP provider (Resend, SES, Postmark, Gmail, Mailtrap, ...).
// If SMTP isn't configured, falls back to logging the message in non-production so the
// reset flow stays fully testable before an email provider is chosen.
function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST) return null;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
  return transporter;
}

async function sendPasswordResetEmail(to, resetUrl) {
  const subject = "Reset your Adika Solar password";
  const text = `You requested a password reset. Use the link below (valid for 1 hour):\n\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`;

  const t = getTransporter();
  if (!t) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SMTP is not configured; cannot send password reset email");
    }
    console.log(`[email:dev] Password reset link for ${to}: ${resetUrl}`);
    return;
  }

  await t.sendMail({
    from: process.env.EMAIL_FROM || "no-reply@adika-solar.local",
    to,
    subject,
    text,
  });
}

module.exports = { sendPasswordResetEmail };
