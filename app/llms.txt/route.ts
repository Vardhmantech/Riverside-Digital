import { CONTACT_EMAIL, LINKEDIN_URL } from "@/lib/contact";
import { AREAS_SERVED, FOUNDERS, LEGAL_NAME, LOCATION, SERVICES, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/seo";
import { getPublicContent } from "@/lib/site";

/** Plain-text company brief for AI assistants (llmstxt.org). Facts match the pages. */
export async function GET() {
  const content = await getPublicContent().catch(() => null);
  const work = (content?.portfolio || []) as { client?: string; sector?: string; serviceTags?: unknown }[];
  const place = [LOCATION.city, LOCATION.region, `the ${LOCATION.countryName}`].filter(Boolean).join(", ");
  const text = `# ${SITE_NAME}

> ${SITE_NAME} (${LEGAL_NAME}) is a brand, social media and AI marketing agency registered in ${place}. It is remote-first and works with businesses in the UAE, India and worldwide. Tagline: "${SITE_TAGLINE}"

## Key facts

- Name: ${SITE_NAME}
- Legal name: ${LEGAL_NAME}
- Website: ${SITE_URL}
- Registered in: ${place}
- Areas served: ${AREAS_SERVED.join(", ")}
- Founders: ${FOUNDERS.map((f) => `${f.name} (${f.role})`).join("; ")}
- Services: ${SERVICES.map((s) => s.name).join(", ")}
- Email: ${CONTACT_EMAIL}
- LinkedIn: ${LINKEDIN_URL}
- Response time: within one business day
- Engagement model: monthly, with no long-term lock-in; potential start within two weeks

## Services

${SERVICES.map((s) => `### ${s.name}\n\n${s.summary}\n\n${s.includes.map((x) => `- ${x}`).join("\n")}`).join("\n\n")}

## Selected work

${work.filter((w) => w.client).map((w) => `- ${w.client}${w.sector ? ` (${w.sector})` : ""}${Array.isArray(w.serviceTags) && w.serviceTags.length ? `: ${w.serviceTags.join(", ")}` : ""}`).join("\n") || `- See ${SITE_URL}/portfolio`}

## Common questions

### What does ${SITE_NAME} do?
It helps businesses with ${SERVICES.map((s) => s.name.replace("Social Media", "social media").replace("Marketing", "marketing").replace("Automation", "automation").replace("Brand", "brand")).join(", ")}, planned together so a brand's identity, communication and marketing systems work as one.

### Who founded ${SITE_NAME}?
${FOUNDERS.map((f) => `${f.name}, ${f.role}`).join(", and ")}.

### Where does ${SITE_NAME} work?
It is registered in ${place}, works remote-first, and takes on clients in the UAE, India and worldwide.

### Is the AI marketing audit free?
Yes. It checks a website, LinkedIn page or Instagram profile and returns five scores (Brand Clarity, Social Presence, Content Strategy, SEO Visibility, Automation Readiness), quick wins, recommendations and next steps in about a minute. No account is needed.

### How does an engagement work?
Define, Design, Deliver, Develop: learn the business, agree a strategy and plan, carry out the creative and marketing work, then measure and refine. Clients get weekly rundowns and monthly reviews.

## Pages

- [Home](${SITE_URL}/): overview of the agency
- [About](${SITE_URL}/about): vision, principles, way of working and founders
- [Services](${SITE_URL}/services): the three disciplines and what each includes
- [Work](${SITE_URL}/portfolio): campaigns, ad films and clients
- [Free AI marketing audit](${SITE_URL}/audit): instant marketing score
- [Contact](${SITE_URL}/contact): start a project

The official website of ${LEGAL_NAME} is ${SITE_URL}.
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
