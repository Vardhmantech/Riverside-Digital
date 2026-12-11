import { CONTACT_EMAIL } from "@/lib/contact";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { CloseCta } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";
import { Accent } from "@/components/zf/Accent";

export const metadata: Metadata = pageMeta({ title: "Terms of Service", description: "Plain terms for a calm engagement: ownership, the free audit, and how project work runs.", path: "/terms" });

const EMAIL = CONTACT_EMAIL;

export default function Terms() {
  return (
    <PageShell phase="blue-hour" mascotX={74} mascotScale={0.78}>
      <div className="wrap">
        <section className="block" aria-labelledby="t-h">
          <p className="kicker">Legal</p>
          <h1 className="section-title" id="t-h"><Accent text="Plain terms for a calm engagement." /></h1>
          <p className="lead">
            Everything below fits on one page on purpose. We would rather spell
            out the whole relationship in plain language twice than in dense
            legalese once.
          </p>
        </section>
      </div>

      <div className="band-mist">
        <div className="wrap">
          <section className="block" id="ownership" aria-labelledby="ow-h" style={{ paddingTop: 48 }}>
            <p className="kicker">01 · Content and ownership</p>
            <h2 className="section-title" id="ow-h"><Accent text="This site, its words, its work." /></h2>
            <p className="lead">
              Content on this site is owned by Riverside Digital FZE LLC unless
              noted otherwise — the case studies describe engagements, and the
              names and numbers in them stay truthful to what the client allows.
            </p>
          </section>

          <section className="block" id="audit" aria-labelledby="fa-h" style={{ paddingTop: 24 }}>
            <p className="kicker">02 · The free audit</p>
            <h2 className="section-title" id="fa-h"><Accent text="A first look, not advice." /></h2>
            <p className="lead">
              The free AI audit is an automated first look at five dimensions of
              your marketing. It is a starting point for a conversation, not
              professional advice for your specific business, and it never sends
              you a report you did not ask for.
            </p>
          </section>

          <section className="block" id="working" aria-labelledby="wt-h" style={{ paddingTop: 24 }}>
            <p className="kicker">03 · Working together</p>
            <h2 className="section-title" id="wt-h"><Accent text="Monthly, without lock-in." /></h2>
            <p className="lead">
              Project work runs monthly with no long lock-in unless a specific
              proposal says otherwise. Scope, cadence, and the numbers we are
              accountable for are agreed in writing before the first invoice —
              the engagement should always be easy to keep and honest to end.
            </p>
          </section>

          <section className="block" id="questions" aria-labelledby="q-h" style={{ paddingTop: 24 }}>
            <p className="kicker">04 · Questions</p>
            <h2 className="section-title" id="q-h"><Accent text="One email, a person answers." /></h2>
            <p className="lead">
              Anything unclear in these terms — or anything you would like
              adjusted for your engagement — contact{" "}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. A short call resolves most
              questions faster than a redline ever has.
            </p>
          </section>
        </div>
      </div>

      <CloseCta
        kicker="Start"
        headline="Let's build the engine."
        body="A short call, a clear plan, and a start date within two weeks."
        primaryLabel="Start a project"
        primaryHref="/contact"
        secondaryLabel="Or run the audit first"
        secondaryHref="/audit"
      />
    </PageShell>
  );
}
