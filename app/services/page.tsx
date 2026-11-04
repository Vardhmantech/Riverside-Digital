import type { Metadata } from "next";
import Link from "next/link";
import { getPublicContent } from "@/lib/site";
import { CloseCta, Marquee } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";

export const metadata: Metadata = { title: "Services", description: "Three disciplines. One unified system: social media, AI automation, and brand." };

export default async function ServicesPage() {
  const content = await getPublicContent();
  const intro = content.page("services", "intro");
  const how = content.page("services", "how");
  const cta: any = content.page("shared", "cta");

  return (
    <PageShell phase="dusk" mascotX={68} mascotScale={0.82}>
      <div className="wrap">
        <section className="block" aria-labelledby="svc-h">
          <p className="kicker">{intro?.kicker || "Services"}</p>
          <h1 className="section-title" id="svc-h" style={{ fontSize: "var(--fs-hero)" }}>
            {intro?.headline || "Three disciplines. One unified system."}
          </h1>
          <p className="lead">{intro?.body}</p>
        </section>
      </div>

      <div className="band-mist">
        <div className="wrap">
          {content.services.map((s: any, i: number) => (
            <section key={s.id} className="block" aria-labelledby={`svc-${s.slug}`} style={{ paddingTop: i === 0 ? 48 : 24 }}>
              <p className="kicker">0{i + 1} · {s.title}</p>
              <h2 className="section-title" id={`svc-${s.slug}`}>{s.title}</h2>
              <p className="lead">{s.summary}</p>
              <p className="reading">{s.description}</p>
              <div className="grid g2 mt">
                <div className="card">
                  <h3>What is included</h3>
                  <ul>
                    {(s.included || []).map((x: string) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div className="card">
                  <h3>Who it is for</h3>
                  <p>{s.audience}</p>
                  <p className="mt">
                    <Link href="/contact" className="btn primary small">Start a project</Link>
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
          <p className="kicker">{how?.kicker || "How we work"}</p>
          <h2 className="section-title" id="how-h">{how?.headline || "A real sequence, not a menu."}</h2>
          <p className="lead">{how?.body}</p>
          <div className="steps mt">
            {(how?.steps || []).map((st: any) => (
              <div className="step" key={st.n}>
                <span className="n" aria-hidden="true">{st.n}</span>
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
