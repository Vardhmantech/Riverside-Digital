import type { Metadata } from "next";
import { getPublicContent } from "@/lib/site";
import { ContactForm } from "@/components/ContactForm";
import { PageShell } from "@/components/zf/PageShell";

export const metadata: Metadata = { title: "Contact", description: "Tell us about the river ahead. We reply within one business day." };

export default async function ContactPage() {
  const content = await getPublicContent();
  const intro = content.page("contact", "intro");
  const begin = content.page("home", "begin");

  return (
    <PageShell phase="oasis-night" mascotX={80} mascotScale={0.72}>
      <div className="wrap">
        <section className="block" aria-labelledby="ct-h">
          <p className="kicker">{intro?.kicker || "Contact"}</p>
          <h1 className="section-title" id="ct-h" style={{ fontSize: "var(--fs-hero)" }}>
            {intro?.headline || "Tell us about the river ahead."}
          </h1>
          <p className="lead">{intro?.body}</p>
          <div className="grid g2 mt" style={{ alignItems: "start" }}>
            <div className="card zf-form--cols">
              <ContactForm />
            </div>
            <div>
              <div className="card">
                <h3>Direct</h3>
                <p>
                  <a href={`mailto:${intro?.email || "hello@riverside.digital"}`}>{intro?.email || "hello@riverside.digital"}</a>
                  <br />
                  {intro?.note || "Remote-first, built worldwide."}
                </p>
              </div>
              <div className="card mt">
                <h3>What happens next</h3>
                <ol style={{ margin: 0, paddingLeft: 20 }}>
                  <li>We reply within one business day.</li>
                  <li>A short call to map the current.</li>
                  <li>A clear plan and a start date within two weeks.</li>
                </ol>
              </div>
            </div>
          </div>
        </section>

        {begin ? (
          <section className="block" style={{ paddingTop: 0 }} aria-labelledby="begin-h">
            <div className="zf-panel zf-contact-begin">
              <p className="kicker">{begin.kicker || "Begin"}</p>
              <h2 className="section-title" id="begin-h">{begin.headline || "Let's build the engine."}</h2>
              <p className="lead">{begin.body}</p>
              <div className="zf-facts">
                {(begin.facts || []).map((f: any) => (
                  <div className="zf-fact" key={f.label}>
                    <span className="zf-fact__label">{f.label}</span>
                    <span className="zf-fact__value">{f.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </PageShell>
  );
}
