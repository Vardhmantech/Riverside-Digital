import type { Metadata } from "next";
import { HOME_TITLE, SERVICES_LD, SITE_DESCRIPTION, pageLd, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import fs from "node:fs";
import path from "node:path";
import { getPublicContent } from "@/lib/site";
import { ZebrafantDeck, type DeckSlide } from "@/components/zf/Deck";
import {
  AboutSlide,
  AuditSlide,
  ContactSlide,
  HomeSlide,
  ServicesSlide,
} from "@/components/zf/Slides";

export const metadata: Metadata = pageMeta({ description: SITE_DESCRIPTION, path: "/" });

function findHeroImage() {
  const names = ["hero-desert.webp", "hero-desert.jpg", "hero-desert.jpeg", "hero-desert.png", "bg-desert.webp", "bg-desert.jpg", "h1.webp"];
  for (const name of names) {
    try {
      if (fs.existsSync(path.join(process.cwd(), "public", name))) return `/${name}`;
    } catch {
      // the procedural world stands in
    }
  }
  return undefined;
}

export default async function Home() {
  const content = await getPublicContent();
  const intro = content.page("home", "intro");
  const practices = content.page("home", "practices");
  const audit = content.page("home", "audit");
  const begin = content.page("home", "begin");
  const story = content.page("home", "about") ?? content.page("about", "story");
  const services = content.page("services", "intro");
  const contact = content.page("contact", "intro");

  const heroImage = findHeroImage();

  const slides: DeckSlide[] = [
    {
      id: "home",
      label: "Home",
      journey: "The Dunes",
      phase: "golden-hour",
      mascotX: 14,
      mascotScale: 0.36,
      image: heroImage,
      content: (
        <HomeSlide
          intro={intro}
        />
      ),
    },
    {
      id: "about",
      label: "About",
      journey: "The Ridge",
      phase: "sunset",
      mascotX: 26,
      mascotScale: 0.36,
      image: "/h2.webp",
      content: (
        <AboutSlide story={story} />
      ),
    },
    {
      id: "services",
      label: "Services",
      journey: "The Caravan Road",
      phase: "dusk",
      mascotX: 54,
      mascotScale: 0.36,
      image: "/h3.webp",
      content: (
        <ServicesSlide
          intro={{ ...services, linkLabel: practices?.linkLabel, linkHref: practices?.linkHref }}
          services={content.services}
        />
      ),
    },
    {
      id: "audit",
      label: "AI Audit",
      journey: "The Night Camp",
      phase: "night",
      mascotX: 68,
      mascotScale: 0.36,
      image: "/h4.webp",
      content: (
        <AuditSlide
          audit={{ ...audit, buttonLabel: audit?.buttonLabel || "Run the audit", buttonLink: audit?.buttonLink || "/audit" }}
        />
      ),
    },
    {
      id: "contact",
      label: "Contact",
      journey: "The Oasis",
      phase: "oasis-night",
      mascotX: 86,
      mascotScale: 0.36,
      image: "/h5.webp",
      content: <ContactSlide contact={{ ...begin, ...contact }} />,
    },
  ];

  return (
    <>
      <JsonLd data={pageLd({ path: "/", name: HOME_TITLE, description: SITE_DESCRIPTION, about: SERVICES_LD })} />
      <ZebrafantDeck slides={slides} />
    </>
  );
}
