import type { Metadata } from "next";
import { CONTACT_EMAIL, LINKEDIN_URL } from "./contact";

// One place for the site's identity in search results and share previews.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://lightblue-albatross-896828.hostingersite.com").replace(/\/$/, "");
export const SITE_NAME = "Riverside Digital";
export const SITE_TAGLINE = "Creating waves, not noise.";
export const SITE_DESCRIPTION =
  "Riverside Digital brings strategy, creativity and intelligent marketing together: brand identity, social media and AI automation that build brands people remember.";

const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "Riverside Digital: Creating waves, not noise." };

/** Per-page metadata with matching canonical, Open Graph and X/Twitter cards. */
export function pageMeta({ title, description, path }: { title?: string; description: string; path: string }): Metadata {
  const full = title ? `${title} — ${SITE_NAME}` : `${SITE_NAME} — ${SITE_TAGLINE}`;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: path, title: full, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: full, description, images: [OG_IMAGE.url] },
  };
}

/** schema.org Organization, rendered once in the root layout. */
export const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  legalName: "Riverside Digital FZE LLC",
  url: SITE_URL,
  logo: `${SITE_URL}/icon-512.png`,
  image: `${SITE_URL}/og.jpg`,
  slogan: SITE_TAGLINE,
  description: SITE_DESCRIPTION,
  email: CONTACT_EMAIL,
  sameAs: [LINKEDIN_URL],
  contactPoint: [{ "@type": "ContactPoint", contactType: "sales", email: CONTACT_EMAIL, availableLanguage: ["English"] }],
};
