/* Conținutul paginilor de servicii: titluri, descrieri (SEO), text și întrebări frecvente.
   Fără cifre / ani / mărci neconfirmate: doar ce știm sigur despre firmă. */

export type QA = readonly [string, string];
export type Block = { h: string; p?: string[]; list?: string[] };
export type PageData = {
  slug: string;
  lastModified: string;
  crumb: string;
  title: string; // <title> (se adaugă automat „| Marcelo Tyres SRL”)
  description: string;
  kicker: string;
  h1: string;
  lead: string;
  service?: string; // tipul serviciului pentru schema.org
  svc?: string; // serviciul preselectat în formular
  blocks: Block[];
  faq: QA[];
};

const DIM_QA: QA = [
  "Unde găsesc dimensiunea anvelopei?",
  "E scrisă pe flancul anvelopei. La OTR arată de obicei ca 23.5R25 sau 20.5-25, la camion ca 315/80 R22.5, iar la agricole ca 480/70 R38. Trimite-ne dimensiunea sau o poză cu flancul și îți spunem ce avem.",
];
const PRICE_QA: QA = [
  "Cum aflu prețul?",
  "Cel mai rapid: sună la 0728 290 270 sau trimite pe WhatsApp dimensiunea și, dacă poți, o poză cu anvelopa. Poți folosi și formularul de ofertă de pe site. Revenim cu prețul cât mai repede.",
];
const WHERE_QA: QA = [
  "Unde vă găsim?",
  "Sediul este în Techirghiol, jud. Constanța (Str. Alunului nr. 2), iar punctul de lucru în Abrud, jud. Alba (Str. Decebal nr. 11). Livrăm și montăm în toată țara.",
];
const FIELD_QA: QA = [
  "Puteți veni la utilaj, pe șantier sau în carieră?",
  "Da. Avem transport propriu și facem livrare, montaj și service direct la locul de muncă: carieră, șantier, fermă sau parc auto. Spune-ne locația și utilajul.",
];

// întrebările de pe prima pagină
export const HOME_QA: QA[] = [
  ["Ce dimensiuni de anvelope de camion reșapați?", "Reșapăm anvelope de camion în toate dimensiunile. Spune-ne dimensiunea (o găsești pe flancul anvelopei, de ex. 315/80 R22.5) și îți confirmăm imediat."],
  ["Aveți anvelope OTR second hand pe stoc?", "Da, avem în permanență anvelope OTR și agricole second hand, verificate înainte de vânzare. Stocul se schimbă des, așa că întreabă-ne de dimensiunea de care ai nevoie."],
  ["Puteți veni la utilaj, pe șantier sau în carieră?", "Da. Facem livrare cu transport propriu și intervenții de montaj și service direct la locul de muncă. Spune-ne locația și utilajul."],
  ["De unde știu dacă anvelopa mea merită reșapată?", "Totul depinde de starea carcasei. O inspectăm și îți spunem sincer dacă merită reșapată, reparată sau înlocuită. Alegi varianta cea mai economică."],
  ["Cum aflu prețul?", "Cel mai rapid: sună-ne sau trimite pe WhatsApp dimensiunea și, dacă poți, o poză cu anvelopa. Revenim cu prețul cât mai repede."],
  ["Unde vă găsim?", "Sediul este în Techirghiol, jud. Constanța (Str. Alunului nr. 2), iar punctul de lucru în Abrud, jud. Alba (Str. Decebal nr. 11). Livrăm în toată țara."],
];

export const PAGES = {
  "anvelope-otr-agricole": {
    slug: "anvelope-otr-agricole",
    lastModified: "2026-12-14",
    crumb: "Anvelope OTR și agricole",
    title: "Anvelope OTR și agricole, noi și second hand",
    description:
      "Anvelope OTR pentru încărcătoare frontale, dumpere și buldoexcavatoare și anvelope agricole pentru tractoare. Noi și second hand verificate, cu livrare și montaj în toată țara.",
    kicker: "Anvelope",
    h1: "Anvelope OTR și agricole, noi și second hand",
    lead: "Anvelope pentru utilajele care lucrează în carieră, pe șantier și pe câmp. Îți recomandăm varianta potrivită pentru utilaj și buget: nouă, second hand sau reșapată.",
    service: "Vânzare anvelope OTR și agricole",
    svc: "Anvelope OTR / agricole",
    blocks: [
      {
        h: "Ce sunt anvelopele OTR",
        p: [
          "OTR vine de la „off the road”: anvelope făcute pentru utilaje care lucrează în afara drumurilor. Au carcasă rezistentă, flancuri groase și profil adânc, pentru teren cu piatră, noroi și încărcări mari.",
          "Anvelopele agricole sunt gândite pentru tractoare, remorci și utilaje de câmp: aderență bună în teren moale și presiune mai mică pe sol.",
        ],
      },
      {
        h: "Pentru ce utilaje avem anvelope",
        list: [
          "Încărcătoare frontale și buldoexcavatoare",
          "Dumpere pentru carieră și șantier",
          "Tractoare și utilaje agricole",
          "Camioane, pentru tracțiune și direcție",
          "Dimensiuni mari, greu de găsit",
        ],
      },
      {
        h: "Nouă, second hand sau reșapată?",
        p: [
          "Anvelopa nouă e alegerea potrivită pentru utilajele care lucrează intens și au nevoie de durata maximă de viață. Una second hand verificată e o soluție bună când vrei să repui rapid utilajul în lucru, cu un cost mai mic. Reșaparea refolosește o carcasă sănătoasă și e cea mai economică variantă pentru flote.",
          "Îți spunem sincer care variantă se potrivește, în funcție de utilaj, de cât lucrează și de buget.",
        ],
      },
    ],
    faq: [
      DIM_QA,
      ["Aveți anvelope OTR second hand pe stoc?", "Da, avem permanent anvelope OTR și agricole second hand, verificate înainte de vânzare. Stocul se schimbă des, așa că întreabă-ne de dimensiunea de care ai nevoie."],
      FIELD_QA,
      PRICE_QA,
    ],
  },

  "anvelope-otr-second-hand": {
    slug: "anvelope-otr-second-hand",
    lastModified: "2026-12-14",
    crumb: "Anvelope OTR second hand",
    title: "Anvelope OTR second hand verificate, pe stoc",
    description:
      "Anvelope OTR și agricole second hand pe stoc, verificate înainte de vânzare: pentru încărcătoare frontale, dumpere și tractoare. Întreabă de dimensiune, livrăm în toată țara.",
    kicker: "Stoc OTR",
    h1: "Anvelope OTR second hand, verificate și gata de montaj",
    lead: "Avem permanent pe stoc anvelope OTR și agricole second hand. Stocul se schimbă des: spune-ne dimensiunea și îți confirmăm disponibilitatea.",
    service: "Vânzare anvelope OTR second hand",
    svc: "Anvelope OTR second hand",
    blocks: [
      {
        h: "De ce second hand",
        p: [
          "O anvelopă OTR nouă costă mult și uneori se găsește greu, mai ales în dimensiuni mari. O anvelopă second hand în stare bună repune utilajul în lucru repede și la un cost mai mic.",
        ],
      },
      {
        h: "Ce verificăm înainte de vânzare",
        list: [
          "Starea carcasei și a flancurilor",
          "Profilul rămas",
          "Tăieturi, umflături sau reparații anterioare",
          "Potrivirea cu utilajul și cu lucrul pe care îl face",
        ],
      },
      {
        h: "Cum ceri o anvelopă",
        p: [
          "Trimite-ne dimensiunea de pe flanc (de exemplu 23.5R25 sau 20.5-25), tipul utilajului și locul unde lucrează. Îți spunem ce avem pe stoc, cu poze, și putem livra și monta direct la utilaj.",
        ],
      },
    ],
    faq: [
      DIM_QA,
      ["Pot vedea anvelopa înainte să o cumpăr?", "Da. Îți trimitem poze pe WhatsApp sau poți veni să o vezi la sediul din Techirghiol ori la punctul de lucru din Abrud."],
      FIELD_QA,
      PRICE_QA,
    ],
  },

  "resapare-anvelope-camion": {
    slug: "resapare-anvelope-camion",
    lastModified: "2026-12-14",
    crumb: "Reșapare anvelope",
    title: "Reșapare anvelope camion în toate dimensiunile și reșapare OTR",
    description:
      "Reșapare anvelope de camion în toate dimensiunile și reșapare anvelope OTR. Carcasă verificată, bandă de rulare nouă, cost mult sub o anvelopă nouă. Techirghiol și Abrud.",
    kicker: "Reșapare",
    h1: "Reșapare anvelope camion și OTR",
    lead: "Reșaparea refolosește carcasa sănătoasă și îi aplică o bandă de rulare nouă: o anvelopă pregătită de drum sau de carieră, la o fracțiune din prețul uneia noi.",
    service: "Reșapare anvelope camion și OTR",
    svc: "Reșapare camion",
    blocks: [
      {
        h: "Ce este reșaparea",
        p: [
          "Carcasa unei anvelope de camion sau OTR rezistă mult mai mult decât banda de rulare. La reșapare îndepărtăm banda uzată, aplicăm una nouă și o vulcanizăm pe carcasă. Rezultatul e o anvelopă care lucrează din nou, fără costul uneia noi.",
        ],
      },
      {
        h: "De ce merită",
        list: [
          "Cost semnificativ mai mic decât o anvelopă nouă",
          "Aceeași carcasă, verificată, cu bandă de rulare nouă",
          "Mai puține anvelope aruncate, mai puțin cauciuc consumat",
          "Potrivită pentru flote de camioane și utilaje care rulează mult",
        ],
      },
      {
        h: "Când se poate reșapa",
        p: [
          "Totul depinde de starea carcasei. O inspectăm înainte și îți spunem sincer dacă merită reșapată, reparată sau înlocuită. Reșapăm anvelope de camion în toate dimensiunile și readucem în exploatare și anvelope OTR mari.",
        ],
      },
    ],
    faq: [
      ["Ce dimensiuni de anvelope de camion reșapați?", "Reșapăm anvelope de camion în toate dimensiunile. Spune-ne dimensiunea (de ex. 315/80 R22.5) și îți confirmăm imediat."],
      ["De unde știu dacă anvelopa mea merită reșapată?", "Depinde de starea carcasei. O inspectăm și îți spunem sincer dacă merită reșapată, reparată sau înlocuită, ca să alegi varianta cea mai economică."],
      ["Reșapați și anvelope OTR?", "Da. Reșapăm și facem service pentru anvelope OTR de utilaj, nu doar pentru camion."],
      PRICE_QA,
    ],
  },

  "reparatii-anvelope": {
    slug: "reparatii-anvelope",
    lastModified: "2026-12-14",
    crumb: "Reparații anvelope",
    title: "Reparații anvelope OTR, agricole și camion",
    description:
      "Reparații profesionale pentru anvelope OTR, agricole și de camion: tăieturi, înțepături și flancuri afectate. În atelier sau direct la utilaj. Techirghiol și Abrud.",
    kicker: "Reparații",
    h1: "Reparații anvelope OTR, agricole și camion",
    lead: "Tăieturi, înțepături și flancuri afectate, reparate profesional și verificate. Reparăm ce se poate repara, ca utilajul să revină repede la lucru.",
    service: "Reparații anvelope",
    svc: "Reparație anvelopă",
    blocks: [
      {
        h: "Ce reparăm",
        list: [
          "Tăieturi în banda de rulare și în flanc",
          "Înțepături și perforații",
          "Flancuri afectate",
          "Anvelope OTR de utilaj, agricole și de camion",
        ],
      },
      {
        h: "În atelier sau la utilaj",
        p: [
          "Anvelopele mari de utilaj le putem demonta și monta direct în carieră, pe șantier sau la fermă, apoi le reparăm și le aducem înapoi. Pentru camioane și utilaje mai mici lucrăm și în atelier.",
        ],
      },
      {
        h: "Când nu merită reparată",
        p: [
          "Nu orice defect se poate repara în siguranță. Dacă o reparație nu ar ține, îți spunem direct și îți propunem varianta cea mai economică: reșapare, o anvelopă second hand sau una nouă.",
        ],
      },
    ],
    faq: [
      ["Ce defecte se pot repara?", "Tăieturile, înțepăturile și multe defecte de flanc se pot repara, în funcție de mărime și de poziție. Ne trimiți o poză și îți spunem dacă se poate."],
      FIELD_QA,
      PRICE_QA,
      WHERE_QA,
    ],
  },

  "service-anvelope-otr": {
    slug: "service-anvelope-otr",
    lastModified: "2026-12-14",
    crumb: "Service pe teren",
    title: "Service anvelope OTR pe teren: carieră, șantier, fermă",
    description:
      "Service anvelope OTR la locul de muncă: demontare, montare, reparații și livrare cu transport propriu, în carieră, pe șantier sau la fermă. În toată țara.",
    kicker: "Pe teren",
    h1: "Service anvelope OTR direct la utilaj",
    lead: "Un utilaj oprit costă. Venim noi la el: livrare, montaj și intervenții direct în carieră, pe șantier, la fermă sau în parcul auto.",
    service: "Service anvelope OTR pe teren",
    svc: "Reșapare / service OTR",
    blocks: [
      {
        h: "Ce facem la fața locului",
        list: [
          "Demontare și montare anvelope OTR și agricole",
          "Înlocuirea anvelopelor defecte",
          "Livrare cu transport propriu",
          "Echipament pentru anvelope de dimensiuni mari",
        ],
      },
      {
        h: "Unde intervenim",
        p: [
          "Lucrăm cu cariere, șantiere, ferme și firme de transport. Avem sediul în Techirghiol (Constanța) și punct de lucru în Abrud (Alba), iar livrarea și montajul le facem în toată țara.",
        ],
      },
    ],
    faq: [FIELD_QA, DIM_QA, PRICE_QA, WHERE_QA],
  },

  servicii: {
    slug: "servicii",
    lastModified: "2026-12-14",
    crumb: "Servicii",
    title: "Servicii anvelope: vânzare, reșapare, reparații, service OTR",
    description:
      "Toate serviciile Marcelo Tyres: anvelope OTR și agricole noi și second hand, reșapare camion în toate dimensiunile, reșapare și service OTR, reparații, livrare și montaj.",
    kicker: "Servicii",
    h1: "Tot ce ține de anvelopele grele, într-un singur loc",
    lead: "De la vânzare și reșapare până la montaj pe teren, lucrăm cu flote de camioane, cariere, șantiere și ferme.",
    blocks: [],
    faq: [DIM_QA, FIELD_QA, PRICE_QA, WHERE_QA],
  },

  "despre-noi": {
    slug: "despre-noi",
    lastModified: "2026-12-14",
    crumb: "Despre noi",
    title: "Despre Marcelo Tyres: specialiști în anvelope grele",
    description:
      "Marcelo Tyres SRL este o firmă specializată în anvelope grele: OTR, agricole și camion. Sediu în Techirghiol (CT), punct de lucru în Abrud (AB), diplome de la Camera de Comerț și Industrie.",
    kicker: "Despre noi",
    h1: "Marcelo Tyres, specialiști în anvelope grele",
    lead: "Lucrăm de mulți ani cu anvelope OTR, agricole și de camion. Cunoaștem utilajele și condițiile în care lucrează.",
    blocks: [
      {
        h: "Cine suntem",
        p: [
          "Marcelo Tyres SRL vinde, reșapează, repară și montează anvelope pentru utilaje grele și camioane. Avem sediul în Techirghiol, jud. Constanța, și un punct de lucru în Abrud, jud. Alba, iar livrarea și montajul le facem în toată țara.",
          "Seriozitatea noastră a fost recunoscută de clienți și de Camera de Comerț și Industrie, care ne-a clasat de mai multe ori în topul firmelor.",
        ],
      },
    ],
    faq: [WHERE_QA, FIELD_QA, PRICE_QA],
  },

  contact: {
    slug: "contact",
    lastModified: "2026-12-14",
    crumb: "Contact",
    title: "Contact: Techirghiol (Constanța) și Abrud (Alba)",
    description:
      "Contact Marcelo Tyres SRL: tel. 0728 290 270, WhatsApp. Sediu în Techirghiol, Str. Alunului nr. 2, jud. Constanța; punct de lucru în Abrud, Str. Decebal nr. 11, jud. Alba.",
    kicker: "Contact",
    h1: "Contact și locații",
    lead: "Sună-ne sau scrie-ne pe WhatsApp la 0728 290 270. Discuți direct cu oamenii care fac lucrarea.",
    blocks: [],
    faq: [WHERE_QA, PRICE_QA, FIELD_QA],
  },
} satisfies Record<string, PageData>;

export type Slug = keyof typeof PAGES;
export const SLUGS = Object.keys(PAGES) as Slug[];
