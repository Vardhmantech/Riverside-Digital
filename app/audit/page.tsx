import type { Metadata } from "next";
import Link from "next/link";
import { getPublicContent } from "@/lib/site";
import { AuditForm } from "@/components/Audit";
import { PageShell } from "@/components/zf/PageShell";

export const metadata: Metadata = { title: "Free AI audit", description: "An honest marketing audit in 60 seconds. Five scores and quick wins." };

export default async function AuditPage() {
  const content = await getPublicContent();
  const intro = content.page("audit", "intro");

  return (
    <PageShell phase="night" mascotX={76} mascotScale={0.76}>
      <div className="wrap">
        <section className="block" aria-labelledby="au-h">
          <p className="kicker">{intro?.kicker || "Free AI audit"}</p>
          <h1 className="section-title" id="au-h" style={{ fontSize: "var(--fs-hero)" }}>
            {intro?.headline || "An honest first look at your marketing."}
          </h1>
          <p className="lead">{intro?.body}</p>
          <div className="grid g2 mt" style={{ alignItems: "start" }}>
            <div className="card">
              <AuditForm />
            </div>
            <div>
              <div className="card">
                <h3>What you get</h3>
                <ul>
                  <li>Five scores: Brand Clarity, Social Presence, Content Strategy, SEO Visibility, Automation Readiness.</li>
                  <li>Quick wins you can act on this week.</li>
                  <li>Optional emailed report — only if you ask.</li>
                </ul>
              </div>
              <p className="zf-fineprint">
                {intro?.privacy || "We store your input and scores to improve the tool and follow up only if you ask."}
              </p>
              <p className="mt">
                <Link href="/contact" className="btn ghost">Start a project instead</Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
