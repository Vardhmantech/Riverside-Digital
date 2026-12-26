import type { Metadata } from "next";
import { workLd, pageLd, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import type { CSSProperties } from "react";
import { getPublicContent } from "@/lib/site";
import { CloseCta } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";
import { AboutMotion } from "@/components/zf/AboutMotion";
import { WorkGrid } from "@/components/WorkGrid";
import { Accent } from "@/components/zf/Accent";

const rv = (d: number): CSSProperties => ({ "--d": `${d}ms` } as CSSProperties);

const DESCRIPTION =
  "See campaigns for Kajaria, WAGO India, Anaptyss, Prism7 and Jindal Textile, plus ad films for Dettol, Rallis India and Dhanuka Agritech.";

export const metadata: Metadata = pageMeta({ title: "Our Work: Brand, Social & Film Campaigns", description: DESCRIPTION, path: "/portfolio" });

export default async function PortfolioPage() {
  const content = await getPublicContent();
  const approach = content.page("portfolio", "approach");
  const approachParas = (approach?.body || "")
    .split("\n")
    .filter(Boolean);
  const cta: any = content.page("shared", "cta");
  // Client ask: Prism7 Group and Dhanuka Agritech always lead the Work grid.
  const pin = (c: string) => [/prism/i, /dhanuka/i].findIndex((r) => r.test(c || ""));
  const items = [...content.portfolio].sort((a: any, b: any) => {
    const pa = pin(a.client), pb = pin(b.client);
    return (pa < 0 ? 99 : pa) - (pb < 0 ? 99 : pb);
  });

  return (
    <PageShell phase="blue-hour" mascot={false} className="zf-page--portfolio">
      <JsonLd data={pageLd({ path: "/portfolio", name: "Our Work", description: DESCRIPTION, type: "CollectionPage", about: workLd(items) })} />
      <AboutMotion />
      <div className="wrap">
        <section className="block zf-hero-split" aria-labelledby="pf-h">
          {/* Hero copy (client-approved) */}
          <p className="kicker" data-reveal>Our Work</p>
          <h1 className="section-title" id="pf-h" data-reveal style={rv(90)}>
            <Accent text="Not to toot our own trumpet, but *we make noise.*" />
          </h1>
          <p className="lead mt" data-reveal style={rv(180)}>
            Campaigns, content and creative thinking, all under one roof. Take a look at what we&apos;ve been up to.
          </p>
          <div className="zf-hero-split__art zf-piano" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/zebrafant-piano.webp" alt="" width={1000} height={626} decoding="async" fetchPriority="high" />
          </div>
        </section>
      </div>

      <div className="band-mist">
        <div className="wrap">
          {items.length > 0 ? (
            <section className="block" id="work" aria-label="Selected work" style={{ paddingTop: 48 }}>
              <p className="kicker" data-reveal>01 · Selected work</p>
              <div className="mt" data-reveal>
                <WorkGrid items={items} />
              </div>
            </section>
          ) : null}

          <section className="block" id="approach" aria-labelledby="approach-h" style={{ paddingTop: items.length > 0 ? 24 : 48 }}>
            <p className="kicker" data-reveal>{approach?.kicker || "02 · How we work"}</p>
            <h2 className="section-title" id="approach-h" data-reveal style={rv(90)}>
              <Accent text={approach?.headline || "One Call. One System. One Number."} />
            </h2>
            {approachParas.length > 0
              ? approachParas.map((line: string, i: number) => (
                  <p className="zf-pf-manifesto" key={i} data-reveal style={rv(180 + i * 90)}>{line}</p>
                ))
              : (
                <>
                  <p className="zf-pf-manifesto" data-reveal style={rv(180)}>
                    Every engagement starts the same way: a positioning call that settles what the brand should stand
                    for, then a single system to carry it — content rhythm, site, follow-up automation — measured
                    against one metric the owner cares about.
                  </p>
                  <p className="zf-pf-manifesto" data-reveal style={rv(270)}>
                    No vanity post counts. When the number moves, the system keeps compounding.
                  </p>
                </>
              )}
          </section>

          <section className="block" id="trusted" aria-labelledby="trusted-h" style={{ paddingTop: 24 }}>
            <p className="kicker" data-reveal>03 · Trusted by</p>
            <h2 className="section-title" id="trusted-h" data-reveal style={rv(90)}>
              <Accent text="The Names Behind the Numbers." />
            </h2>
            <p className="lead" data-reveal style={rv(180)}>
              The brands behind the campaigns — the quiet part of the résumé.
            </p>
            <div className="logo-wall mt">
              {content.clients.map((c: any, i: number) => (
                <div className="logo-cell" key={c.id} data-reveal style={rv(240 + i * 70)}>{c.name}</div>
              ))}
            </div>
          </section>
        </div>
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
