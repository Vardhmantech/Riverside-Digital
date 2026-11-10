import type { Metadata } from "next";
import { getPublicContent } from "@/lib/site";
import { CloseCta, Marquee } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";

export const metadata: Metadata = { title: "About", description: "Founded 2013, remote-first. What we believe, what we hold steady, and how the work actually runs." };

function splitAtComma(text: string): [string, string] {
  const at = text.lastIndexOf(",");
  return at === -1 ? [text, ""] : [text.slice(0, at + 1), text.slice(at + 1).trim()];
}

function splitAtSentence(text: string): [string, string] {
  const at = text.indexOf(". ");
  return at === -1 ? [text, ""] : [text.slice(0, at + 1), text.slice(at + 2)];
}

const RHYTHMS = /(weekly notes|monthly reviews|a shared board|any time)/i;

function Rhythms({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <>
      {text.split(RHYTHMS).map((part, i) =>
        RHYTHMS.test(part) ? <em key={i}>{part}</em> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

export default async function AboutPage() {
  const content = await getPublicContent();
  const story = content.page("about", "story");
  const vision = content.page("home", "vision");
  const principles = content.page("about", "principles");
  const how = content.page("about", "how");
  const cta: any = content.page("shared", "cta");

  const bodyParas = (story?.body || "").split("\n").filter(Boolean);
  const [visionLead, visionTail] = splitAtSentence(
    vision?.headline || "We don't run campaigns. We build engines.",
  );
  const pullLine = vision?.pullLine || "Calm surface, deep current.";
  const [howLead, howTail] = splitAtComma(how?.headline || "Small team, senior hands.");

  return (
    <PageShell phase="sunset" mascotX={66} mascotScale={0.8}>
      <div className="wrap">
        <section className="block" aria-labelledby="ab-h">
          <p className="kicker">{story?.kicker || "About"}</p>
          <h1 className="section-title" id="ab-h">
            {story?.headline || "A Different Current in Digital."}
          </h1>
          {bodyParas.length > 0 ? (
            bodyParas.map((line: string, i: number) =>
              i === 0 ? (
                <p className="lead" key={i}>{line}</p>
              ) : (
                <p className="lead mt" key={i}>{line}</p>
              ),
            )
          ) : (
            <p className="lead">
              Riverside Digital believes great brands aren't merely built; they're thoughtfully imagined and distinctively expressed.
            </p>
          )}
        </section>
      </div>

      <div className="band-mist">
        <div className="wrap">
          {vision ? (
            <section className="block" id="vision" aria-labelledby="vs-h" style={{ paddingTop: 48 }}>
              <p className="kicker">01 · {vision.kicker || "Our vision"}</p>
              <h2 className="section-title" id="vs-h">
                <span>{visionLead}</span>
                {visionTail ? <em> {visionTail}</em> : null}
              </h2>
              <p className="lead">
                {vision.body}
              </p>
              {pullLine ? <p className="zf-pull mt">{pullLine}</p> : null}
            </section>
          ) : null}

          {principles ? (
            <section className="block" id="principles" aria-labelledby="pr-h" style={{ paddingTop: 24 }}>
              <p className="kicker">02 · {principles.kicker || "Principles"}</p>
              <h2 className="section-title" id="pr-h">{principles.headline || "What we hold steady."}</h2>
              <p className="lead">{principles.body}</p>
              <div className="grid g3 mt">
                {(principles.items || []).map((item: any) => (
                  <div className="card" key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {how ? (
            <section className="block" id="practice" aria-labelledby="hw-h" style={{ paddingTop: 24 }}>
              <p className="kicker">03 · {how.kicker || "How we work"}</p>
              <h2 className="section-title" id="hw-h">
                <span>{howLead}</span>
                {howTail ? <em> {howTail}</em> : null}
              </h2>
              <p className="lead reading">
                <Rhythms text={how.body} />
              </p>
              <div className="grid g2 mt">
                <div className="card">
                  <h3>What you can always check</h3>
                  <ul>
                    <li>Weekly notes — what moved, what stalled, what is next.</li>
                    <li>Monthly reviews — what changed for customers, plainly written.</li>
                    <li>A shared board — the live state of the work, any time.</li>
                  </ul>
                </div>
                <div className="card">
                  <h3>Who you work with</h3>
                  <p>
                    The people doing the work — no account layer, no hand-offs, no
                    junior shadow doing the real thinking. Small team, senior hands,
                    on every engagement we take.
                  </p>
                  <p className="mt">
                    It is why we keep a short client list on purpose: attention you
                    can feel is the product.
                  </p>
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </div>

      <Marquee words={["Social media marketing", "AI marketing automation", "Brand marketing", "Content systems", "Email flows", "SEO foundations"]} />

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
