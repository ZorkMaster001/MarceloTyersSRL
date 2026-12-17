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
    "Portul Constanța, carierele din Dobrogea și fermele mari din județ lucrează zilnic cu încărcătoare, dumpere, tractoare și camioane. Sediul nostru este chiar în județul Constanța.",
    ["Mangalia", "Medgidia", "Năvodari", "Cernavodă", "Eforie", "Ovidiu"]),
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
    "Punctul nostru de lucru este chiar în județul Alba, aproape de carierele și exploatările din Munții Apuseni, unde anvelopele OTR sunt puse la cea mai grea încercare.",
    ["Câmpeni", "Sebeș", "Aiud", "Blaj", "Cugir", "Zlatna"]),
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
    "Județul Hunedoara are cariere, exploatări miniere și șantiere pe culoarul autostrăzii, la o distanță mică de punctul nostru de lucru din județul Alba.",
    ["Hunedoara", "Brad", "Orăștie", "Simeria", "Petroșani", "Hațeg", "Călan"]),
  Z("arad", "Arad", "Arad", "Abrud",
    "Aradul are agricultură pe suprafețe mari și una dintre cele mai active zone de transport rutier din vestul țării, lângă graniță.",
    ["Pecica", "Lipova", "Ineu", "Curtici", "Nădlac", "Chișineu-Criș", "Sântana"]),
  Z("pitesti", "Pitești", "Argeș", "Techirghiol",
    "Argeșul are industrie auto, balastiere și cariere, iar autostrada spre București ține în mișcare multe flote de camioane.",
    ["Mioveni", "Curtea de Argeș", "Câmpulung", "Costești", "Topoloveni", "Râmnicu Vâlcea", "Slatina"]),
  Z("tulcea", "Tulcea", "Tulcea", "Techirghiol",
    "Nordul Dobrogei are cariere de piatră în zona Măcinului, ferme mari și activitate portuară la Dunăre, la un drum scurt de sediul nostru din județul Constanța.",
    ["Babadag", "Măcin", "Isaccea", "Sulina", "Baia", "Hârșova", "Mihail Kogălniceanu"]),
  Z("baia-mare", "Baia Mare", "Maramureș", "Abrud",
    "Maramureșul are cariere, exploatări forestiere și o tradiție minieră lungă, cu utilaje care lucrează pe drumuri grele de munte.",
    ["Sighetu Marmației", "Borșa", "Baia Sprie", "Târgu Lăpuș", "Seini", "Cavnic", "Vișeu de Sus"]),
  Z("bacau", "Bacău", "Bacău", "Techirghiol",
    "Județul Bacău are ferme pe Valea Siretului, exploatări forestiere spre munte și multe firme de transport pe drumul spre nordul Moldovei.",
    ["Onești", "Moinești", "Comănești", "Buhuși", "Dărmănești", "Târgu Ocna"]),
  Z("bistrita", "Bistrița", "Bistrița-Năsăud", "Abrud",
    "În Bistrița-Năsăud se lucrează în ferme și livezi, în exploatări forestiere și în cariere, pe drumuri de deal și de munte.",
    ["Năsăud", "Beclean", "Sângeorz-Băi", "Prundu Bârgăului", "Lechința"]),
  Z("botosani", "Botoșani", "Botoșani", "Techirghiol",
    "Botoșaniul este un județ agricol, cu ferme mari de cereale și de animale, unde tractoarele și utilajele lucrează pe suprafețe întinse.",
    ["Dorohoi", "Flămânzi", "Darabani", "Săveni", "Bucecea"]),
  Z("braila", "Brăila", "Brăila", "Techirghiol",
    "Brăila înseamnă agricultură mare în Bărăgan și în Insula Mare a Brăilei, plus activitate portuară la Dunăre.",
    ["Ianca", "Însurăței", "Făurei", "Chiscani", "Viziru"]),
  Z("buzau", "Buzău", "Buzău", "Techirghiol",
    "Județul Buzău are ferme în câmpie, balastiere pe râul Buzău și un trafic greu intens pe drumul dintre București și Moldova.",
    ["Râmnicu Sărat", "Nehoiu", "Pogoanele", "Pătârlagele", "Mărăcineni"]),
  Z("resita", "Reșița", "Caraș-Severin", "Abrud",
    "Caraș-Severinul are tradiție industrială și minieră, exploatări forestiere și drumuri de munte care cer anvelope rezistente.",
    ["Caransebeș", "Bocșa", "Oravița", "Moldova Nouă", "Oțelu Roșu", "Anina"]),
  Z("calarasi", "Călărași", "Călărași", "Techirghiol",
    "Călărașiul este în inima Bărăganului: ferme mari de cereale, silozuri și activitate portuară la Dunăre.",
    ["Oltenița", "Budești", "Lehliu-Gară", "Fundulea", "Modelu"]),
  Z("sfantu-gheorghe", "Sfântu Gheorghe", "Covasna", "Abrud",
    "În Covasna se lucrează în exploatări forestiere și în ferme, cu utilaje care merg pe drumuri de pădure și de munte.",
    ["Târgu Secuiesc", "Covasna", "Baraolt", "Întorsura Buzăului"]),
  Z("targoviste", "Târgoviște", "Dâmbovița", "Techirghiol",
    "Dâmbovița are industrie, exploatări petroliere, balastiere și ferme, toate cu utilaje și camioane în lucru zilnic.",
    ["Moreni", "Pucioasa", "Găești", "Titu", "Fieni"]),
  Z("giurgiu", "Giurgiu", "Giurgiu", "Techirghiol",
    "Giurgiu are port la Dunăre, punct de trecere a frontierei pentru camioane și agricultură pe suprafețe mari.",
    ["Bolintin-Vale", "Mihăilești", "Comana", "Călugăreni"]),
  Z("targu-jiu", "Târgu Jiu", "Gorj", "Techirghiol",
    "Gorjul are carierele de lignit din bazinul Olteniei, unde lucrează unele dintre cele mai grele utilaje din țară.",
    ["Rovinari", "Motru", "Bumbești-Jiu", "Târgu Cărbunești", "Novaci", "Turceni"]),
  Z("miercurea-ciuc", "Miercurea Ciuc", "Harghita", "Abrud",
    "Harghita are exploatări forestiere, cariere de piatră și ferme de munte, deci utilaje care lucrează pe teren greu și la temperaturi scăzute.",
    ["Odorheiu Secuiesc", "Gheorgheni", "Toplița", "Cristuru Secuiesc", "Bălan"]),
  Z("slobozia", "Slobozia", "Ialomița", "Techirghiol",
    "Ialomița este județ de Bărăgan, cu ferme mari de cereale și utilaje agricole care lucrează sezon după sezon.",
    ["Fetești", "Urziceni", "Țăndărei", "Amara", "Fierbinți-Târg"]),
  Z("drobeta-turnu-severin", "Drobeta-Turnu Severin", "Mehedinți", "Techirghiol",
    "Mehedințiul are port la Dunăre, agricultură în sudul județului și cariere în zona de munte.",
    ["Orșova", "Strehaia", "Vânju Mare", "Baia de Aramă"]),
  Z("piatra-neamt", "Piatra Neamț", "Neamț", "Techirghiol",
    "Neamțul are exploatări forestiere, cariere și ferme pe văile Moldovei și Siretului.",
    ["Roman", "Târgu Neamț", "Bicaz", "Roznov", "Săvinești"]),
  Z("slatina", "Slatina", "Olt", "Techirghiol",
    "Oltul are industrie grea la Slatina și agricultură pe suprafețe mari în sudul județului.",
    ["Caracal", "Balș", "Corabia", "Drăgănești-Olt", "Scornicești"]),
  Z("satu-mare", "Satu Mare", "Satu Mare", "Abrud",
    "Satu Mare are agricultură în Câmpia Someșului și un trafic intens de camioane spre granița de nord-vest.",
    ["Carei", "Negrești-Oaș", "Tășnad", "Ardud", "Livada"]),
  Z("zalau", "Zalău", "Sălaj", "Abrud",
    "Sălajul are industrie la Zalău, ferme și cariere, cu utilaje care lucrează în zone de deal.",
    ["Șimleu Silvaniei", "Jibou", "Cehu Silvaniei"]),
  Z("suceava", "Suceava", "Suceava", "Techirghiol",
    "Suceava are exploatări forestiere întinse, cariere, ferme și transport rutier spre granița de nord.",
    ["Fălticeni", "Rădăuți", "Câmpulung Moldovenesc", "Vatra Dornei", "Gura Humorului", "Siret"]),
  Z("alexandria", "Alexandria", "Teleorman", "Techirghiol",
    "Teleormanul este un județ agricol, cu ferme mari de cereale în câmpie și porturi la Dunăre.",
    ["Roșiorii de Vede", "Turnu Măgurele", "Zimnicea", "Videle"]),
  Z("vaslui", "Vaslui", "Vaslui", "Techirghiol",
    "Vasluiul are ferme de cereale și podgorii, cu tractoare și utilaje agricole în lucru pe tot parcursul anului.",
    ["Bârlad", "Huși", "Negrești", "Murgeni"]),
  Z("ramnicu-valcea", "Râmnicu Vâlcea", "Vâlcea", "Techirghiol",
    "Vâlcea are platformă industrială, cariere, exploatări forestiere și un trafic greu intens pe Valea Oltului.",
    ["Drăgășani", "Băbeni", "Călimănești", "Horezu", "Brezoi"]),
  Z("focsani", "Focșani", "Vrancea", "Techirghiol",
    "Vrancea are podgorii întinse, ferme și exploatări forestiere în zona de munte.",
    ["Adjud", "Mărășești", "Odobești", "Panciu"]),
];

/* Regiunile, pentru afișarea grupată din secțiunea „Livrăm în toată România”. */
export const REGIUNI: { nume: string; din: "Constanța" | "Alba"; orase: string[] }[] = [
  { nume: "Dobrogea și Muntenia", din: "Constanța", orase: ["constanta", "tulcea", "bucuresti", "ploiesti", "pitesti", "braila", "buzau", "calarasi", "targoviste", "giurgiu", "slobozia", "alexandria"] },
  { nume: "Moldova", din: "Constanța", orase: ["iasi", "galati", "bacau", "botosani", "piatra-neamt", "suceava", "vaslui", "focsani"] },
  { nume: "Oltenia", din: "Constanța", orase: ["craiova", "targu-jiu", "drobeta-turnu-severin", "slatina", "ramnicu-valcea"] },
  { nume: "Transilvania", din: "Alba", orase: ["alba-iulia", "cluj-napoca", "targu-mures", "sibiu", "brasov", "deva", "bistrita", "sfantu-gheorghe", "miercurea-ciuc", "zalau"] },
  { nume: "Banat, Crișana și Maramureș", din: "Alba", orase: ["timisoara", "arad", "oradea", "resita", "baia-mare", "satu-mare"] },
];

const HUB_JUDET: Record<Hub, string> = { Techirghiol: "județul Constanța", Abrud: "județul Alba" };

// „în județul Cluj”, dar „în București și Ilfov”
const zonaLarga = (z: Zona) => (z.slug === "bucuresti" ? "București și Ilfov" : `județul ${z.judet}`);

/* Descrierea trebuie să aibă 140–160 de caractere (verificat de scripts/verifica-seo.mjs):
   alegem prima variantă care se încadrează. */
function descriere(z: Zona) {
  const v = [
    `Anvelope pentru utilaje, OTR, agricole și de camion în ${z.oras}: noi, second hand și reșapate. Livrare și montaj în ${zonaLarga(z)}. Sună la 0728 290 270.`,
    `Anvelope pentru utilaje, OTR și camion în ${z.oras}: noi, second hand, reșapate. Livrare și montaj în ${zonaLarga(z)}. Sună la 0728 290 270.`,
    `Anvelope utilaje, OTR, agricole și camion în ${z.oras}: noi, second hand, reșapate. Livrare în ${zonaLarga(z)}. Sună la 0728 290 270.`,
    `Anvelope OTR, agricole și de camion în ${z.oras}: noi, second hand și reșapate. Livrare și montaj la utilaj în ${zonaLarga(z)}. Cere oferta la 0728 290 270.`,
    `Anvelope OTR, agricole și de camion în ${z.oras}, noi, second hand și reșapate. Livrăm și montăm la utilaj în ${zonaLarga(z)}. Sună la 0728 290 270.`,
    `Anvelope OTR, agricole și camion în ${z.oras}: noi, second hand, reșapate. Livrare și montaj în ${zonaLarga(z)}. Sună la 0728 290 270.`,
    `Cauți anvelope OTR, agricole sau de camion în ${z.oras}? Avem noi, second hand și reșapate, cu livrare și montaj la utilaj în ${zonaLarga(z)}. Sună la 0728 290 270.`,
  ];
  return v.find((d) => d.length >= 140 && d.length <= 160) ?? v[0];
}

/* Titlul: „anvelope utilaje” + oraș + județ, sub 60 de caractere. */
function titlu(z: Zona) {
  const cuJudet = z.judet !== z.oras && z.slug !== "bucuresti";
  const v = [
    cuJudet ? `Anvelope utilaje, OTR și camion ${z.oras}, ${z.judet}` : `Anvelope utilaje, OTR și camion în ${z.oras}`,
    cuJudet ? `Anvelope utilaje și camion ${z.oras}, ${z.judet}` : `Anvelope utilaje și camion ${z.oras}`,
    `Anvelope utilaje ${z.oras}`,
  ];
  return v.find((t) => t.length < 58) ?? v[2];
}

export const zonaSlug = (z: Zona) => `anvelope-otr-${z.slug}`;

function pagina(z: Zona): PageData {
  const acasa = (z.hub === "Techirghiol" && z.judet === "Constanța") || (z.hub === "Abrud" && z.judet === "Alba");
  const hub = acasa ? "punctul nostru de lucru din județ" : HUB_JUDET[z.hub];
  const judetLa = z.slug === "bucuresti" ? "București și Ilfov" : `${z.oras}, județul ${z.judet}`;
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
    title: titlu(z),
    description: descriere(z),
    kicker: `${z.oras} · ${z.slug === "bucuresti" ? "Ilfov" : "jud. " + z.judet}`,
    h1: `Anvelope pentru utilaje și camioane în ${judetLa}`,
    lead: `Anvelope noi, second hand și reșapate pentru utilaje și camioane, livrate și montate în ${z.oras} și în ${zonaLarga(z)}, din ${hub}.`,
    service: `Anvelope pentru utilaje, OTR, agricole și de camion în ${z.oras}`,
    svc: "Anvelope OTR / agricole",
    blocks: [
      {
        h: `Anvelope OTR, agricole și de camion în ${z.oras}`,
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
export const ZONE_LINKS = ZONE.map((z) => ({ slug: z.slug, href: "/" + zonaSlug(z), oras: z.oras, judet: z.slug === "bucuresti" ? "București · Ilfov" : z.judet }));

/* Toate județele, pentru pagina de livrare (textul îl citesc și motoarele de căutare). */
export const JUDETE = [
  "Alba", "Arad", "Argeș", "Bacău", "Bihor", "Bistrița-Năsăud", "Botoșani", "Brașov", "Brăila", "Buzău", "Caraș-Severin",
  "Călărași", "Cluj", "Constanța", "Covasna", "Dâmbovița", "Dolj", "Galați", "Giurgiu", "Gorj", "Harghita", "Hunedoara",
  "Ialomița", "Iași", "Ilfov", "Maramureș", "Mehedinți", "Mureș", "Neamț", "Olt", "Prahova", "Satu Mare", "Sălaj", "Sibiu",
  "Suceava", "Teleorman", "Timiș", "Tulcea", "Vaslui", "Vâlcea", "Vrancea", "București",
];
