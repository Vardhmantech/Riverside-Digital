"use client";
import { useState } from "react";

const SERVICES = ["Social media marketing", "AI marketing automation", "Brand marketing", "Not sure yet"];
const BUDGETS = ["Under $2k / mo", "$2–5k / mo", "$5–10k / mo", "$10k+ / mo", "One-time project"];

export function ContactForm() {
  const [state, setState] = useState({ name: "", email: "", company: "", website: "", service: "", budget: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (state.name.trim().length < 2) errs.name = "Enter your name so we know who to reply to.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email)) errs.email = "Enter an email like you@company.com.";
    if (state.message.trim().length < 10) errs.message = "Tell us a little more — one or two sentences is enough.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setDone(true);
    } catch (err: any) {
      setErrors({ form: err.message || "Message failed to send. Email hello@riverside.digital instead." });
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="form-success" role="status">
        <strong>Message sent. We reply within one business day.</strong>
        <p style={{ margin: "8px 0 0" }}>Thanks for writing — check your inbox for a short confirmation and next steps.</p>
      </div>
    );
  }

  const set = (k: keyof typeof state) => (e: any) => setState((s) => ({ ...s, [k]: e.target.value }));

  return (
    <form onSubmit={submit} noValidate aria-label="Project enquiry form">
      <div className="field">
        <label htmlFor="cf-name">Your Name</label>
        <input id="cf-name" value={state.name} onChange={set("name")} autoComplete="name" required />
        {errors.name && <p className="error">{errors.name}</p>}
      </div>
      <div className="field">
        <label htmlFor="cf-email">Email Address</label>
        <input id="cf-email" type="email" value={state.email} onChange={set("email")} autoComplete="email" required />
        {errors.email && <p className="error">{errors.email}</p>}
      </div>
      <div className="grid g2">
        <div className="field">
          <label htmlFor="cf-company">Company Name</label>
          <input id="cf-company" value={state.company} onChange={set("company")} autoComplete="organization" />
        </div>
        <div className="field">
          <label htmlFor="cf-website">Website</label>
          <input id="cf-website" value={state.website} onChange={set("website")} placeholder="yourbrand.com" autoComplete="url" />
          <p className="help">Enter a website like yourbrand.com</p>
        </div>
      </div>
      <div className="grid g2">
        <div className="field">
          <label htmlFor="cf-service">What Are You Looking For?</label>
          <select id="cf-service" value={state.service} onChange={set("service")}>
            <option value="">Choose one</option>
            {SERVICES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cf-budget">Estimated Budget</label>
          <select id="cf-budget" value={state.budget} onChange={set("budget")}>
            <option value="">Choose one</option>
            {BUDGETS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="cf-message">Tell Us What You Have in Mind</label>
        <textarea id="cf-message" value={state.message} onChange={set("message")} required />
        {errors.message && <p className="error">{errors.message}</p>}
      </div>
      {errors.form && <p className="error">{errors.form}</p>}
      <button className="btn primary" type="submit" disabled={sending}>
        {sending ? "Sending…" : "Send Us a Note"}
      </button>
    </form>
  );
}
