import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { getPublicContent } from "@/lib/site";
import { CloseCta } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";
import { AboutMotion } from "@/components/zf/AboutMotion";

export const metadata: Metadata = { title: "About", description: "Founded 2013, remote-first. Principles, how we work, and the engine we build." };

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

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

  const [headLead, headTail] = splitAtComma(story?.headline || "Calm agency, deep work.");
  const [visionLead, visionTail] = splitAtSentence(
    vision?.headline || "We don't run campaigns. We build engines.",
  );
  const [pullLead, pullTail] = splitAtComma(vision?.pullLine || "");
  const [howLead, howTail] = splitAtComma(how?.headline || "Small team, senior hands.");

  return (
    <PageShell phase="sunset" sky heroImage="/a1.png" className="zf-page--about">
      <AboutMotion />
      <noscript>
        <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      <section className="zf-ab-hero" aria-labelledby="ab-h">
        <div className="zf-ab-cover">
          <p className="zf-ab-kicker">{story?.kicker || "About"}</p>
          <h1 className="zf-ab-title" id="ab-h" tabIndex={-1}>
            <span>{headLead}</span>
            {headTail ? <em>{headTail}</em> : null}
          </h1>
          <p className="zf-ab-body">{story?.body}</p>
          <div className="zf-ab-cue" aria-hidden="true">
            <span>Scroll</span>
            <i>↓</i>
          </div>
        </div>
      </section>

      <div className="zf-ab-sheet">
        {vision ? (
          <section className="zf-ab-chapter zf-ab-chapter--split" id="vision" aria-labelledby="vs-h">
            <div className="zf-ab-aside">
              <span className="zf-ab-num">01</span>
              <span className="zf-ab-label">{vision.kicker || "Our vision"}</span>
            </div>
            <div className="zf-ab-main">
              <h2 className="zf-ab-h2" id="vs-h" data-reveal>
                <span>{visionLead}</span>
                {visionTail ? <em>{visionTail}</em> : null}
              </h2>
              <p className="zf-ab-lead" data-reveal style={delay(90)}>
                {vision.body}
              </p>
              {pullLead ? (
                <figure className="zf-ab-quote" data-reveal style={delay(170)}>
                  <blockquote>
                    {pullLead}
                    {pullTail ? <em> {pullTail}</em> : null}
                  </blockquote>
                </figure>
              ) : null}
            </div>
          </section>
        ) : null}

        <section className="zf-ab-chapter" id="principles" aria-labelledby="pr-h">
          <div className="zf-ab-aside">
            <span className="zf-ab-num">02</span>
            <span className="zf-ab-label">{principles?.kicker || "Principles"}</span>
          </div>
          <div className="zf-ab-main">
            <h2 className="zf-ab-h2" id="pr-h" data-reveal>
              {principles?.headline || "What we hold steady."}
            </h2>
            <p className="zf-ab-lead" data-reveal style={delay(90)}>
              {principles?.body}
            </p>
            <ul className="zf-ab-list" data-reveal style={delay(150)}>
              {(principles?.items || []).map((item: any, i: number) => (
                <li className="zf-ab-row" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="zf-ab-chapter" id="practice" aria-labelledby="hw-h">
          <div className="zf-ab-aside">
            <span className="zf-ab-num">03</span>
            <span className="zf-ab-label">{how?.kicker || "How we work"}</span>
          </div>
          <div className="zf-ab-main">
            <h2 className="zf-ab-h2" id="hw-h" data-reveal>
              <span>{howLead}</span>
              {howTail ? <em>{howTail}</em> : null}
            </h2>
            <p className="zf-ab-statement" data-reveal style={delay(90)}>
              <Rhythms text={how?.body} />
            </p>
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
