import type { Metadata, Viewport } from "next";
import { Outfit, Figtree, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getPublicContent } from "@/lib/site";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-outfit",
});
const figtree = Figtree({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
  variable: "--font-figtree",
});
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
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
    email: "hello@riverside.digital",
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
