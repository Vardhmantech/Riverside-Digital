import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { v4 as uuid } from "uuid";
import { readCollection, writeCollection } from "@/lib/store";
import { notifyNewLead, sendContactThanks } from "@/lib/email";
import { rateLimit, clientIp } from "@/lib/api";

function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const rl = rateLimit(`contact:${ip}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) return NextResponse.json({ error: "Too many messages. Try again later." }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  // Honeypot spam protection: field "company_site" must stay empty
  if (body.company_site) return NextResponse.json({ ok: true });
  const { name, email, company, website, service, budget, message } = body || {};
  if (!name || String(name).trim().length < 2) return NextResponse.json({ error: "Enter your name so we know who to reply to." }, { status: 400 });
  if (!email || !isEmail(String(email))) return NextResponse.json({ error: "Enter an email like you@company.com." }, { status: 400 });
  if (!message || String(message).trim().length < 10) return NextResponse.json({ error: "Tell us a little more — one or two sentences is enough." }, { status: 400 });

  const leads = await readCollection<any>("leads");
  const lead = {
    id: `lead-${uuid().slice(0, 8)}`,
    type: "contact",
    name: String(name).slice(0, 120),
    email: String(email).toLowerCase().slice(0, 160),
    company: String(company || "").slice(0, 160),
    website: String(website || "").slice(0, 200),
    service: String(service || "").slice(0, 120),
    budget: String(budget || "").slice(0, 80),
    message: String(message).slice(0, 5000),
    status: "new",
    notes: "",
    createdAt: new Date().toISOString(),
  };
  leads.push(lead);
  await writeCollection("leads", leads);
  await Promise.allSettled([notifyNewLead(lead), sendContactThanks(lead)]);
  return NextResponse.json({ ok: true, id: lead.id });
}
