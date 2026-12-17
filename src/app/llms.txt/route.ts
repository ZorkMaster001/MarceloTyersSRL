import { HOME_QA, PAGES, SLUGS } from "@/lib/pages";
import { LOCATIONS, PHONE_DISPLAY, SITE_NAME, abs } from "@/lib/site";
import { JUDETE, ZONE_PAGES, ZONE_SLUGS } from "@/lib/zone";

/* /llms.txt: rezumat al site-ului pentru asistenții AI (standardul llmstxt.org). */
export function GET() {
  const pages = SLUGS.map((s) => `- [${PAGES[s].title}](${abs(`/${s}`)}): ${PAGES[s].description}`).join("\n");
  const faq = [...HOME_QA, ...SLUGS.flatMap((s) => PAGES[s].faq)]
    .filter(([q], i, all) => all.findIndex(([x]) => x === q) === i)
    .map(([q, a]) => `### ${q}\n${a}`)
    .join("\n\n");
  const body = `# ${SITE_NAME}

> Firmă românească specializată în anvelope grele: anvelope OTR și agricole noi și second hand, reșapare anvelope de camion în toate dimensiunile, reșapare și service anvelope OTR, reparații anvelope, livrare și montaj direct la utilaj, în toată țara.

## Date de contact
- Telefon și WhatsApp: ${PHONE_DISPLAY}
${LOCATIONS.map((l) => `- ${l.tag}: ${l.street}, ${l.city}, ${l.county}`).join("\n")}
- Zonă deservită: toată România (livrare și montaj la locul de muncă: carieră, șantier, fermă, parc auto)
- Site: ${abs("/")}

## Servicii, firmă și locații
- [Prima pagină](${abs("/")}): anvelope OTR și agricole, reșapare camion și intervenții pe teren
${pages}

## Orașe în care livrăm (pagini dedicate)
${ZONE_SLUGS.map((s) => `- [${ZONE_PAGES[s].title}](${abs("/" + s)})`).join("\n")}

Județe acoperite: ${JUDETE.join(", ")}.

## Întrebări frecvente
${faq}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
