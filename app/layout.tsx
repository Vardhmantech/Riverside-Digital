import { CONTACT_EMAIL } from "@/lib/contact";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getPublicContent } from "@/lib/site";

// Every page reads MySQL content: render at request time, never during the
// build (the Hostinger DB user is capped at 500 new connections per hour).
export const dynamic = "force-dynamic";

// Self-hosted (latin): the Hostinger build box cannot reach fonts.googleapis.com
const outfit = localFont({
  src: "./fonts/outfit-var.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-outfit",
});
const figtree = localFont({
  src: "./fonts/figtree-var.woff2",
  weight: "300 600",
  display: "swap",
  variable: "--font-figtree",
});
const instrument = localFont({
  src: [
    { path: "./fonts/instrument-serif-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-400-italic.woff2", weight: "400", style: "italic" },
  ],
  display: "swap",
  variable: "--font-instrument",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Riverside Digital — Creating waves, not noise", template: "%s — Riverside Digital" },
  description: "Riverside Digital is a calm, systematic marketing agency. Social, automation, and brand — built into one engine.",
  icons: { icon: "/favicon.svg" },
  openGraph: { type: "website", siteName: "Riverside Digital" },
};

export const viewport: Viewport = {
  themeColor: "#0E0E10",
  colorScheme: "light",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let footer = {
    tagline: "Creating waves, not noise.",
    mission: "Where considered strategy meets unrestrained creativity and intelligent execution.",
    email: CONTACT_EMAIL,
    socials: [] as { label: string; href: string }[],
    legal: "© 2026 Riverside Digital FZE LLC. All rights reserved.",
  };
  try {
    const content = await getPublicContent();
    const f: any = content.pages.find((p: any) => p.page === "shared" && p.section === "footer");
    if (f) {
      footer = {
        tagline: f.tagline || footer.tagline,
        mission: f.body || footer.mission,
        email: f.email || content.settings?.contactEmail || footer.email,
        socials: f.socials || content.settings?.socials || [],
        legal: f.legal || footer.legal,
      };
    } else if (content.settings) {
      footer.email = content.settings.contactEmail || footer.email;
      footer.socials = content.settings.socials || [];
    }
  } catch {
    // defaults stand
  }

  return (
    <html lang="en" className={`${outfit.variable} ${figtree.variable} ${instrument.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter {...footer} />
      </body>
    </html>
  );
}
