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
          <h1 className="section-title" id="ct-h">
            {intro?.headline || "Tell us about the river ahead."}
          </h1>
          <p className="lead">
            Share a few details and we reply within one business day with next
            steps and — if it is a fit — a start date. No forms that ask for your
            life story: five fields, one message, straight to the people who do
            the work.
          </p>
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
      </div>

      <div className="band-mist">
        <div className="wrap">
          <section className="block" id="begin" aria-labelledby="begin-h" style={{ paddingTop: 48 }}>
            <p className="kicker">01 · How an engagement runs</p>
            <h2 className="section-title" id="begin-h">{begin?.headline || "Let's build the engine."}</h2>
            <p className="lead">{begin?.body}</p>
            <div className="zf-facts">
              {(begin?.facts || []).map((f: any) => (
                <div className="zf-fact" key={f.label}>
                  <span className="zf-fact__label">{f.label}</span>
                  <span className="zf-fact__value">{f.value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="block" id="message" aria-labelledby="msg-h" style={{ paddingTop: 24 }}>
            <p className="kicker">02 · What helps your case</p>
            <h2 className="section-title" id="msg-h">What each field is for.</h2>
            <p className="lead">
              More specificity now means a sharper first reply — not a longer
              form to fill in later.
            </p>
            <div className="steps mt">
              <div className="step">
                <span className="n" aria-hidden="true">1</span>
                <div>
                  <strong>Company and website</strong>
                  <p>The context we read before anything else — who you are, what exists, where your message lives today.</p>
                </div>
              </div>
              <div className="step">
                <span className="n" aria-hidden="true">2</span>
                <div>
                  <strong>Service and budget</strong>
                  <p>The direction and the scale you have in mind, so the first reply is about fit, not guessing.</p>
                </div>
              </div>
              <div className="step">
                <span className="n" aria-hidden="true">3</span>
                <div>
                  <strong>The outcome you want</strong>
                  <p>What should be different three months from now — few words are fine; direction matters most.</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
