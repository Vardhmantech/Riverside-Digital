import type { Metadata } from "next";
import { FOUNDERS_LD, pageLd, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import type { CSSProperties } from "react";
import { getPublicContent } from "@/lib/site";
import { CloseCta, Marquee } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";
import { AboutMotion } from "@/components/zf/AboutMotion";
import { SummitScene } from "@/components/zf/SummitScene";
import { Accent } from "@/components/zf/Accent";
import { ScrollClass } from "@/components/zf/ScrollClass";
import { TeamGrid } from "@/components/zf/Slides";

const rv = (d: number): CSSProperties => ({ "--d": `${d}ms` } as CSSProperties);

const DESCRIPTION =
  "Meet founders Vineet Prakash and Rishabh Tyagi, and see how Riverside Digital builds distinctive brands with strategy, creativity and honest work.";

export const metadata: Metadata = pageMeta({ title: "About Us: Founders, Vision & Values", description: DESCRIPTION, path: "/about" });

function splitAtSentence(text: string): [string, string] {
  const at = text.indexOf(". ");
  return at === -1 ? [text, ""] : [text.slice(0, at + 1), text.slice(at + 2)];
}

export default async function AboutPage() {
  const content = await getPublicContent();
  const story = content.page("about", "story");
  const vision = content.page("home", "vision");
  const principles = content.page("about", "principles");
  const how = content.page("about", "how");
  const cta: any = content.page("shared", "cta");
  const team = content.page("home", "founders"); // same CMS row as the home Team slide

  const bodyParas = (story?.body || "").split("\n").filter(Boolean);
  const visionParas = (vision?.body || "").split("\n").filter(Boolean);
  const howParas = (how?.body || "").split("\n").filter(Boolean);
  const howItems = how?.items || [];
  const [visionLead, visionTail] = splitAtSentence(
    vision?.headline || "We don't run campaigns. We build engines.",
  );
  const pullLine = vision?.pullLine || "Calm surface, deep current.";
  const [howLead, howTail] = splitAtSentence(how?.headline || "Small team, senior hands.");

  return (
    <PageShell phase="dusk" mascotX={56} mascotScale={1} className="zf-page--about" backdrop={<SummitScene />}>
      <JsonLd data={pageLd({ path: "/about", name: "About Us", description: DESCRIPTION, type: "AboutPage", about: FOUNDERS_LD })} />
      <AboutMotion />
      <ScrollClass name="zf-about-scrolled" at={0.35} />
      <div className="wrap">
        <section className="block zf-ab-sunrise-hero" aria-labelledby="ab-h">
          <p className="kicker" data-reveal>{story?.kicker || "About"}</p>
          <h1 className="section-title" id="ab-h" data-reveal style={rv(90)}>
            <HeadlineLines text={story?.headline || "A Different Current in Digital."} />
          </h1>
          {bodyParas.length > 0 ? (
            // One flowing paragraph, even when the CMS text has line breaks.
            <p className="lead" data-reveal style={rv(180)}>{bodyParas.join(" ")}</p>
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
              <p className="kicker" data-reveal>01 · {vision.kicker || "Our vision"}</p>
              <h2 className="section-title" id="vs-h" data-reveal style={rv(90)}>
                <span>{visionLead}</span>
                {visionTail ? <em> {visionTail}</em> : null}
              </h2>
              {visionParas.map((line: string, i: number) =>
                i === 0 ? (
                  <p className="lead" key={i} data-reveal style={rv(180)}>{line}</p>
                ) : (
                  <p className="lead mt" key={i} data-reveal style={rv(180 + i * 80)}>{line}</p>
                ),
              )}
              {pullLine ? <p className="zf-pull mt" data-reveal style={rv(460)}>{pullLine}</p> : null}
            </section>
          ) : null}

          {principles ? (
            <section className="block" id="principles" aria-labelledby="pr-h" style={{ paddingTop: 24 }}>
              <p className="kicker" data-reveal>02 · {principles.kicker || "Principles"}</p>
              <h2 className="section-title" id="pr-h" data-reveal style={rv(90)}><Accent text={principles.headline || "What we hold steady."} /></h2>
              {principles.body ? <p className="lead" data-reveal style={rv(180)}>{principles.body}</p> : null}
              <div className="grid g3 mt">
                {(principles.items || []).map((item: any, i: number) => (
                  <div className="card" key={item.title} data-reveal style={rv(240 + i * 120)}>
                    <p className="zf-page__cardnum">{String(i + 1).padStart(2, "0")}</p>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {how ? (
            <section className="block" id="practice" aria-labelledby="hw-h" style={{ paddingTop: 24 }}>
              <p className="kicker" data-reveal>03 · {how.kicker || "How we work"}</p>
              <h2 className="section-title" id="hw-h" data-reveal style={rv(90)}>
                {howTail ? (
                  <>
                    <span>{howLead}</span>
                    <em> {howTail}</em>
                  </>
                ) : (
                  <Accent text={howLead} />
                )}
              </h2>
              {howParas.map((line: string, i: number) =>
                i === 0 ? (
                  <p className="lead reading" key={i} data-reveal style={rv(180)}>{line}</p>
                ) : (
                  <p className="lead reading mt" key={i} data-reveal style={rv(180 + i * 80)}>{line}</p>
                ),
              )}
              {howItems.length > 0 ? (
                <div className="grid g3 mt">
                  {howItems.map((item: any, i: number) => (
                    <div className="card" key={item.title} data-reveal style={rv(380 + i * 120)}>
                      <p className="zf-page__cardnum">{String(i + 1).padStart(2, "0")}</p>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </section>
          ) : null}

          {/* Team — same cards and content as the home deck's Team slide. */}
          <section className="block zf-ab-team" id="team" aria-labelledby="tm-h" style={{ paddingTop: 24 }}>
            <p className="kicker" data-reveal>04 · {team?.kicker || "The minds behind it"}</p>
            <h2 className="section-title zf-team__headline" id="tm-h" data-reveal style={rv(90)}>
              {team?.headline || "Our"} <em>Team.</em>
            </h2>
            <div className="mt">
              <TeamGrid team={team} page />
            </div>
          </section>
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

/** "Not Another Agency. A Different Way of Thinking." → the second sentence
    starts its own line; the accent stays on its closing words. */
function HeadlineLines({ text }: { text: string }) {
  const at = text.search(/[.!?]\s+\S/);
  if (at < 0 || /\*/.test(text)) return <Accent text={text} />;
  return (
    <>
      {text.slice(0, at + 1)}{" "}
      <br />
      <Accent text={text.slice(at + 1).trim()} />
    </>
  );
}
