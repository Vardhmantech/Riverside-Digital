import nodemailer from "nodemailer";

type LeadPayload = {
  type: string;
  name?: string;
  email: string;
  company?: string;
  website?: string;
  service?: string;
  budget?: string;
  message?: string;
  auditId?: string;
};

function transporter() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

export async function notifyNewLead(lead: LeadPayload) {
  const to = process.env.NOTIFY_EMAIL || process.env.SEED_ADMIN_EMAIL || "hello@riverside.digital";
  const subject = lead.type === "audit" ? `New audit lead: ${lead.email}` : `New project enquiry: ${lead.name || lead.email}`;
  const text = [
    `Type: ${lead.type}`,
    `Name: ${lead.name || "-"}`,
    `Email: ${lead.email}`,
    `Company: ${lead.company || "-"}`,
    `Website: ${lead.website || "-"}`,
    `Service: ${lead.service || "-"}`,
    `Budget: ${lead.budget || "-"}`,
    `Message: ${lead.message || "-"}`,
    lead.auditId ? `Audit: ${lead.auditId}` : "",
  ].join("\n");

  const t = transporter();
  if (!t) {
    console.log(`[leads] (no SMTP) would notify ${to}\n${subject}\n${text}`);
    return { delivered: false, to };
  }
  try {
    await t.sendMail({ from: process.env.CONTACT_FROM_EMAIL || "no-reply@riverside.digital", to, subject, text, replyTo: lead.email });
    return { delivered: true, to };
  } catch (err) {
    console.error("[leads] email failed", err);
    return { delivered: false, to, error: String(err) };
  }
}

export async function sendPasswordReset(email: string, token: string) {
  const t = transporter();
  const link = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/admin/login?reset=${token}&email=${encodeURIComponent(email)}`;
  const text = `Reset your Riverside admin password:\n${link}\nThis link expires in 60 minutes. If you did not request it, ignore this email.`;
  if (!t) {
    console.log(`[auth] (no SMTP) password reset for ${email}: ${link}`);
    return { delivered: false };
  }
  await t.sendMail({ from: process.env.CONTACT_FROM_EMAIL || "no-reply@riverside.digital", to: email, subject: "Reset your Riverside admin password", text });
  return { delivered: true };
}
