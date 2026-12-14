import { CONTACT_EMAIL } from "@/lib/contact";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/seo";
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
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // 465 is TLS from the first byte; 587 upgrades with STARTTLS
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

export async function notifyNewLead(lead: LeadPayload) {
  const to = process.env.NOTIFY_EMAIL || process.env.SEED_ADMIN_EMAIL || CONTACT_EMAIL;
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
    await t.sendMail({ from: process.env.CONTACT_FROM_EMAIL || "no-reply@riversidedigital.services", to, subject, text, replyTo: lead.email });
    return { delivered: true, to };
  } catch (err) {
    console.error("[leads] email failed", err);
    return { delivered: false, to, error: String(err) };
  }
}

/** Automatic thank-you to whoever filled the contact form. The address is
    unverified, so nothing they typed is echoed back except a plain first name:
    otherwise the form could be used to send spam from our mailbox. */
export async function sendContactThanks(lead: { name?: string; email: string }) {
  const t = transporter();
  if (!t) {
    console.log(`[leads] (no SMTP) would thank ${lead.email}`);
    return { delivered: false, to: lead.email };
  }
  const first = (lead.name || "").trim().split(/\s+/)[0] || "";
  const hello = new RegExp("^[\\p{L}\\p{M}'’-]{2,30}$", "u").test(first) ? `Hi ${first},` : "Hi,";
  const lines = [
    "Thank you for getting in touch with Riverside Digital. Your message has reached us.",
    "Someone from our team will read it and reply within one business day.",
    "If you'd like to add anything in the meantime, just reply to this email.",
  ];
  const text = [hello, "", ...lines.flatMap((l) => [l, ""]), "Riverside Digital", SITE_TAGLINE, SITE_URL].join("\n");
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#f6f1e6;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#1d1a2b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px">
<tr><td style="padding:32px 32px 8px"><img src="${SITE_URL}/icon-192.png" width="56" height="56" alt="Riverside Digital" style="display:block;border-radius:14px"></td></tr>
<tr><td style="padding:16px 32px 32px;font-size:16px;line-height:1.6">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:28px;line-height:1.25;color:#170b45">Thank you. We've got your message.</h1>
<p style="margin:0 0 14px">${hello}</p>
${lines.map((l) => `<p style="margin:0 0 14px">${l}</p>`).join("\n")}
<p style="margin:24px 0 0;padding-top:18px;border-top:1px solid #ece3cf;font-size:14px;color:#5d586b">Riverside Digital<br><em style="font-family:Georgia,serif">${SITE_TAGLINE}</em><br><a href="${SITE_URL}" style="color:#170b45">${SITE_URL.replace(/^https?:\/\//, "")}</a></p>
</td></tr></table></body></html>`;
  try {
    await t.sendMail({
      from: { name: SITE_NAME, address: process.env.CONTACT_FROM_EMAIL || CONTACT_EMAIL },
      to: lead.email,
      replyTo: CONTACT_EMAIL,
      subject: "Thank you for contacting Riverside Digital",
      text,
      html,
      headers: { "Auto-Submitted": "auto-replied" },
    });
    return { delivered: true, to: lead.email };
  } catch (err) {
    console.error("[leads] thank-you email failed", err);
    return { delivered: false, to: lead.email, error: String(err) };
  }
}

export async function sendAuditReport(
  to: string,
  r: { input: string; scores: Record<string, number>; quickWins: string[]; notes: string; design?: { area: string; score: number; note: string }[];
    recommendations?: string[];
    nextSteps?: string[];
    brand?: { name: string; offer: string; audience: string; voice: string } | null;
  },
) {
  const t = transporter();
  if (!t) {
    console.log(`[audit] (no SMTP) would send report for ${r.input} to ${to}`);
    return { delivered: false, to };
  }
  const rows = (
    [
      ["Brand Clarity", r.scores.brandClarity],
      ["Social Presence", r.scores.socialPresence],
      ["Content Strategy", r.scores.contentStrategy],
      ["SEO Visibility", r.scores.seoVisibility],
      ["Automation Readiness", r.scores.automationReadiness],
    ] as [string, number | undefined][]
  )
    .filter(([, v]) => typeof v === "number")
    .map(([k, v]) => `${k}: ${v}/100`);
  const text = [
    `Your Riverside marketing audit: ${r.brand?.name ? `${r.brand.name} (${r.input})` : r.input}`,
    "",
    ...(r.brand ? [`What we read: ${r.brand.offer}. For ${r.brand.audience}. Voice: ${r.brand.voice}.`, ""] : []),
    ...rows,
    ...(r.design?.length ? ["", "Design read:", ...r.design.map((d) => `${d.area}: ${d.score}/100 - ${d.note}`)] : []),
    "",
    "Quick wins:",
    ...r.quickWins.map((w, i) => `${i + 1}. ${w}`),
    ...(r.recommendations?.length ? ["", "Recommendations:", ...r.recommendations.map((w, i) => `${i + 1}. ${w}`)] : []),
    ...(r.nextSteps?.length ? ["", "Next steps:", ...r.nextSteps.map((w, i) => `${i + 1}. ${w}`)] : []),
    "",
    r.notes,
    "",
    `Run another: ${process.env.NEXT_PUBLIC_SITE_URL || "https://riverside.digital"}/audit`,
    "Questions? Just reply — a human reads these.",
  ].join("\n");
  try {
    await t.sendMail({
      from: process.env.CONTACT_FROM_EMAIL || "no-reply@riversidedigital.services",
      to,
      subject: `Your free marketing audit: ${r.input}`,
      text,
    });
    return { delivered: true, to };
  } catch (err) {
    console.error("[audit] report email failed", err);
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
  await t.sendMail({ from: process.env.CONTACT_FROM_EMAIL || "no-reply@riversidedigital.services", to: email, subject: "Reset your Riverside admin password", text });
  return { delivered: true };
}
