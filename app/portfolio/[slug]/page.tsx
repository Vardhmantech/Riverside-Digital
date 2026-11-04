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
          <h1 className="section-title" id="cs-h" style={{ fontSize: "var(--fs-hero)" }}>{item.client}</h1>
          <p className="metric">{item.headlineMetric}</p>
          <p className="stat-label">{item.metricLabel}</p>
          <p style={{ marginTop: 10 }}>
            <span className="tag">{item.sector}</span>
            {(item.serviceTags || []).map((t: string) => (
              <span className="tag" key={t}>{t}</span>
            ))}
          </p>
        </section>

        <section className="block" style={{ paddingTop: 0 }} aria-label="Case study detail">
          <div className="grid g2">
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
          {quote && (
            <blockquote className="card mt zf-quote">
              <p>“{quote.quote}”</p>
              <footer>
                {quote.person}, {quote.role} · {quote.company}
              </footer>
            </blockquote>
          )}
          {next && next.slug !== item.slug && (
            <p className="mt">
              Next case study: <Link href={`/portfolio/${next.slug}`}>{next.client} — {next.headlineMetric} {next.metricLabel}</Link>
            </p>
          )}
        </section>
      </div>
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
