import type { Metadata } from "next";
import { CONTACT_EMAIL, LINKEDIN_URL } from "./contact";

// One place for the site's identity in Google, Bing, AI search and share previews.
// Every fact here is also on the pages: search engines penalise markup that isn't.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://riversidedigital.services").replace(/\/$/, "");
export const SITE_NAME = "Riverside Digital";
export const LEGAL_NAME = "Riverside Digital FZE LLC";
export const SITE_TAGLINE = "Creating waves, not noise.";
export const HOME_TITLE = "Riverside Digital | Brand, Social Media & AI Marketing Agency";
// Google cuts descriptions at about 155 characters: keep them complete and under that.
export const SITE_DESCRIPTION =
  "Riverside Digital is a brand, social media and AI marketing agency in the UAE and India, working with brands worldwide. Try the free AI audit.";

/** Where the company is. Fill in city, street and phone once confirmed;
    empty fields are left out of the markup. */
export const LOCATIONS = [
  { country: "AE", countryName: "United Arab Emirates", region: "", city: "", street: "", phone: "" },
  { country: "IN", countryName: "India", region: "", city: "", street: "", phone: "" },
];
export const AREAS_SERVED = ["United Arab Emirates", "India", "Worldwide"];

export const FOUNDERS = [
  { name: "Vineet Prakash", role: "Founder & Strategic Leader", photo: "/team/vineet-prakash.webp", about: "Leadership, business development and technology-led transformation." },
  { name: "Rishabh Tyagi", role: "Founder & Creative Director", photo: "/team/rishabh-tyagi.webp", about: "Writer, director and creative strategist." },
];

export const SERVICES = [
  {
    id: "social-media-marketing",
    name: "Social Media Marketing",
    summary: "Social channels turned into purposeful spaces for storytelling, engagement and brand growth.",
    includes: ["Social media strategy and content planning", "Creative direction, reels and short-form videos", "Copywriting, captions and storytelling", "Community management and engagement", "Performance tracking and reporting"],
  },
  {
    id: "ai-marketing-automation",
    name: "AI Marketing Automation",
    summary: "Connected platforms and intelligent workflows that remove repetitive marketing tasks.",
    includes: ["Marketing workflow audits", "Automated lead capture and routing", "Follow-up and communication systems", "AI-assisted content workflows", "CRM, website and inbox integrations", "Human approval and performance tracking"],
  },
  {
    id: "brand-marketing",
    name: "Brand Marketing",
    summary: "Clear positioning, compelling communication and an identity people can recognise.",
    includes: ["Brand positioning and messaging", "Tone of voice and communication frameworks", "Website and landing-page copy", "Creative and visual direction", "Brand storytelling and launch guidelines"],
  },
];

const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "Riverside Digital: Creating waves, not noise." };

/** Per-page metadata with matching canonical, Open Graph and X/Twitter cards. */
export function pageMeta({ title, description, path }: { title?: string; description: string; path: string }): Metadata {
  const full = title ? `${title} | ${SITE_NAME}` : HOME_TITLE;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: path, title: full, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: full, description, images: [OG_IMAGE.url] },
  };
}

type Node = Record<string, unknown>;
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const org = { "@id": ORG_ID };
const abs = (path: string) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);
const area = AREAS_SERVED.map((name) => (name === "Worldwide" ? name : { "@type": "Country", name }));

const postalAddress = (l: (typeof LOCATIONS)[number]): Node => ({
  "@type": "PostalAddress",
  ...(l.street ? { streetAddress: l.street } : {}),
  ...(l.city ? { addressLocality: l.city } : {}),
  ...(l.region ? { addressRegion: l.region } : {}),
  addressCountry: l.country,
});

const serviceNode = (s: (typeof SERVICES)[number]): Node => ({
  "@type": "Service",
  "@id": `${SITE_URL}/services#${s.id}`,
  name: s.name,
  serviceType: s.name,
  description: s.summary,
  url: `${SITE_URL}/services`,
  provider: org,
  areaServed: area,
  hasOfferCatalog: { "@type": "OfferCatalog", name: s.name, itemListElement: s.includes.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })) },
});

/** Who we are: on every page, so any page a crawler lands on explains the company. */
export const SITE_LD: Node = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      legalName: LEGAL_NAME,
      alternateName: ["Riverside Digital Services", LEGAL_NAME],
      url: abs("/"),
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
      image: `${SITE_URL}/og.jpg`,
      slogan: SITE_TAGLINE,
      description: SITE_DESCRIPTION,
      email: CONTACT_EMAIL,
      address: LOCATIONS.map(postalAddress),
      location: LOCATIONS.map((l) => ({ "@type": "Place", name: `${SITE_NAME}, ${l.city || l.countryName}`, address: postalAddress(l), ...(l.phone ? { telephone: l.phone } : {}) })),
      areaServed: area,
      founder: FOUNDERS.map((f) => ({ "@type": "Person", "@id": `${SITE_URL}/about#${f.name.toLowerCase().replace(/\s+/g, "-")}` })),
      knowsAbout: [...SERVICES.map((s) => s.name), "Brand positioning", "Content strategy", "Short-form video", "Copywriting", "Marketing workflow automation", "AI marketing audits"],
      makesOffer: SERVICES.map((s) => ({ "@type": "Offer", itemOffered: { "@id": `${SITE_URL}/services#${s.id}` } })),
      sameAs: [LINKEDIN_URL],
      contactPoint: [{ "@type": "ContactPoint", contactType: "sales", email: CONTACT_EMAIL, url: `${SITE_URL}/contact`, areaServed: AREAS_SERVED, availableLanguage: ["English"] }],
    },
    {
      "@type": "WebSite",
      "@id": SITE_ID,
      name: SITE_NAME,
      alternateName: ["Riverside Digital Services", "riversidedigital.services"],
      url: abs("/"),
      inLanguage: "en",
      publisher: org,
    },
  ],
};

/** What this page is, where it sits, and the things it describes. */
export function pageLd({ path, name, description, type = "WebPage", about = [] }: { path: string; name: string; description: string; type?: string; about?: Node[] }): Node {
  const url = abs(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: "en",
        isPartOf: { "@id": SITE_ID },
        about: org,
        primaryImageOfPage: `${SITE_URL}/og.jpg`,
        ...(path === "/" ? {} : { breadcrumb: { "@id": `${url}#breadcrumb` } }),
      },
      ...(path === "/"
        ? []
        : [{
            "@type": "BreadcrumbList",
            "@id": `${url}#breadcrumb`,
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
              { "@type": "ListItem", position: 2, name, item: url },
            ],
          }]),
      ...about,
    ],
  };
}

export const SERVICES_LD: Node[] = SERVICES.map(serviceNode);

export const FOUNDERS_LD: Node[] = FOUNDERS.map((f) => ({
  "@type": "Person",
  "@id": `${SITE_URL}/about#${f.name.toLowerCase().replace(/\s+/g, "-")}`,
  name: f.name,
  jobTitle: f.role,
  description: f.about,
  image: `${SITE_URL}${f.photo}`,
  worksFor: org,
}));

export const AUDIT_LD: Node[] = [
  {
    "@type": "WebApplication",
    "@id": `${SITE_URL}/audit#app`,
    name: "Free AI Marketing Audit",
    url: `${SITE_URL}/audit`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    description: "Checks a website, LinkedIn page or Instagram profile and returns five marketing scores, quick wins, recommendations and next steps in about a minute.",
    featureList: ["Brand Clarity score", "Social Presence score", "Content Strategy score", "SEO Visibility score", "Automation Readiness score"],
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    provider: org,
  },
];

/** Client work, straight from the CMS so it always matches the page. */
export function workLd(items: { client?: string; sector?: string; serviceTags?: unknown }[]): Node[] {
  return [
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/portfolio#work`,
      name: "Selected work by Riverside Digital",
      itemListElement: items.filter((i) => i.client).map((i, n) => ({
        "@type": "ListItem",
        position: n + 1,
        item: {
          "@type": "CreativeWork",
          name: `${i.client} campaign`,
          ...(i.sector ? { genre: i.sector } : {}),
          ...(Array.isArray(i.serviceTags) && i.serviceTags.length ? { keywords: i.serviceTags.join(", ") } : {}),
          creator: org,
        },
      })),
    },
  ];
}
