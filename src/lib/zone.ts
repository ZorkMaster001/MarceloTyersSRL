/* Paginile pe orașe: aceeași ofertă, spusă pentru fiecare zonă în care livrăm.
   Fiecare pagină are text propriu (ce utilaje lucrează în zonă, din ce punct de lucru plecăm,
   ce localități acoperim), ca să fie utilă celui care caută „anvelope OTR” + orașul lui. */

import type { PageData, QA } from "./pages";

type Hub = "Techirghiol" | "Abrud";
type Zona = {
  slug: string;
  oras: string;
  judet: string;
  hub: Hub;
  local: string; // ce lucrează în zonă
  aproape: string[]; // localități din jur
};

const Z = (slug: string, oras: string, judet: string, hub: Hub, local: string, aproape: string[]): Zona =>
  ({ slug, oras, judet, hub, local, aproape });

export const ZONE: Zona[] = [
  Z("bucuresti", "București", "Ilfov", "Techirghiol",
    "Bucureștiul și Ilfovul au cele mai multe șantiere de construcții și de infrastructură din țară, plus parcurile logistice de pe centură, unde camioanele rulează zilnic.",
    ["Voluntari", "Otopeni", "Chitila", "Bragadiru", "Popești-Leordeni", "Buftea", "Giurgiu"]),
  Z("constanta", "Constanța", "Constanța", "Techirghiol",
    "Portul Constanța, carierele din Dobrogea și fermele mari din județ lucrează zilnic cu încărcătoare, dumpere, tractoare și camioane. Sediul nostru din Techirghiol este chiar lângă Constanța.",
    ["Techirghiol", "Mangalia", "Medgidia", "Năvodari", "Cernavodă", "Eforie", "Ovidiu"]),
  Z("cluj-napoca", "Cluj-Napoca", "Cluj", "Abrud",
    "În jurul Clujului se lucrează mult pe șantiere și la drumuri, iar carierele din Apuseni și fermele din Câmpia Transilvaniei au nevoie constant de anvelope pentru utilaje.",
    ["Turda", "Dej", "Câmpia Turzii", "Gherla", "Florești", "Huedin", "Zalău"]),
  Z("targu-mures", "Târgu Mureș", "Mureș", "Abrud",
    "Județul Mureș are ferme mari în Câmpia Transilvaniei, balastiere și cariere pe Valea Mureșului și firme de transport care rulează pe axa Târgu Mureș – Cluj – Sibiu.",
    ["Reghin", "Sighișoara", "Târnăveni", "Luduș", "Sovata", "Iernut", "Ungheni"]),
  Z("timisoara", "Timișoara", "Timiș", "Abrud",
    "Câmpia Banatului înseamnă agricultură pe suprafețe mari, iar Timișoara este un nod logistic important, cu multe flote de camioane și șantiere active.",
    ["Lugoj", "Sânnicolau Mare", "Jimbolia", "Recaș", "Deta", "Făget", "Reșița"]),
  Z("iasi", "Iași", "Iași", "Techirghiol",
    "În Iași și în restul Moldovei lucrăm cu ferme, cu firme de construcții și cu transportatori care au nevoie de anvelope livrate direct la bază.",
    ["Pașcani", "Târgu Frumos", "Hârlău", "Vaslui", "Roman", "Bârlad", "Botoșani"]),
  Z("brasov", "Brașov", "Brașov", "Abrud",
    "Zona Brașovului are cariere de piatră, exploatări forestiere și platforme logistice mari, deci utilaje și camioane care lucrează pe teren greu.",
    ["Săcele", "Codlea", "Făgăraș", "Râșnov", "Zărnești", "Sfântu Gheorghe", "Predeal"]),
  Z("sibiu", "Sibiu", "Sibiu", "Abrud",
    "Sibiul are o zonă industrială puternică, lucrări la drumuri și autostrăzi și ferme pe Valea Hârtibaciului și în Mărginime.",
    ["Mediaș", "Cisnădie", "Avrig", "Agnita", "Șelimbăr", "Sebeș", "Tălmaciu"]),
  Z("alba-iulia", "Alba Iulia", "Alba", "Abrud",
    "Punctul nostru de lucru din Abrud este în județul Alba, aproape de carierele și exploatările din Munții Apuseni, unde anvelopele OTR sunt puse la cea mai grea încercare.",
    ["Abrud", "Câmpeni", "Sebeș", "Aiud", "Blaj", "Cugir", "Zlatna"]),
  Z("craiova", "Craiova", "Dolj", "Techirghiol",
    "Oltenia are agricultură pe suprafețe mari în Câmpia Olteniei și exploatări de suprafață unde lucrează dumpere și încărcătoare grele.",
    ["Băilești", "Calafat", "Filiași", "Slatina", "Caracal", "Târgu Jiu", "Drobeta-Turnu Severin"]),
  Z("oradea", "Oradea", "Bihor", "Abrud",
    "Bihorul are ferme în Câmpia Crișurilor, cariere și balastiere, iar Oradea este poartă de intrare pentru transportul rutier spre vest.",
    ["Salonta", "Marghita", "Beiuș", "Aleșd", "Ștei", "Băile Felix", "Săcueni"]),
  Z("galati", "Galați", "Galați", "Techirghiol",
    "Galațiul înseamnă port la Dunăre, industrie grea și ferme mari în sudul Moldovei, toate cu utilaje care nu își permit să stea.",
    ["Brăila", "Tecuci", "Târgu Bujor", "Berești", "Pechea", "Focșani", "Măcin"]),
  Z("ploiesti", "Ploiești", "Prahova", "Techirghiol",
    "Prahova are industrie petrolieră, depozite logistice lângă autostradă și balastiere pe râuri, deci camioane și utilaje care lucrează în fiecare zi.",
    ["Câmpina", "Băicoi", "Mizil", "Vălenii de Munte", "Urlați", "Târgoviște", "Buzău"]),
  Z("deva", "Deva", "Hunedoara", "Abrud",
    "Județul Hunedoara are cariere, exploatări miniere și șantiere pe culoarul autostrăzii, la o distanță mică de punctul nostru de lucru din Abrud.",
    ["Hunedoara", "Brad", "Orăștie", "Simeria", "Petroșani", "Hațeg", "Călan"]),
  Z("arad", "Arad", "Arad", "Abrud",
    "Aradul are agricultură pe suprafețe mari și una dintre cele mai active zone de transport rutier din vestul țării, lângă graniță.",
    ["Pecica", "Lipova", "Ineu", "Curtici", "Nădlac", "Chișineu-Criș", "Sântana"]),
  Z("pitesti", "Pitești", "Argeș", "Techirghiol",
    "Argeșul are industrie auto, balastiere și cariere, iar autostrada spre București ține în mișcare multe flote de camioane.",
    ["Mioveni", "Curtea de Argeș", "Câmpulung", "Costești", "Topoloveni", "Râmnicu Vâlcea", "Slatina"]),
  Z("tulcea", "Tulcea", "Tulcea", "Techirghiol",
    "Nordul Dobrogei are cariere de piatră în zona Măcinului, ferme mari și activitate portuară la Dunăre, la un drum scurt de sediul nostru din Techirghiol.",
    ["Babadag", "Măcin", "Isaccea", "Sulina", "Baia", "Hârșova", "Mihail Kogălniceanu"]),
  Z("baia-mare", "Baia Mare", "Maramureș", "Abrud",
    "Maramureșul are cariere, exploatări forestiere și o tradiție minieră lungă, cu utilaje care lucrează pe drumuri grele de munte.",
    ["Sighetu Marmației", "Borșa", "Baia Sprie", "Târgu Lăpuș", "Satu Mare", "Seini", "Cavnic"]),
];

const HUB_JUDET: Record<Hub, string> = { Techirghiol: "jud. Constanța", Abrud: "jud. Alba" };

// „în județul Cluj”, dar „în București și Ilfov”
const zonaLarga = (z: Zona) => (z.slug === "bucuresti" ? "București și Ilfov" : `județul ${z.judet}`);

/* Descrierea trebuie să aibă 140–160 de caractere (verificat de scripts/verifica-seo.mjs):
   alegem prima variantă care se încadrează. */
function descriere(z: Zona) {
  const v = [
    `Anvelope OTR, agricole și de camion în ${z.oras}: noi, second hand și reșapate. Livrare și montaj la utilaj în ${zonaLarga(z)}. Cere oferta la 0728 290 270.`,
    `Anvelope OTR, agricole și de camion în ${z.oras}, noi, second hand și reșapate. Livrăm și montăm la utilaj în ${zonaLarga(z)}. Sună la 0728 290 270.`,
    `Anvelope OTR, agricole și camion în ${z.oras}: noi, second hand, reșapate. Livrare și montaj în ${zonaLarga(z)}. Sună la 0728 290 270.`,
    `Cauți anvelope OTR, agricole sau de camion în ${z.oras}? Avem noi, second hand și reșapate, cu livrare și montaj la utilaj în ${zonaLarga(z)}. Sună la 0728 290 270.`,
  ];
  return v.find((d) => d.length >= 140 && d.length <= 160) ?? v[0];
}

export const zonaSlug = (z: Zona) => `anvelope-otr-${z.slug}`;

function pagina(z: Zona): PageData {
  const hub = `${z.hub}, ${HUB_JUDET[z.hub]}`;
  const faq: QA[] = [
    [`Livrați anvelope OTR în ${z.oras}?`, `Da. Livrăm în ${z.oras} și în ${zonaLarga(z)} anvelope OTR, agricole și de camion, cu transportul nostru, din ${hub}. Putem face și montajul direct la utilaj.`],
    [`Cât durează livrarea în ${z.oras}?`, `Depinde de dimensiune și de stoc. Sună sau scrie pe WhatsApp la 0728 290 270 cu dimensiunea de pe flanc și îți spunem pe loc ce avem și când poate ajunge în ${z.oras}.`],
    [`Reșapați anvelope de camion pentru firme din ${z.oras}?`, `Da. Reșapăm anvelope de camion în toate dimensiunile, cu profil de șosea sau on/off, și readucem în exploatare anvelope OTR. Preluăm carcasele și livrăm anvelopele reșapate în ${zonaLarga(z)}.`],
    [`Aveți anvelope OTR second hand pentru ${z.oras}?`, `Da, avem permanent pe stoc anvelope OTR și agricole second hand, verificate. Stocul se schimbă des: trimite dimensiunea și îți trimitem poze cu ce avem.`],
  ];
  return {
    slug: zonaSlug(z),
    lastModified: "2026-12-17",
    crumb: `Anvelope OTR ${z.oras}`,
    title: `Anvelope OTR, agricole și camion ${z.oras}`,
    description: descriere(z),
    kicker: `${z.oras} · ${z.slug === "bucuresti" ? "Ilfov" : "jud. " + z.judet}`,
    h1: `Anvelope OTR, agricole și de camion în ${z.oras}`,
    lead: `Anvelope noi, second hand și reșapate pentru utilaje și camioane, livrate și montate în ${z.oras} și în ${zonaLarga(z)}, din ${z.hub}.`,
    service: `Anvelope OTR, agricole și de camion în ${z.oras}`,
    svc: "Anvelope OTR / agricole",
    blocks: [
      {
        h: `Anvelope pentru utilaje și camioane în ${z.oras}`,
        p: [
          z.local,
          `Marcelo Tyres livrează în ${z.oras} anvelope OTR pentru încărcătoare, dumpere și buldoexcavatoare, anvelope agricole pentru tractoare și anvelope de camion, noi sau reșapate. Plecăm din ${hub}, cu transport propriu.`,
        ],
      },
      {
        h: `Ce livrăm în ${zonaLarga(z)}`,
        list: [
          "Anvelope OTR noi și second hand, verificate",
          "Anvelope agricole pentru tractoare și utilaje",
          "Anvelope de camion noi și reșapate, profil de șosea sau on/off",
          "Anvelope industriale reșapate",
          "Reparații și montaj direct la utilaj",
        ],
      },
      {
        h: `Cum comanzi din ${z.oras}`,
        p: [
          "Trimite pe WhatsApp sau spune la telefon dimensiunea de pe flanc (de exemplu 23.5R25, 315/80 R22.5 sau 480/70 R38), utilajul și locul unde lucrează. Primești prețul și poze cu anvelopa, apoi stabilim livrarea și, dacă vrei, montajul.",
        ],
      },
      {
        h: "Localități din zonă în care ajungem",
        p: [`${z.oras}, ${z.aproape.join(", ")} și restul localităților din ${zonaLarga(z)}. Dacă utilajul lucrează în altă parte, spune-ne unde: livrăm și montăm în toată România.`],
      },
    ],
    faq,
  };
}

export const ZONE_PAGES: Record<string, PageData> = Object.fromEntries(ZONE.map((z) => [zonaSlug(z), pagina(z)]));
export const ZONE_SLUGS = Object.keys(ZONE_PAGES);
export const ZONE_LINKS = ZONE.map((z) => ({ href: "/" + zonaSlug(z), oras: z.oras, judet: z.judet, hub: z.hub }));

/* Toate județele, pentru pagina de livrare (textul îl citesc și motoarele de căutare). */
export const JUDETE = [
  "Alba", "Arad", "Argeș", "Bacău", "Bihor", "Bistrița-Năsăud", "Botoșani", "Brașov", "Brăila", "Buzău", "Caraș-Severin",
  "Călărași", "Cluj", "Constanța", "Covasna", "Dâmbovița", "Dolj", "Galați", "Giurgiu", "Gorj", "Harghita", "Hunedoara",
  "Ialomița", "Iași", "Ilfov", "Maramureș", "Mehedinți", "Mureș", "Neamț", "Olt", "Prahova", "Satu Mare", "Sălaj", "Sibiu",
  "Suceava", "Teleorman", "Timiș", "Tulcea", "Vaslui", "Vâlcea", "Vrancea", "București",
];
