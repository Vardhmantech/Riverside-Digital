import type { CSSProperties, ReactNode } from "react";
import { ContactForm } from "@/components/ContactForm";
import { WorkCarousel, type WorkItem } from "./WorkCarousel";
import { Accent } from "./Accent";

type PageDoc = {
  kicker?: string;
  headline?: string;
  body?: string;
  buttonLabel?: string;
  buttonLink?: string;
  secondaryLabel?: string;
  secondaryLink?: string;
  linkLabel?: string;
  linkHref?: string;
  pullLine?: string;
  sampleScores?: number[];
  privacy?: string;
  email?: string;
  note?: string;
  steps?: { n: number | string; title: string; text: string }[];
  items?: { title: string; text: string }[];
} | undefined;

type ServiceDoc = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description?: string;
  included?: string[];
};

type PortfolioDoc = WorkItem & { featured?: boolean };

type StatDoc = { id: string; value: string; label: string; client: string };

const CATS = ["Brand Clarity", "Social Presence", "Content Strategy", "SEO Visibility", "Automation Readiness"];


function Eyebrow({ children, d = 0 }: { children: ReactNode; d?: number }) {
  return (
    <p className="zf-eyebrow zf-reveal" style={{ "--d": d } as CSSProperties}>
      <span className="zf-eyebrow__mark" aria-hidden="true" />
      {children}
    </p>
  );
}

function Arrow() {
  return (
    <span className="zf-arrow" aria-hidden="true">
      →
    </span>
  );
}

function ServiceIcon({ i }: { i: number }) {
  if (i % 3 === 1) {
    return (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="4.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M20 5.5v6M20 28.5v6M5.5 20h6M28.5 20h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="20" cy="5.5" r="2.4" fill="currentColor" />
        <circle cx="34.5" cy="20" r="2.4" fill="currentColor" />
        <path d="M9 9l4.2 4.2M26.8 26.8L31 31" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity=".55" />
      </svg>
    );
  }
  if (i % 3 === 2) {
    return (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path d="M20 5.5L34.5 20 20 34.5 5.5 20 20 5.5z" stroke="currentColor" strokeWidth="1.4" />
        <path d="M20 12.5L27.5 20 20 27.5 12.5 20 20 12.5z" stroke="currentColor" strokeWidth="1.2" opacity=".6" />
        <circle cx="20" cy="20" r="2.6" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="11" cy="28.5" r="4.2" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="29" cy="28.5" r="4.2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M17.3 15.6l-4.2 8.7M22.7 15.6l4.2 8.7M15.2 28.5h9.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/* Step icons for the audit journey — points carry icons, not numbers. */
export function StepIcon({ i }: { i: number }) {
  if (i % 3 === 1) {
    // scan — radar sweep
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.3" />
        <path d="M10 2.5v3M10 14.5v3M2.5 10h3M14.5 10h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M4.7 4.7l2 2M13.3 13.3l2 2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity=".55" />
      </svg>
    );
  }
  if (i % 3 === 2) {
    // win — laurel star
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M10 3l1.9 3.9 4.3.6-3.1 3 .7 4.2L10 12.7l-3.8 2 .7-4.2-3.1-3 4.3-.6L10 3z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    );
  }
  // enter — door with arrow
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M8 3.5h8.5v13H8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 10h8M8.5 7.5L11 10l-2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HomeSlide({ intro }: { intro: PageDoc }) {
  const headline = intro?.headline || "We Turn Brands Into Movements.";
  const lower = headline.toLowerCase();
  const marker = lower.includes(" into ") ? " into " : lower.includes(" with ") ? " with " : lower.includes(" was ") ? " was " : "";
  const split = marker ? lower.indexOf(marker) : -1;
  const first = split > 0 ? headline.slice(0, split) : headline;
  const second = split > 0 ? headline.slice(split + 1) : "";
  const accent = second.toLowerCase().includes("the point.") ? "the point." : second.toLowerCase().includes("movements.") ? "Movements." : "point of view.";

  return (
    <div className="zf-slide-body zf-home">
      <div className="zf-home__copy">
        <Eyebrow d={0}>{intro?.kicker || "Bold ideas. Real impact."}</Eyebrow>

        <h1 className="zf-display zf-display--hero zf-reveal" style={{ "--d": 1 } as CSSProperties} tabIndex={-1}>
          <span className="zf-line">{first}</span>
          {second ? (
            <span className="zf-line">
              <Accent text={second} phrase={accent} />
            </span>
          ) : null}
        </h1>

        <p className="zf-body zf-home__body zf-reveal" style={{ "--d": 3 } as CSSProperties}>
          {intro?.body ||
            "A creative marketing agency built for ambitious brands. We blend strategy, creativity and technology to help you grow, stand out and make a lasting impact."}
        </p>

        <div className="zf-actions zf-reveal" style={{ "--d": 4 } as CSSProperties}>
          <a href={intro?.buttonLink || "/portfolio"} className="zf-btn">
            {intro?.buttonLabel || "Explore Our Work"} <Arrow />
          </a>
        </div>
      </div>
    </div>
  );
}

export function AboutSlide({ story }: { story: PageDoc }) {
  // Fixed headline (client copy): "A Different Current" / "in" + gold italic "Digital Era".
  const lead = "A Different Current";
  const accent = "Digital Era";
  const body = story?.body ||
    "Founded in 2013 and remote-first since the start. We are a small senior team that prefers fewer clients and longer rivers — work that compounds instead of campaigns that evaporate.";
  const ctaHref = story?.buttonLink || "/about";

  return (
    <div className="zf-slide-body zf-about">
      <div className="zf-about__copy">
        <Eyebrow d={0}>{story?.kicker || "About"}</Eyebrow>
        <h2 className="zf-h2 zf-about__headline zf-reveal" style={{ "--d": 1 } as CSSProperties} tabIndex={-1}>
          <span className="zf-about__line">{lead}</span>
          {accent ? (
            <span className="zf-about__line zf-about__line--accent">
              <span className="zf-about__in">in </span><em>{accent}</em>
            </span>
          ) : null}
        </h2>
        <div className="zf-body zf-about__body zf-reveal" style={{ "--d": 2 } as CSSProperties}>
          {body.split("\n").map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
        {story?.pullLine ? (
          <p className="zf-pull zf-about__pull zf-reveal" style={{ "--d": 2 } as CSSProperties}>
            {story.pullLine}
          </p>
        ) : null}
        <div className="zf-about__actions zf-reveal" style={{ "--d": 3 } as CSSProperties}>
          <a
            href={ctaHref}
            {...(ctaHref.startsWith("#") ? {} : { "data-zf-page": true })}
            className="zf-btn zf-about__cta"
          >
            {story?.buttonLabel || "Read the full story"} <Arrow />
          </a>
        </div>
      </div>

      <div className="zf-about__bento zf-reveal" style={{ "--d": 3 } as CSSProperties}>
        {BENTO.map((b) => (
          <article className="zf-bento zf-bento--media" key={b.tag}>
            <img src={b.src} alt={b.alt} loading="lazy" />
            <span className="zf-bento__tag">{b.tag}</span>
          </article>
        ))}
      </div>

    </div>
  );
}

/* Team — CMS section home/founders. Each `body` line is one person:
   "Name | Role | Bio (4–5 lines) | /photo.jpg". Placeholders until filled from /admin. */
const TEAM_DEFAULT =
  "Vineet Prakash | Founder & Strategic Leader | A business leader driven by innovation, Vineet brings strategic foresight, global perspective and commercial acumen to Riverside Digital, with expertise in leadership, business development and technology-led transformation.\n" +
  "Rishabh Tyagi | Founder & Creative Director | A raconteur at heart, Rishabh is a writer, director and creative strategist with an instinct for the extraordinary. Blending astute storytelling with strategic ingenuity, he founded Riverside Digital to challenge convention, cultivate distinctive brand identities.";

const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

// Portraits by name, used when the CMS line has no photo of its own.
const TEAM_PHOTOS: Record<string, string> = {
  "vineet prakash": "/team/vineet-prakash.webp",
  "rishabh tyagi": "/team/rishabh-tyagi.webp",
};

export function teamPeople(team?: PageDoc) {
  return (team?.body || TEAM_DEFAULT)
    .split("\n")
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((f) => f[0])
    .map(([name, role, bio, photo]) => [name, role, bio, photo || TEAM_PHOTOS[name.toLowerCase()] || ""])
    .slice(0, 2);
}

/** The two member cards. The deck animates them with `.zf-reveal`; pages
    pass `page` and use their own `data-reveal` scroll reveal instead. */
export function TeamGrid({ team, page }: { team?: PageDoc; page?: boolean }) {
  return (
    <ul className="zf-team__grid">
      {teamPeople(team).map(([name, role, bio, photo], i) => (
        <li
          className={page ? "zf-member" : "zf-member zf-reveal"}
          key={name + i}
          {...(page ? { "data-reveal": "" } : {})}
          style={{ "--d": page ? `${240 + i * 120}ms` : 2 + i } as CSSProperties}
        >
          <figure className="zf-member__photo">
            {photo ? <img src={photo} alt={`Portrait of ${name}`} loading="lazy" /> : <span aria-hidden="true">{initials(name)}</span>}
          </figure>
          <div className="zf-member__text">
            <h3 className="zf-member__name">{name}</h3>
            {role ? <p className="zf-member__role">{role}</p> : null}
            {bio ? <p className="zf-member__bio">{bio}</p> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function TeamSlide({ team }: { team?: PageDoc }) {
  return (
    <div className="zf-slide-body zf-team">
      <div className="zf-team__head">
        <Eyebrow d={0}>{team?.kicker || "The minds behind it"}</Eyebrow>
        <h2 className="zf-h2 zf-team__headline zf-reveal" style={{ "--d": 1 } as CSSProperties} tabIndex={-1}>
          {team?.headline || "Our"} <em>Team.</em>
        </h2>
      </div>
      <TeamGrid team={team} />
    </div>
  );
}

/* Real campaign art in the About image wall — pulled from the live portfolio. */
const BENTO = [
  { src: "/work/anaptyss/anaptyss-alfa-eagle.jpg", tag: "Anaptyss · Alfa", alt: "Anaptyss Alfa campaign creative: an eagle's gaze with 'Accuracy comes with experience'" },
  { src: "/work/prism/prism-balloon.webp", tag: "Prism7 · Move higher", alt: "Prism7 Group campaign creative: a hot-air balloon rising over canyon country" },
  { src: "/work/kajaria/kajaria-klubb-extra.jpg", tag: "Kajaria · Klubb 1000", alt: "Kajaria Klubb 1000 plywood creative: a wrecking ball shattering against the board" },
];

/* Services slide copy (client-approved); cards keep their CMS links/slugs. */
const SERVICES_COPY = {
  headline: "Three Disciplines. One Distinctive Direction.",
  body: "We bring strategy, creativity and technology together to help brands grow, connect and stand apart.",
  link: "Explore our services",
  cards: [
    { title: "Social Media Marketing", text: "Building conversations, communities and brand presence." },
    { title: "AI Marketing Automation", text: "Smarter systems. Less repetitive work. More growth." },
    { title: "Brand Marketing", text: "Distinctive identities that make brands unforgettable." },
  ],
};

export function ServicesSlide({
  intro,
  services,
}: {
  intro: PageDoc;
  services: ServiceDoc[];
}) {
  return (
    <div className="zf-slide-body zf-services">
      <div className="zf-slide-head">
        <div>
          <Eyebrow d={0}>{intro?.kicker || "Services"}</Eyebrow>
          <h2 className="zf-h2 zf-reveal" style={{ "--d": 1 } as CSSProperties} tabIndex={-1}>
            <Accent text={SERVICES_COPY.headline} phrase="One Distinctive Direction." />
          </h2>
        </div>
        <div className="zf-slide-head__side">
          <p className="zf-body zf-reveal" style={{ "--d": 2 } as CSSProperties}>
            {SERVICES_COPY.body}
          </p>
          <a href={intro?.linkHref || "/services"} data-zf-page className="zf-link zf-reveal" style={{ "--d": 3 } as CSSProperties}>
            {SERVICES_COPY.link} <Arrow />
          </a>
        </div>
      </div>

      <div className="zf-service-row">
        {services.slice(0, 4).map((s, i) => (
          <a
            key={s.id}
            href={`/services#svc-${s.slug}`}
            data-zf-page
            className="zf-service-card zf-reveal"
            style={{ "--d": 2 + i, "--arc": i } as CSSProperties}
            aria-label={`${s.title}. Read more about this service.`}
          >
            <span className="zf-service-card__icon" aria-hidden="true">
              <ServiceIcon i={i} />
            </span>
            <h3>
              <span className="zf-service-card__num">{String(i + 1).padStart(2, "0")}.</span> {SERVICES_COPY.cards[i]?.title ?? s.title}
            </h3>
            <p>{SERVICES_COPY.cards[i]?.text ?? s.summary}</p>
            <span className="zf-service-card__link">
              Explore <Arrow />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function WorkSlide({
  proof,
  items,
  stats,
  total,
}: {
  proof: PageDoc;
  items: PortfolioDoc[];
  stats: StatDoc[];
  total: number;
}) {
  return (
    <div className="zf-slide-body zf-work">
      <div className="zf-slide-head">
        <div>
          <Eyebrow d={0}>{proof?.kicker || "Proof"}</Eyebrow>
          <h2 className="zf-h2 zf-reveal" style={{ "--d": 1 } as CSSProperties} tabIndex={-1}>
            <Accent text={proof?.headline || "Outcomes, not activity reports."} phrase="activity reports." />
          </h2>
        </div>
        <div className="zf-slide-head__side">
          <p className="zf-body zf-reveal" style={{ "--d": 2 } as CSSProperties}>
            {proof?.body || "A few recent engagements. Every number names its client."}
          </p>
          <a href={proof?.linkHref || "/portfolio"} data-zf-page className="zf-link zf-reveal" style={{ "--d": 3 } as CSSProperties}>
            {proof?.linkLabel || "See the portfolio"} <Arrow />
          </a>
        </div>
      </div>

      <div className="zf-work__main">
        <WorkCarousel items={items} />
        <div className="zf-statline zf-reveal" style={{ "--d": 4 } as CSSProperties} aria-label="Selected results">
          {stats.slice(0, 4).map((s) => (
            <div className="zf-statline__item" key={s.id}>
              <span className="zf-statline__value">{s.value}</span>
              <span className="zf-statline__label">
                {s.label}
                <i aria-hidden="true"> · </i>
                <span className="zf-statline__client">{s.client}</span>
              </span>
            </div>
          ))}
          <span className="zf-statline__count">
            {String(total).padStart(2, "0")} stories
          </span>
        </div>
      </div>
    </div>
  );
}

export function AuditSlide({
  audit,
  privacy,
}: {
  audit: PageDoc;
  privacy?: string;
}) {
  const scores: number[] = audit?.sampleScores || [78, 64, 71, 69, 58];
  const overall = Math.round(scores.reduce((a: number, b: number) => a + b, 0) / Math.max(scores.length, 1));
  const steps = [
    { title: "Enter", desc: "Website or handle. No signup." },
    { title: "Scan", desc: "Five scores in about a minute." },
    { title: "Win", desc: "Quick wins for this week." },
  ];

  return (
    <div className="zf-slide-body zf-audit">
      <div className="zf-audit__grid">
        <div className="zf-audit__copy">
          <Eyebrow d={0}>{audit?.kicker || "Free AI audit"}</Eyebrow>
          <h2 className="zf-h2 zf-reveal" style={{ "--d": 1 } as CSSProperties} tabIndex={-1}>
            <Accent text={audit?.headline || "An honest marketing audit. In 60 seconds."} phrase="60 Seconds" />
          </h2>
          <p className="zf-body zf-reveal" style={{ "--d": 2 } as CSSProperties}>
            {audit?.body ||
              "Enter your website or social handle. We check brand clarity, social presence, content, SEO, and automation readiness — then show quick wins you can act on this week."}
          </p>

          <div className="zf-audit__steps zf-reveal" style={{ "--d": 3 } as CSSProperties}>
            {steps.map((s, i) => (
              <div key={s.title}>
                <i className="zf-audit__coin" aria-hidden="true">
                  <StepIcon i={i} />
                </i>
                <strong>{s.title}</strong>
                <span>{s.desc}</span>
              </div>
            ))}
          </div>

          <div className="zf-actions zf-reveal" style={{ "--d": 4 } as CSSProperties}>
            <a href={audit?.buttonLink || "/audit"} data-zf-page className="zf-btn">
              {audit?.buttonLabel || "Run the audit"} <Arrow />
            </a>
            <span className="zf-audit__time">{audit?.pullLine || "About 60 seconds"}</span>
          </div>

          {privacy ? <p className="zf-audit__privacy zf-reveal" style={{ "--d": 5 } as CSSProperties}>{privacy}</p> : null}
        </div>

        <div className="zf-panel zf-sample zf-reveal" style={{ "--d": 2 } as CSSProperties}>
          <div className="zf-sample__head">
            <p className="zf-panel__label">Sample audit</p>
            <span>Five signals</span>
          </div>
          <div className="zf-sample__score">
            <div
              className="zf-sample__ring"
              role="img"
              aria-label={`Sample overall score ${overall} out of 100`}
            >
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle className="zf-sample__ring-track" cx="60" cy="60" r="52" pathLength={100} />
                <circle className="zf-sample__ring-fill" cx="60" cy="60" r="52" pathLength={100} style={{ "--p": overall } as CSSProperties} />
              </svg>
              <span className="zf-sample__ring-value">
                {overall}
                <em>/100</em>
              </span>
              <span className="zf-sample__ring-label">Overall</span>
            </div>
            <div className="zf-sample__rows">
              {CATS.map((cat, i) => {
                const value = scores[i] ?? 65;
                return (
                  <div className="zf-sample__row" key={cat}>
                    <div className="zf-sample__meta">
                      <span>{cat}</span>
                      <span>
                        {value}
                        <em>/100</em>
                      </span>
                    </div>
                    <span className="zf-sample__track" aria-hidden="true">
                      <i style={{ "--w": `${value}%`, "--wd": `${0.55 + i * 0.16}s` } as CSSProperties} />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="zf-sample__note">Sample scores. Run the audit for your own numbers.</p>
          <a href="/#contact" className="zf-link zf-sample__link">
            Talk it through <Arrow />
          </a>
        </div>
      </div>
    </div>
  );
}

export function ContactSlide({ contact }: { contact: PageDoc }) {
  return (
    <div className="zf-slide-body zf-contact">
      <div className="zf-contact__left">
        <div className="zf-contact__head">
          <Eyebrow d={0}>{contact?.kicker || "Contact"}</Eyebrow>
          <h2 className="zf-h2 zf-reveal" style={{ "--d": 1 } as CSSProperties} tabIndex={-1}>
            <Accent text={contact?.headline || "Tell us about the river ahead."} phrase="Let's Give It Momentum." />
          </h2>
          <p className="zf-body zf-reveal" style={{ "--d": 2 } as CSSProperties}>
            {contact?.body || "Share a few details and we reply within one business day with next steps and a start date."}
          </p>
        </div>

        <aside className="zf-contact__aside zf-reveal" style={{ "--d": 3 } as CSSProperties}>
          <div className="zf-contact__direct">
            <p className="zf-panel__label">Direct</p>
            <a href={`mailto:${contact?.email || "hello@riverside.digital"}`} className="zf-contact__email">
              {contact?.email || "hello@riverside.digital"}
            </a>
          </div>

          <a href="#home" className="zf-link zf-contact__back">
            Back to start <span aria-hidden="true">↑</span>
          </a>
        </aside>
      </div>

      <div className="zf-panel zf-contact__form zf-reveal" style={{ "--d": 2 } as CSSProperties}>
        <ContactForm />
      </div>
    </div>
  );
}
