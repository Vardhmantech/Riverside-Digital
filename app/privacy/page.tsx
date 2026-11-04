import type { Metadata } from "next";
import { PageShell } from "@/components/zf/PageShell";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <PageShell phase="blue-hour" mascotX={74} mascotScale={0.78} className="zf-page--reading">
      <div className="wrap">
        <section className="block reading" aria-labelledby="pr-h">
          <p className="kicker">Legal</p>
          <h1 className="section-title" id="pr-h">Privacy</h1>
          <p>We collect the minimum needed to reply and to run the site well.</p>
          <h3>What we store</h3>
          <ul>
            <li>Contact and audit forms: name, email, company, website, and your message or audit input.</li>
            <li>Audit scores and a visitor hash to limit abuse and measure usage.</li>
            <li>Basic analytics: page views and clicks on “Start a project” and “Run the audit”.</li>
          </ul>
          <h3>How long</h3>
          <p>Leads are kept while the enquiry is active and for reasonable records afterwards. Audit inputs are kept to improve the tool. Write to hello@riverside.digital to review or delete your data.</p>
          <h3>Sharing</h3>
          <p>We do not sell data. Processors (hosting, email) see only what they need to run the service.</p>
        </section>
      </div>
    </PageShell>
  );
}
