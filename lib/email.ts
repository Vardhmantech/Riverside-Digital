import { CONTACT_EMAIL } from "@/lib/contact";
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
