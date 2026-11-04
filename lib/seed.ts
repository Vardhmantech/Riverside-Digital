import bcrypt from "bcryptjs";

export const SECTORS = ["Technology", "Agri", "Lifestyle", "Education", "Wellness", "Startup"] as const;

export const SERVICE_SLUGS = ["social-media-marketing", "ai-marketing-automation", "brand-marketing"] as const;

function now() {
  return new Date().toISOString();
}

export async function seedAll() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "hello@riverside.digital").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  return {
    admins: [
      {
        id: "admin-seed-1",
        email: adminEmail,
        name: process.env.SEED_ADMIN_NAME || "Riverside Admin",
        passwordHash,
        googleOnly: false,
        createdAt: now(),
        lastLoginAt: null,
      },
    ],
    page_content: [
      // Home
      { id: "home-intro", page: "home", section: "intro", kicker: "Bold ideas. Real impact.", headline: "Because ordinary was never the point.", body: "We bring fresh perspectives, bold ideas and exceptional creativity to make brands impossible to overlook. We let your brand breathe, find its voice and create its own space.", buttonLabel: "Explore Our Work", buttonLink: "/portfolio", secondaryLabel: "Run a free AI audit", secondaryLink: "/audit", order: 1, visible: true },
      { id: "home-about", page: "home", section: "about", kicker: "About", headline: "A Different Current in Digital.", body: "Riverside Digital is a creative marketing agency built on one simple belief: every brand deserves to stand out.\nWe bring together strategy, creativity and digital expertise to build distinctive brand identities and meaningful marketing experiences. From shaping how your brand looks and speaks to how it connects with its audience, we create solutions that make your business recognisable, relevant and memorable.", pullLine: "We don't believe in following the crowd. We believe in giving brands a reason to stand apart.", buttonLabel: "Contact Us", buttonLink: "#contact", order: 2, visible: true },
      { id: "home-vision", page: "home", section: "vision", kicker: "Our vision", headline: "We don't run campaigns. We build engines.", body: "Campaigns spike and fade. Engines keep moving: a clear brand, consistent content, and automation that carries the load while your team does the real work.", pullLine: "Calm surface, deep current.", order: 2, visible: true },
      { id: "home-practices", page: "home", section: "practices", kicker: "What we do", headline: "Three disciplines. One unified system.", body: "Social, automation, and brand — planned together so every post, email, and page pulls in the same direction.", linkLabel: "See all capabilities", linkHref: "/services", ticker: ["Social media marketing", "AI marketing automation", "Brand marketing", "Content systems", "Email flows", "SEO foundations"], order: 3, visible: true },
      { id: "home-audit", page: "home", section: "audit", kicker: "Free AI audit", headline: "AI Marketing Audit in 60 Seconds.", body: "Your brand has potential. Let's find out if your marketing is bringing it to life. Get a quick, AI-powered assessment of your digital presence, brand positioning and marketing performance. Discover what's working, what's missing and where you can do better.", pullLine: "60 seconds. Clear insights. Smarter marketing decisions.", buttonLabel: "Run the audit", buttonLink: "/audit", sampleScores: [78, 64, 71, 69, 58], order: 4, visible: true },
      { id: "home-proof", page: "home", section: "proof", kicker: "Proof", headline: "Outcomes, not activity reports.", body: "A few recent engagements. Every number names its client.", linkLabel: "See the portfolio", linkHref: "/portfolio", order: 5, visible: true },
      { id: "home-begin", page: "home", section: "begin", kicker: "Begin", headline: "Let's build the engine.", body: "Tell us where you are and where the current should take you. We reply within one business day.", buttonLabel: "Talk to us", buttonLink: "/contact", secondaryLabel: "Or run the audit first", secondaryLink: "/audit", facts: [
        { label: "Reply time", value: "Within one business day" },
        { label: "Onboarding", value: "Start in 2 weeks" },
        { label: "Engagement", value: "Monthly, no long lock-in" },
        { label: "Location", value: "Remote-first, built worldwide" },
      ], order: 6, visible: true },
      // Services page
      { id: "services-intro", page: "services", section: "intro", kicker: "Services", headline: "Three disciplines. One unified system.", body: "Pick one starting point or bring all three together. Every engagement starts with positioning, then builds the system that carries it.", order: 1, visible: true },
      { id: "services-how", page: "services", section: "how", kicker: "How we work", headline: "A real sequence, not a menu.", body: "Four steps, in order.", steps: [
        { n: 1, title: "Position", text: "Clarify who this is for and why it matters. One page both teams can point to." },
        { n: 2, title: "Build", text: "Ship the core assets: messaging, content pillars, and the automation backbone." },
        { n: 3, title: "Run", text: "Publish on a rhythm, reply quickly, and report what changed for customers." },
        { n: 4, title: "Compound", text: "Keep what works, cut what does not, and turn winners into reusable systems." },
      ], order: 5, visible: true },
      { id: "shared-cta", page: "shared", section: "cta", kicker: "Start", headline: "Let's build the engine.", body: "A short call, a clear plan, and a start date within two weeks.", buttonLabel: "Start a project", buttonLink: "/contact", secondaryLabel: "Or run the audit first", secondaryLink: "/audit", order: 1, visible: true },
      // About
      { id: "about-story", page: "about", section: "story", kicker: "About", headline: "Calm agency, deep work.", body: "Founded in 2013 and remote-first since the start. We are a small senior team that prefers fewer clients and longer rivers — work that compounds instead of campaigns that evaporate.", order: 1, visible: true },
      { id: "about-principles", page: "about", section: "principles", kicker: "Principles", headline: "What we hold steady.", body: "Three rules shape every engagement.", items: [
        { title: "Outcomes over activity", text: "We report what changed for customers, not how many posts shipped." },
        { title: "Systems over spikes", text: "We build repeatable engines your team can run after we leave." },
        { title: "Honesty over hype", text: "If a tactic will not move the river, we say so plainly." },
      ], order: 2, visible: true },
      { id: "about-how", page: "about", section: "how", kicker: "How we work", headline: "Small team, senior hands.", body: "You work directly with the people doing the work. Weekly notes, monthly reviews, and a shared board you can check any time.", order: 3, visible: true },
      // Contact
      { id: "contact-intro", page: "contact", section: "intro", kicker: "Contact", headline: "Tell us about the river ahead.", body: "Share a few details and we reply within one business day with next steps and a start date.", email: "hello@riverside.digital", note: "Remote-first, built worldwide.", order: 1, visible: true },
      // Audit
      { id: "audit-intro", page: "audit", section: "intro", kicker: "Free AI audit", headline: "An honest first look at your marketing.", body: "Enter your website or social handle. In about 60 seconds you get five scores and quick wins. Automated analysis, plain language, no hype.", privacy: "We store your input and scores to improve the tool and follow up only if you ask. Delete on request: hello@riverside.digital.", order: 1, visible: true },
      // Footer
      { id: "footer-main", page: "shared", section: "footer", tagline: "Creating waves, not noise.", email: "hello@riverside.digital", socials: [
        { label: "Instagram", href: "https://instagram.com" },
        { label: "LinkedIn", href: "https://linkedin.com" },
        { label: "X", href: "https://x.com" },
      ], legal: "© 2026 Riverside Digital FZE LLC. All rights reserved.", order: 99, visible: true },
    ],
    services: [
      {
        id: "svc-social",
        slug: "social-media-marketing",
        title: "Social media marketing",
        summary: "A consistent presence that earns attention and replies.",
        description: "We set content pillars, a sustainable cadence, and reply playbooks so social becomes a channel that brings enquiries — not a chore that eats Fridays.",
        included: ["Content pillars and monthly themes", "Editorial calendar and publishing rhythm", "Short-form scripts, captions, and creative direction", "Community replies and DM triage playbooks", "Monthly report tied to enquiries"],
        audience: "For teams with something to say but no system to say it consistently.",
        image: "", order: 1, visible: true,
      },
      {
        id: "svc-ai",
        slug: "ai-marketing-automation",
        title: "AI marketing automation",
        summary: "Replace manual busywork with agents that post, reply, and report.",
        description: "We connect your site, inbox, and socials to careful automations: drafting, routing, follow-ups, and reporting — with humans approving what matters.",
        included: ["Audit of repetitive marketing tasks", "Lead capture, routing, and follow-up flows", "AI-assisted drafting with human approval", "CRM and inbox integrations", "Guardrails, logs, and weekly summaries"],
        audience: "For teams drowning in copy-paste who want leverage without losing the human voice.",
        image: "", order: 2, visible: true,
      },
      {
        id: "svc-brand",
        slug: "brand-marketing",
        title: "Brand marketing",
        summary: "Clear positioning your whole team can repeat.",
        description: "We sharpen who you serve, what changes for them, and how to say it in one line — then carry it through site, socials, and sales material.",
        included: ["Positioning and messaging one-pager", "Voice and proof library", "Homepage and key page rewrites", "Visual direction with your designer", "Launch checklist for the new story"],
        audience: "For teams whose work is strong but whose story sounds like everyone else.",
        image: "", order: 3, visible: true,
      },
    ],
    portfolio: [
      {
        id: "pf-mara",
        client: "Mara & Co.",
        slug: "mara-and-co",
        sector: "Lifestyle",
        serviceTags: ["Social media marketing", "Brand marketing"],
        headlineMetric: "−54%",
        metricLabel: "blended customer acquisition cost in 6 months",
        challenge: "Paid costs were rising while organic stayed flat. The story sounded premium but converted like a commodity.",
        approach: "Rebuilt positioning around one promise, shipped a weekly content rhythm, and routed all traffic to two proof-led landing pages with automated follow-ups.",
        results: ["Blended CAC down 54%", "Organic enquiries up 3.1×", "Reply time under 4 hours on working days"],
        testimonialId: "t-mara",
        heroImage: "", featured: true, visible: true, order: 1,
      },
      {
        id: "pf-northfield",
        client: "Northfield Academy",
        slug: "northfield-academy",
        sector: "Education",
        serviceTags: ["AI marketing automation", "Social media marketing"],
        headlineMetric: "+212%",
        metricLabel: "qualified open-day bookings year over year",
        challenge: "Admissions relied on seasonal fairs and spreadsheets. Follow-ups slipped through the cracks.",
        approach: "Built enquiry routing, reminder sequences, and a parent FAQ agent. Paired it with student-story content pillars on two channels.",
        results: ["Open-day bookings up 212%", "No-show rate down from 31% to 12%", "Admin hours saved: ~14 per week"],
        testimonialId: null, heroImage: "", featured: true, visible: true, order: 2,
      },
      {
        id: "pf-terra",
        client: "Terra Harvest",
        slug: "terra-harvest",
        sector: "Agri",
        serviceTags: ["Brand marketing", "Social media marketing"],
        headlineMetric: "3.4×",
        metricLabel: "distributor replies after repositioning",
        challenge: "A strong product with a technical datasheet for a story. Distributors skimmed and moved on.",
        approach: "Reframed around yield outcomes, shot field proof, and built a simple one-page site plus a distributor follow-up flow.",
        results: ["Distributor replies up 3.4×", "Sales cycle shortened by 3 weeks on average", "One story reused across 40+ touchpoints"],
        testimonialId: null, heroImage: "", featured: false, visible: true, order: 3,
      },
      {
        id: "pf-pulse",
        client: "Pulse Fitness",
        slug: "pulse-fitness",
        sector: "Wellness",
        serviceTags: ["Social media marketing", "AI marketing automation"],
        headlineMetric: "+168%",
        metricLabel: "trial-to-member conversion with new follow-ups",
        challenge: "Trials came in waves but converted in trickles. Coaches chased leads between sessions.",
        approach: "Added instant trial confirmations, coach handoff notes, and a 14-day nurture flow alongside transformation stories.",
        results: ["Trial-to-member up 168%", "Lead response under 5 minutes", "Churn down 9 points in 90 days"],
        testimonialId: "t-pulse", heroImage: "", featured: true, visible: true, order: 4,
      },
      {
        id: "pf-orbital",
        client: "Orbital Labs",
        slug: "orbital-labs",
        sector: "Technology",
        serviceTags: ["Brand marketing", "AI marketing automation"],
        headlineMetric: "−41%",
        metricLabel: "sales cycle after clearer positioning",
        challenge: "Brilliant engineers, blurry homepage. Demos attracted students instead of buyers.",
        approach: "Repositioned around one buyer and one outcome, rewrote key pages, and added qualification plus routing before the calendar.",
        results: ["Sales cycle down 41%", "Qualified demos up 2.2×", "Unqualified calls down by half"],
        testimonialId: null, heroImage: "", featured: false, visible: true, order: 5,
      },
      {
        id: "pf-seedbox",
        client: "Seedbox",
        slug: "seedbox",
        sector: "Startup",
        serviceTags: ["Social media marketing", "Brand marketing"],
        headlineMetric: "12k",
        metricLabel: "waitlist signups from founding story series",
        challenge: "Pre-launch with no list and no proof. Just a prototype and a point of view.",
        approach: "Ran a 6-week founding story series, captured waitlist with one honest page, and automated founder updates.",
        results: ["12,000 waitlist signups", "38% open rate on founder updates", "First 500 users from organic alone"],
        testimonialId: null, heroImage: "", featured: false, visible: true, order: 6,
      },
    ],
    clients: [
      { id: "c1", name: "Mara & Co.", logo: "", sector: "Lifestyle", featured: true, order: 1 },
      { id: "c2", name: "Northfield Academy", logo: "", sector: "Education", featured: true, order: 2 },
      { id: "c3", name: "Terra Harvest", logo: "", sector: "Agri", featured: true, order: 3 },
      { id: "c4", name: "Pulse Fitness", logo: "", sector: "Wellness", featured: true, order: 4 },
      { id: "c5", name: "Orbital Labs", logo: "", sector: "Technology", featured: true, order: 5 },
      { id: "c6", name: "Seedbox", logo: "", sector: "Startup", featured: true, order: 6 },
    ],
    stats: [
      { id: "s1", value: "−54%", label: "Blended CAC", client: "Mara & Co.", order: 1 },
      { id: "s2", value: "+212%", label: "Open-day bookings", client: "Northfield Academy", order: 2 },
      { id: "s3", value: "3.4×", label: "Distributor replies", client: "Terra Harvest", order: 3 },
      { id: "s4", value: "+168%", label: "Trial-to-member", client: "Pulse Fitness", order: 4 },
    ],
    testimonials: [
      { id: "t-mara", quote: "They replaced noise with a system. Our acquisition cost fell by half and stayed there.", person: "Amara O.", role: "Founder", company: "Mara & Co.", featured: true },
      { id: "t-pulse", quote: "Follow-ups happen while we coach. Trials convert without chasing.", person: "Daniel K.", role: "Owner", company: "Pulse Fitness", featured: false },
    ],
    leads: [],
    audits: [],
    media: [],
    settings: {
      siteName: "Riverside Digital",
      contactEmail: "hello@riverside.digital",
      notifyEmail: "hello@riverside.digital",
      socials: [
        { label: "Instagram", href: "https://instagram.com" },
        { label: "LinkedIn", href: "https://linkedin.com" },
        { label: "X", href: "https://x.com" },
      ],
      seo: { titleSuffix: "— Riverside Digital", defaultDescription: "Riverside Digital is a calm, systematic marketing agency. Social, automation, and brand — built into one engine.", defaultImage: "/og.png" },
      auditDailyLimit: 20,
      auditPerVisitorLimit: 3,
      auditCategories: ["Brand Clarity", "Social Presence", "Content Strategy", "SEO Visibility", "Automation Readiness"],
      adminEmails: [adminEmail],
      updatedAt: now(),
    },
  };
}
