// Public contact address, shown across the site and used as the lead inbox fallback.
export const CONTACT_EMAIL = "info@riversidedigital.services";

/** Number the sticky call button dials, with country code, e.g. "+971 50 123 4567".
    Empty: the button opens the contact page instead. */
export const CONTACT_PHONE: string = process.env.NEXT_PUBLIC_CONTACT_PHONE || "";

export type SocialLink = { label: string; href: string };
export const LINKEDIN_URL = "https://www.linkedin.com/company/riverside-digital-services/";

/** LinkedIn, plus any account from /admin that links to a real profile.
    Placeholders such as "https://instagram.com" are left out. */
export function liveSocials(fromCms: unknown): SocialLink[] {
  const extra = (Array.isArray(fromCms) ? fromCms : []).filter((s): s is SocialLink => {
    try {
      const u = new URL(s.href);
      return Boolean(s.label) && /^https?:$/.test(u.protocol) && u.pathname.length > 1 && !/(^|\.)linkedin\.com$/i.test(u.hostname);
    } catch {
      return false;
    }
  });
  return [{ label: "LinkedIn", href: LINKEDIN_URL }, ...extra];
}
