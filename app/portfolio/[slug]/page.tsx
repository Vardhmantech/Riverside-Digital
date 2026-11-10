import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicContent } from "@/lib/site";
import { CloseCta } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const { allPortfolio } = await getPublicContent();
    const p = allPortfolio.find((x: any) => x.slug === params.slug);
    if (!p) return { title: "Case study not found" };
    return {
      title: `${p.client} — case study`,
      description: `${p.client}: ${p.headlineMetric} ${p.metricLabel}. ${p.challenge || ""}`.slice(0, 160),
    };
  } catch {
    return { title: "Case study" };
  }
}

export default async function CaseStudy({ params }: { params: { slug: string } }) {
  const content = await getPublicContent();
  const item = content.allPortfolio.find((x: any) => x.slug === params.slug);
  if (!item || item.visible === false) notFound();
  const idx = content.allPortfolio.findIndex((x: any) => x.slug === params.slug);
  const next = content.allPortfolio[(idx + 1) % content.allPortfolio.length];
  const quote = content.testimonials.find((t: any) => t.id === item.testimonialId);
  const cta: any = content.page("shared", "cta");

  return (
    <PageShell phase="night" mascotX={78} mascotScale={0.74}>
      <div className="wrap">
        <section className="block" aria-labelledby="cs-h">
          <p className="kicker">
            <Link href="/portfolio">Portfolio</Link> · {item.sector}
          </p>
          <h1 className="section-title" id="cs-h">{item.client}</h1>
          <p className="metric">{item.headlineMetric}</p>
          <p className="stat-label">{item.metricLabel}</p>
          <p style={{ marginTop: 10 }}>
            <span className="tag">{item.sector}</span>
            {(item.serviceTags || []).map((t: string) => (
              <span className="tag" key={t}>{t}</span>
            ))}
          </p>
          <p className="lead mt">
            One number heads every story we write — this is {item.client}'s —
            and the chapters below show how it was earned: the challenge as we
            found it, the moves that changed it, and the results that followed.
          </p>
        </section>
      </div>

      <div className="band-mist">
        <div className="wrap">
          <section className="block" id="story" aria-labelledby="cs-story-h" style={{ paddingTop: 48 }}>
            <p className="kicker">01 · The story</p>
            <h2 className="section-title" id="cs-story-h">How the number was earned.</h2>
            <div className="grid g2 mt">
              <div className="card">
                <h3>Challenge</h3>
                <p>{item.challenge}</p>
              </div>
              <div className="card">
                <h3>What we did</h3>
                <p>{item.approach}</p>
              </div>
            </div>
            <div className="card mt">
              <h3>Results</h3>
              <ul>
                {(item.results || []).map((r: string) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </section>

          {quote ? (
            <section className="block" id="voice" aria-labelledby="cs-voice-h" style={{ paddingTop: 24 }}>
              <p className="kicker">02 · In their words</p>
              <h2 className="section-title" id="cs-voice-h">The client's own account.</h2>
              <blockquote className="card mt zf-quote">
                <p>“{quote.quote}”</p>
                <footer>
                  {quote.person}, {quote.role} · {quote.company}
                </footer>
              </blockquote>
            </section>
          ) : null}
        </div>
      </div>

      {next && next.slug !== item.slug ? (
        <div className="wrap">
          <section className="block" aria-labelledby="next-h">
            <p className="kicker">Keep reading</p>
            <h2 className="section-title" id="next-h">
              <Link href={`/portfolio/${next.slug}`}>{next.client}</Link>
            </h2>
            <p className="lead">
              {next.headlineMetric} {next.metricLabel} — {next.sector}.
            </p>
          </section>
        </div>
      ) : null}

      <CloseCta
        kicker={cta?.kicker || "Start"}
        headline={cta?.headline || "Let's build the engine."}
        body={cta?.body || "A short call, a clear plan, and a start date within two weeks."}
        primaryLabel={cta?.buttonLabel || "Start a project"}
        primaryHref={cta?.buttonLink || "/contact"}
        secondaryLabel={cta?.secondaryLabel || "Or run the audit first"}
        secondaryHref={cta?.secondaryLink || "/audit"}
      />
    </PageShell>
  );
}
