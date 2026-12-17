// Shared by the audit form and the API: which platform, whose profile.
export type Platform = "website" | "linkedin" | "instagram";
export type Shot = { type: "image/jpeg" | "image/png" | "image/webp"; data: string };

export const PLATFORM_NAMES: Record<Platform, string> = { website: "Website", linkedin: "LinkedIn", instagram: "Instagram" };
export const MAX_SHOTS = 3;

/** A pasted profile link decides the platform, whatever tab is open. */
export function detectPlatform(input: string): Platform | null {
  if (/(^|\/\/|\.)linkedin\.com(\/|$)/i.test(input.trim())) return "linkedin";
  if (/(^|\/\/|\.)instagram\.com(\/|$)/i.test(input.trim())) return "instagram";
  return null;
}

/** "https://instagram.com/Nike/?hl=en" or "@Nike" -> "nike"; LinkedIn keeps company/… or in/…. */
export function profileHandle(input: string, platform: Platform): string {
  const path = input
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^([a-z0-9-]+\.)?(linkedin|instagram)\.com\/?/i, "")
    .replace(/[?#].*$/, "")
    .replace(/^@/, "")
    .replace(/\/+$/, "");
  const parts = path.split("/").filter(Boolean);
  if (platform === "linkedin" && /^(company|in|school|showcase)$/i.test(parts[0] || "")) {
    return parts[1] ? `${parts[0].toLowerCase()}/${parts[1]}`.slice(0, 120) : "";
  }
  return (platform === "instagram" ? (parts[0] || "").toLowerCase() : parts[0] || "").slice(0, 120);
}
