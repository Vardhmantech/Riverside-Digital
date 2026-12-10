import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import crypto from "node:crypto";
import { v4 as uuid } from "uuid";
import { runAudit } from "@/lib/audit";
import { readCollection, writeCollection, getSettingsDoc } from "@/lib/store";
import { rateLimit, clientIp } from "@/lib/api";
import { notifyNewLead, sendAuditReport } from "@/lib/email";

function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const settings: any = await getSettingsDoc().catch(() => ({}));
  const dailyLimit = Number(settings.auditDailyLimit || process.env.AUDIT_DAILY_LIMIT || 20);
  const perVisitor = Number(settings.auditPerVisitorLimit || process.env.AUDIT_PER_VISITOR_LIMIT || 3);

  const body = await req.json().catch(() => ({}));
  if (body.company_site) return NextResponse.json({ error: "Bot check failed." }, { status: 400 });
  const input = String(body.input || "").trim();
  if (input.length < 3) return NextResponse.json({ error: "Enter a website like yourbrand.com or a handle like @yourbrand." }, { status: 400 });
  if (body.email && !isEmail(String(body.email))) return NextResponse.json({ error: "Enter an email like you@company.com." }, { status: 400 });

  const visitorHash = crypto.createHash("sha256").update(ip + (req.headers.get("user-agent") || "")).digest("hex").slice(0, 16);
  const audits = await readCollection<any>("audits");
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = audits.filter((a) => String(a.createdAt || "").startsWith(today)).length;
  if (todayCount >= dailyLimit) return NextResponse.json({ error: "Daily audit limit reached. Try again tomorrow." }, { status: 429 });
  const mine = audits.filter((a) => a.visitorHash === visitorHash && String(a.createdAt || "").startsWith(today)).length;
  if (mine >= perVisitor) return NextResponse.json({ error: "You have run the maximum audits for today. Email us and we will take a look." }, { status: 429 });

  const rl = rateLimit(`audit:${ip}`, 6, 60 * 60 * 1000);
  if (!rl.allowed) return NextResponse.json({ error: "Too many audits. Try again later." }, { status: 429 });

  try {
    const result = await runAudit(input);
    const record = {
      id: `audit-${uuid().slice(0, 8)}`,
      input,
      normalized: result.normalized,
      scores: result.scores,
      quickWins: result.quickWins,
      design: result.design || [],
      recommendations: result.recommendations || [],
      nextSteps: result.nextSteps || [],
      brand: result.brand || null,
      notes: result.notes,
      email: body.email ? String(body.email).toLowerCase() : "",
      visitorHash,
      createdAt: new Date().toISOString(),
    };
    audits.push(record);
    await writeCollection("audits", audits);

    if (body.email) {
      const email = String(body.email).toLowerCase();
      const leads = await readCollection<any>("leads");
      leads.push({
        id: `lead-${uuid().slice(0, 8)}`,
        type: "audit",
        name: "",
        email,
        company: "",
        website: input,
        service: "AI Audit",
        budget: "",
        message: `Audit for ${input}: ${JSON.stringify(result.scores)}`,
        status: "new",
        notes: "",
        auditId: record.id,
        createdAt: new Date().toISOString(),
      });
      await writeCollection("leads", leads);
      await notifyNewLead({ type: "audit", email, website: input, message: record.id, auditId: record.id }).catch(() => null);
      await sendAuditReport(email, { input, scores: result.scores, quickWins: result.quickWins, notes: result.notes, design: result.design, recommendations: result.recommendations, nextSteps: result.nextSteps, brand: result.brand }).catch(() => null);
    }

    return NextResponse.json({
      scores: result.scores,
      quickWins: result.quickWins,
      notes: result.notes,
      design: result.design || [],
      recommendations: result.recommendations || [],
      nextSteps: result.nextSteps || [],
      brand: result.brand || null,
      id: record.id,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Audit failed. Try again in a minute." }, { status: 422 });
  }
}

export async function GET() {
  // Public: no history. Admin history lives under /api/admin/audits.
  return NextResponse.json({ ok: true, info: "POST { input, email? } to run an audit." });
}
