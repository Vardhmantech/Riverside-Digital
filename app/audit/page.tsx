import type { Metadata } from "next";
import { AUDIT_LD, pageLd, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import type { CSSProperties } from "react";
import { getPublicContent } from "@/lib/site";
import { AuditForm } from "@/components/Audit";
import { CloseCta, Marquee } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";
import { AboutMotion } from "@/components/zf/AboutMotion";
import { PointIcon } from "@/components/zf/icons";
import { AuditBot } from "@/components/zf/AuditBot";
import { Accent } from "@/components/zf/Accent";

const rv = (d: number): CSSProperties => ({ "--d": `${d}ms` } as CSSProperties);
// Five audit dimensions share the score categories; the how-steps mirror the deck.
const DIM_KINDS = ["eye", "people", "layout", "search", "bot"];
const HOW_KINDS = ["enter", "scan", "star"];

const DESCRIPTION =
  "Check your website, LinkedIn or Instagram for free. Get five marketing scores, quick wins and clear next steps in about a minute. No signup needed.";

export const metadata: Metadata = pageMeta({ title: "Free AI Marketing Audit in 60 Seconds", description: DESCRIPTION, path: "/audit" });

export default async function AuditPage() {
  const content = await getPublicContent();
  const intro = content.page("audit", "intro");
  const dims = content.page("audit", "dimensions");
  const how = content.page("audit", "how");
  const close = content.page("audit", "close");
  const dimensions = (dims?.items || []) as { title: string; text: string }[];
  const steps = (how?.steps || []) as { n: number; title: string; text: string }[];

  return (
    <PageShell phase="night" mascotX={56} mascotScale={0.76} className="zf-page--audit">
      <JsonLd data={pageLd({ path: "/audit", name: "Free AI Marketing Audit", description: DESCRIPTION, type: "WebPage", about: AUDIT_LD })} />
      <AboutMotion />
      <div className="wrap">
        <section className="block zf-hero-split" aria-labelledby="au-h">
          <p className="kicker" data-reveal>{intro?.kicker || "AI Marketing Audit"}</p>
          <h1 className="section-title" id="au-h" data-reveal style={rv(90)}>
            <Accent text={intro?.headline || "Is Your Marketing as Good as You Think It Is?"} />
          </h1>
          {intro?.pullLine ? <p className="zf-pull" data-reveal style={rv(180)}>{intro.pullLine}</p> : null}
          {intro?.body ? <p className="lead mt" data-reveal style={rv(260)}>{intro.body}</p> : null}
          <p className="mt" data-reveal style={rv(340)}>
            <a href={intro?.buttonLink || "#audit-form"} className="zf-btn">
              Run My Free AI Audit <span className="zf-arrow" aria-hidden="true">→</span>
            </a>
          </p>
          <AuditBot className="zf-hero-split__art zf-hero-art" />
        </section>
      </div>


      <div className="band-mist">
        <div className="wrap">
          <section className="block" id="audit-form" style={{ paddingTop: 48 }} aria-label="Run the audit">
            <AuditForm />
            {intro?.privacy ? (
              <p className="zf-fineprint" data-reveal style={{ textAlign: "center", maxWidth: 620, margin: "16px auto 0" }}>
                {intro.privacy}
              </p>
            ) : null}
          </section>

          {dimensions.length > 0 ? (
            <section className="block" id="dimensions" aria-labelledby="au-dim-h" style={{ paddingTop: 24 }}>
              <p className="kicker" data-reveal>{dims?.kicker || "What You'll Discover"}</p>
              <h2 className="section-title" id="au-dim-h" data-reveal style={rv(90)}>
                <Accent text={dims?.headline || "Five Dimensions. Five Reasons to Look Closer."} />
              </h2>
              <div className="steps mt">
                {dimensions.map((d, i) => (
                  <div className="step" key={d.title} data-reveal style={rv(180 + i * 120)}>
                    <span className="n" aria-hidden="true"><PointIcon kind={DIM_KINDS[i] || "search"} /></span>
                    <div>
                      <strong>{d.title}</strong>
                      <p>{d.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {steps.length > 0 ? (
            <section className="block" id="how" aria-labelledby="au-how-h" style={{ paddingTop: 24 }}>
              <p className="kicker" data-reveal>{how?.kicker || "How It Works"}</p>
              <h2 className="section-title" id="au-how-h" data-reveal style={rv(90)}>
                <Accent text={how?.headline || "Simplicity Is a Virtue. So Is Saving Time."} />
              </h2>
              <div className="steps mt">
                {steps.map((st, i) => (
                  <div className="step" key={st.n} data-reveal style={rv(180 + i * 120)}>
                    <span className="n" aria-hidden="true"><PointIcon kind={HOW_KINDS[i] || "star"} /></span>
                    <div>
                      <strong>{st.title}</strong>
                      <p>{st.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt" data-reveal style={rv(340)}>
                <a href={how?.buttonLink || "#audit-form"} className="zf-btn">
                  {how?.buttonLabel || "Put My Marketing to the Test"} <span className="zf-arrow" aria-hidden="true">→</span>
                </a>
              </p>
            </section>
          ) : null}
        </div>
      </div>

      <Marquee words={dimensions.map((d) => d.title)} />

      <CloseCta
        kicker={close?.kicker || "Start"}
        headline={close?.headline || "Knowledge Is Power. Knowing What to Do With It Is Better."}
        body={close?.body || "Your audit is a starting point, not a final verdict. Use the insights to refine your approach, strengthen your digital presence and make more informed marketing decisions. And if you'd like a second opinion, we're only a conversation away."}
        primaryLabel={close?.buttonLabel || "Let's Talk Strategy"}
        primaryHref={close?.buttonLink || "/contact"}
      />
    </PageShell>
  );
}
