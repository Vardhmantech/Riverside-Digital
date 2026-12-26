import type { Metadata } from "next";
import { SERVICES_LD, pageLd, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import type { CSSProperties } from "react";
import Link from "next/link";
import { getPublicContent } from "@/lib/site";
import { CloseCta, Marquee } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";
import { AboutMotion } from "@/components/zf/AboutMotion";
import { PointIcon } from "@/components/zf/icons";
import { ServiceOrbit } from "@/components/zf/ServiceOrbit";
import { Accent } from "@/components/zf/Accent";

const rv = (d: number): CSSProperties => ({ "--d": `${d}ms` } as CSSProperties);
// How-we-work steps: Define, Design, Deliver, Develop.
const HOW_KINDS = ["define", "design", "deliver", "develop"];

const DESCRIPTION =
  "Social media marketing, AI marketing automation and brand marketing from one team: strategy, reels, copy, CRM workflows, positioning and brand voice.";

export const metadata: Metadata = pageMeta({ title: "Social, AI Automation & Brand Services", description: DESCRIPTION, path: "/services" });

export default async function ServicesPage() {
  const content = await getPublicContent();
  const intro = content.page("services", "pintro") || content.page("services", "intro");
  const how = content.page("services", "how");
  const cta: any = content.page("shared", "cta");
  const introParas = (intro?.body || "").split("\n").filter(Boolean);
  const howParas = (how?.body || "").split("\n").filter(Boolean);

  return (
    <PageShell phase="dusk" mascotX={68} mascotScale={0.82} className="zf-page--services">
      <JsonLd data={pageLd({ path: "/services", name: "Services", description: DESCRIPTION, type: "CollectionPage", about: SERVICES_LD })} />
      <AboutMotion />
      <div className="wrap">
        <section className="block zf-hero-split" aria-labelledby="svc-h">
          <p className="kicker" data-reveal>{intro?.kicker || "OUR AREAS OF EXPERTISE"}</p>
          <h1 className="section-title" id="svc-h" data-reveal style={rv(90)}>
            <Accent text={intro?.headline || "Different Disciplines. One Bigger Picture."} />
          </h1>
          {introParas.map((line: string, i: number) =>
            i === 0 ? (
              <p className="lead" key={i} data-reveal style={rv(180)}>{line}</p>
            ) : (
              <p className="lead mt" key={i} data-reveal style={rv(180 + i * 80)}>{line}</p>
            ),
          )}
          {content.services.length > 0 ? (
            <ServiceOrbit className="zf-hero-split__art" items={content.services.map((s: any) => ({ slug: s.slug, title: s.title }))} />
          ) : null}
        </section>
      </div>

      <div className="band-mist">
        <div className="wrap">
          {content.services.map((s: any, i: number) => (
            <section key={s.id} className="block" id={`svc-${s.slug}`} aria-labelledby={`svc-${s.slug}-h`} style={{ paddingTop: i === 0 ? 48 : 24 }}>
              <p className="kicker" data-reveal>0{i + 1} · {s.title}</p>
              <h2 className="section-title" id={`svc-${s.slug}-h`} data-reveal style={rv(90)}>
                <Accent text={s.headline || s.title} />
              </h2>
              {s.description ? <p className="lead" data-reveal style={rv(180)}>{s.description}</p> : null}
              <div className="grid g2 mt">
                <div className="card" data-reveal style={rv(240)}>
                  <h3>What we bring to the table</h3>
                  <ul>
                    {(s.included || []).map((x: string) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div className="card" data-reveal style={rv(360)}>
                  <h3>The result</h3>
                  {s.result ? <p className="zf-pull">{s.result}</p> : null}
                  <p className="mt">
                    <Link href="/contact" className="zf-btn">{s.ctaLabel || "Start a project"} <span className="zf-arrow" aria-hidden="true">→</span></Link>
                  </p>
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>

      <Marquee words={["Social media marketing", "AI marketing automation", "Brand marketing", "Content systems", "Follow-up flows"]} />

      <div className="wrap">
        <section className="block" aria-labelledby="how-h">
          <p className="kicker" data-reveal>{how?.kicker || "OUR WAY OF WORKING"}</p>
          <h2 className="section-title" id="how-h" data-reveal style={rv(90)}>
            <Accent text={how?.headline || "A Little Method. A Lot of Imagination."} />
          </h2>
          {howParas.map((line: string, i: number) => (
            <p className={i === 0 ? "lead" : "lead mt"} key={i} data-reveal style={rv(180 + i * 80)}>{line}</p>
          ))}
          <div className="steps mt">
            {(how?.steps || []).map((st: any, i: number) => (
              <div className="step" key={st.n} data-reveal style={rv(380 + i * 120)}>
                <span className="n" aria-hidden="true"><PointIcon kind={HOW_KINDS[i] || "define"} /></span>
                <div>
                  <strong>{st.title}</strong>
                  <p>{st.text}</p>
                </div>
              </div>
            ))}
          </div>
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
