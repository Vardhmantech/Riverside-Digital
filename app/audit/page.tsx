import type { Metadata } from "next";
import Link from "next/link";
import { getPublicContent } from "@/lib/site";
import { AuditForm } from "@/components/Audit";
import { CloseCta, Marquee } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";

export const metadata: Metadata = { title: "Free AI audit", description: "An honest marketing audit in 60 seconds. Five scores and quick wins." };

const SCORES: [string, string][] = [
  ["Brand Clarity", "Whether a new visitor can tell in seconds what you do, who it is for, and why it matters."],
  ["Social Presence", "Whether your channels show a rhythm someone could follow — and what replies actually look like."],
  ["Content Strategy", "Content pillars, cadence, and whether posts map to a plan rather than a mood."],
  ["SEO Visibility", "The basics a search engine needs: titles, structure, and pages that answer real questions."],
  ["Automation Readiness", "How much of your follow-up depends on memory — and where flows could carry it instead."],
];

export default async function AuditPage() {
  const content = await getPublicContent();
  const intro = content.page("audit", "intro");
  const cta: any = content.page("shared", "cta");

  return (
    <PageShell phase="night" mascotX={76} mascotScale={0.76}>
      <div className="wrap">
        <section className="block" aria-labelledby="au-h">
          <p className="kicker">{intro?.kicker || "Free AI audit"}</p>
          <h1 className="section-title" id="au-h">
            {intro?.headline || "An honest first look at your marketing."}
          </h1>
          <p className="lead">{intro?.body}</p>
          <div className="grid g2 mt" style={{ alignItems: "start" }}>
            <div className="card">
              <AuditForm />
            </div>
            <div>
              <div className="card">
                <h3>What you get</h3>
                <ul>
                  <li>Five scores: Brand Clarity, Social Presence, Content Strategy, SEO Visibility, Automation Readiness.</li>
                  <li>Quick wins you can act on this week.</li>
                  <li>Optional emailed report — only if you ask.</li>
                </ul>
              </div>
              <p className="zf-fineprint">
                {intro?.privacy || "We store your input and scores to improve the tool and follow up only if you ask."}
              </p>
              <p className="mt">
                <Link href="/contact" className="btn ghost">Start a project instead</Link>
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="band-mist">
        <div className="wrap">
          <section className="block" id="how" aria-labelledby="au-how-h" style={{ paddingTop: 48 }}>
            <p className="kicker">01 · How it works</p>
            <h2 className="section-title" id="au-how-h">One field. About sixty seconds.</h2>
            <p className="lead">
              The audit is deliberately blunt: it looks at the same five things a
              new customer would, then tells you where the gaps are — in plain
              language, with no pitch attached.
            </p>
            <div className="steps mt">
              <div className="step">
                <span className="n" aria-hidden="true">1</span>
                <div>
                  <strong>Share your website or social handle</strong>
                  <p>One field, no account, no sales call. Whatever you use most is the right answer.</p>
                </div>
              </div>
              <div className="step">
                <span className="n" aria-hidden="true">2</span>
                <div>
                  <strong>The audit reviews five dimensions</strong>
                  <p>Clarity, presence, content, search, and follow-up — scored for what they signal to a real customer.</p>
                </div>
              </div>
              <div className="step">
                <span className="n" aria-hidden="true">3</span>
                <div>
                  <strong>Read the scores and quick wins</strong>
                  <p>Results land in about sixty seconds. Anything you want to fix starts with the lowest score first.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="block" id="scores" aria-labelledby="au-scores-h" style={{ paddingTop: 24 }}>
            <p className="kicker">02 · The five scores</p>
            <h2 className="section-title" id="au-scores-h">What each score is looking at.</h2>
            <p className="lead">
              Every score asks one honest question. If the answer is weak, that is
              the fastest place to start.
            </p>
            <div className="steps mt">
              {SCORES.map(([label, text], i) => (
                <div className="step" key={label}>
                  <span className="n" aria-hidden="true">{i + 1}</span>
                  <div>
                    <strong>{label}</strong>
                    <p>{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <Marquee words={SCORES.map(([label]) => label)} />

      <CloseCta
        kicker={cta?.kicker || "Start"}
        headline={cta?.headline || "Let's build the engine."}
        body={cta?.body || "A short call, a clear plan, and a start date within two weeks."}
        primaryLabel={cta?.buttonLabel || "Start a project"}
        primaryHref={cta?.buttonLink || "/contact"}
      />
    </PageShell>
  );
}
