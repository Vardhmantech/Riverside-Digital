import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getPublicContent } from "@/lib/site";
import { CloseCta } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";
import { AboutMotion } from "@/components/zf/AboutMotion";
import { WorkGrid } from "@/components/WorkGrid";
import { Accent } from "@/components/zf/Accent";

const rv = (d: number): CSSProperties => ({ "--d": `${d}ms` } as CSSProperties);

export const metadata: Metadata = {
  title: "Work",
  description:
    "Campaigns grouped by brand: Anaptyss, WAGO India, Prism7 Group, Kajaria, Jindal Textile Industries — plus brand films for Dettol, Rallis India and Dhanuka Agritech.",
};

export default async function PortfolioPage() {
  const content = await getPublicContent();
  const intro = content.page("portfolio", "intro");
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
    <PageShell phase="blue-hour" mascotX={69} mascotScale={0.8} className="zf-page--portfolio">
      <AboutMotion />
      <div className="wrap">
        <section className="block" aria-labelledby="pf-h">
          <p className="kicker" data-reveal>{intro?.kicker || "Work"}</p>
          <h1 className="section-title" id="pf-h" data-reveal style={rv(90)}>
            <Accent text={intro?.headline || "Proof, Not Promises."} />
          </h1>
          <p className="zf-pull" data-reveal style={rv(180)}>
            {intro?.pullLine || "The numbers our clients can point at."}
          </p>
          <p className="lead mt" data-reveal style={rv(260)}>
            {intro?.body ||
              "Campaigns grouped by brand — Anaptyss, WAGO India, Prism7 Group, Kajaria, Jindal Textile Industries, plus brand films for Dettol, Rallis India and Dhanuka Agritech. Every campaign, tied to a number or a named outcome."}
          </p>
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
