import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getPublicContent } from "@/lib/site";
import { ContactForm } from "@/components/ContactForm";
import { PageShell } from "@/components/zf/PageShell";
import { AboutMotion } from "@/components/zf/AboutMotion";
import { PointIcon } from "@/components/zf/icons";
import { WatchingEyes } from "@/components/zf/WatchingEyes";
import { Accent } from "@/components/zf/Accent";

const rv = (d: number): CSSProperties => ({ "--d": `${d}ms` } as CSSProperties);
// Icons per "what happens next" step — reply, conversation, course.
const STEP_KINDS = ["reply", "chat", "compass"];

export const metadata: Metadata = { title: "Contact", description: "Tell us where you are, where you'd like to go and what's standing in the way. We reply within one business day." };

export default async function ContactPage() {
  const content = await getPublicContent();
  const intro = content.page("contact", "pintro") || content.page("contact", "intro");
  const legacy = content.page("contact", "intro"); // email + note live here (deck reads this row too)
  const formRow = content.page("contact", "form");
  const next = content.page("contact", "next");
  const details = content.page("contact", "details");
  const steps = (next?.steps || []) as { n: number; title: string; text: string }[];
  const facts = (details?.facts || []) as { label: string; value: string }[];

  return (
    <PageShell phase="oasis-night" mascotX={80} mascotScale={0.72} className="zf-page--contact">
      <AboutMotion />
      <div className="wrap">
        <section className="block" aria-labelledby="ct-h">
          <p className="kicker" data-reveal>{intro?.kicker || "Contact"}</p>
          <h1 className="section-title" id="ct-h" data-reveal style={rv(90)}>
            <Accent text={intro?.headline || "Let's Put Some Ideas in Motion."} />
          </h1>
          {intro?.pullLine ? <p className="zf-pull" data-reveal style={rv(180)}>{intro.pullLine}</p> : null}
          {intro?.body ? <p className="lead mt" data-reveal style={rv(260)}>{intro.body}</p> : null}
        </section>
      </div>

      {/* The eyes keep one spot: the open gap between the hero and the form. */}
      <div className="wrap zf-hero-companion">
        <WatchingEyes />
      </div>

      <div className="band-mist">
        <div className="wrap">
          <section className="block" id="contact-form" aria-labelledby="ct-form-h" style={{ paddingTop: 48 }}>
            <p className="kicker" data-reveal>{formRow?.kicker || "Contact Form"}</p>
            <h2 className="section-title" id="ct-form-h" data-reveal style={rv(90)}>
              <Accent text={formRow?.headline || "First, Let's Get to Know Your Business."} />
            </h2>
            <div className="grid g2 mt" style={{ alignItems: "start" }}>
              <div className="card zf-contact-formcard" data-reveal>
                <ContactForm />
              </div>
              <div className="card" data-reveal style={rv(120)}>
                <h3>Direct</h3>
                <p>
                  <a href={`mailto:${legacy?.email || "hello@riverside.digital"}`}>{legacy?.email || "hello@riverside.digital"}</a>
                  <br />
                  {legacy?.note || "Remote-first, built worldwide."}
                </p>
              </div>
            </div>
          </section>

          {steps.length > 0 ? (
            <section className="block" id="next" aria-labelledby="ct-next-h" style={{ paddingTop: 24 }}>
              <p className="kicker" data-reveal>{next?.kicker || "What Happens Next?"}</p>
              <h2 className="section-title" id="ct-next-h" data-reveal style={rv(90)}>
                <Accent text={next?.headline || "No Mysterious Disappearances. Here's the Plan."} />
              </h2>
              <div className="steps mt">
                {steps.map((st, i) => (
                  <div className="step" key={st.n} data-reveal style={rv(180 + i * 120)}>
                    <span className="n" aria-hidden="true"><PointIcon kind={STEP_KINDS[i] || "chat"} /></span>
                    <div>
                      <strong>{st.title}</strong>
                      <p>{st.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {facts.length > 0 ? (
            <section className="block" id="details" aria-labelledby="ct-det-h" style={{ paddingTop: 24, paddingBottom: 72 }}>
              <p className="kicker" data-reveal>{details?.kicker || "Engagement Details"}</p>
              <div className="zf-facts mt">
                {facts.map((f) => (
                  <div className="zf-fact" key={f.label} data-reveal>
                    <span className="zf-fact__label">{f.label}</span>
                    <span className="zf-fact__value">{f.value}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </PageShell>
  );
}
