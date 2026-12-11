import { CONTACT_EMAIL } from "@/lib/contact";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { CloseCta } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";
import { Accent } from "@/components/zf/Accent";

export const metadata: Metadata = pageMeta({ title: "Privacy Policy", description: "What Riverside Digital stores, for how long, and who sees it. Written plainly.", path: "/privacy" });

const EMAIL = CONTACT_EMAIL;

export default function Privacy() {
  return (
    <PageShell phase="blue-hour" mascotX={74} mascotScale={0.78}>
      <div className="wrap">
        <section className="block" aria-labelledby="pr-h">
          <p className="kicker">Legal</p>
          <h1 className="section-title" id="pr-h"><Accent text="Privacy, in plain words." /></h1>
          <p className="lead">
            We collect the minimum needed to reply to you and to run this site
            well. No data brokerage, no dark patterns, and nothing you have to
            email us to find out about — this page is the whole policy.
          </p>
        </section>
      </div>

      <div className="band-mist">
        <div className="wrap">
          <section className="block" id="store" aria-labelledby="st-h" style={{ paddingTop: 48 }}>
            <p className="kicker">01 · What we store</p>
            <h2 className="section-title" id="st-h"><Accent text="Only what the forms need." /></h2>
            <p className="lead">
              Two forms feed this site — the contact form and the free audit —
              and each asks for exactly one job's worth of fields.
            </p>
            <div className="grid g2 mt">
              <div className="card">
                <h3>Forms you send us</h3>
                <ul>
                  <li>Contact form: name, email, company, website, service, budget, and your message.</li>
                  <li>Audit form: your website or social handle — and your email only if you ask for the report.</li>
                </ul>
              </div>
              <div className="card">
                <h3>What the site measures</h3>
                <ul>
                  <li>Audit scores and a visitor hash, to limit abuse and measure usage.</li>
                  <li>Basic analytics: page views, and clicks on “Start a project” and “Run the audit”.</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="block" id="how-long" aria-labelledby="hl-h" style={{ paddingTop: 24 }}>
            <p className="kicker">02 · How long</p>
            <h2 className="section-title" id="hl-h"><Accent text="As long as it is useful, then deleted." /></h2>
            <p className="lead">
              Leads are kept while the enquiry is active and for reasonable
              records afterwards. Audit inputs are kept so the tool can get
              better at what it scores. If you want your data reviewed or
              deleted, that is not a process with a queue: write to{" "}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and it is done by a person, promptly.
            </p>
          </section>

          <section className="block" id="sharing" aria-labelledby="sh-h" style={{ paddingTop: 24 }}>
            <p className="kicker">03 · Sharing</p>
            <h2 className="section-title" id="sh-h"><Accent text="We do not sell data." /></h2>
            <p className="lead">
              Full stop on the selling. Processors — hosting, email, analytics —
              see only what they need to run the service, under the agreements
              any responsible operator signs with them. Nobody else sees your
              data because nobody else needs it.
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
