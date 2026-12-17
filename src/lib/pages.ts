/* Conținutul paginilor de servicii: titluri, descrieri (SEO), text și întrebări frecvente.
   Fără cifre / ani / mărci neconfirmate: doar ce știm sigur despre firmă. */

export type QA = readonly [string, string];
export type Block = { h: string; p?: string[]; list?: string[] };
export type PageData = {
  slug: string;
  lastModified: string;
  crumb: string;
  title: string;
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
  "Sediul este în Techirghiol, jud. Constanța (Str. Avram Iancu nr. 4), iar punctul de lucru în Abrud, jud. Alba (Str. Decebal nr. 11). Livrăm și montăm în toată țara.",
];
const FIELD_QA: QA = [
  "Puteți veni la utilaj, pe șantier sau în carieră?",
  "Da. Avem transport propriu și facem livrare, montaj și service direct la locul de muncă: carieră, șantier, fermă sau parc auto. Spune-ne locația și utilajul.",
];

// întrebările de pe prima pagină
export const HOME_SEO = {
  title: "Anvelope OTR, agricole și reșapare camion | Marcelo Tyres",
  description:
    "Anvelope OTR și agricole noi, second hand și reșapate, reșapare camion și service la utilaj. Livrare și montaj în toată România. Sună la 0728 290 270.",
};

export const HOME_QA: QA[] = [
  ["Ce dimensiuni de anvelope de camion reșapați?", "Reșapăm anvelope de camion în toate dimensiunile. Spune-ne dimensiunea (o găsești pe flancul anvelopei, de ex. 315/80 R22.5) și îți confirmăm imediat."],
  ["Aveți anvelope OTR second hand pe stoc?", "Da, avem în permanență anvelope OTR și agricole second hand, verificate înainte de vânzare. Stocul se schimbă des, așa că întreabă-ne de dimensiunea de care ai nevoie."],
  ["Puteți veni la utilaj, pe șantier sau în carieră?", "Da. Facem livrare cu transport propriu și intervenții de montaj și service direct la locul de muncă. Spune-ne locația și utilajul."],
  ["De unde știu dacă anvelopa mea merită reșapată?", "Totul depinde de starea carcasei. O inspectăm și îți spunem sincer dacă merită reșapată, reparată sau înlocuită. Alegi varianta cea mai economică."],
  ["Cum aflu prețul?", "Cel mai rapid: sună-ne sau trimite pe WhatsApp dimensiunea și, dacă poți, o poză cu anvelopa. Revenim cu prețul cât mai repede."],
  ["Unde vă găsim?", "Sediul este în Techirghiol, jud. Constanța (Str. Avram Iancu nr. 4), iar punctul de lucru în Abrud, jud. Alba (Str. Decebal nr. 11). Livrăm în toată țara."],
];

export const PAGES = {
  "anvelope-otr-agricole": {
    slug: "anvelope-otr-agricole",
    lastModified: "2026-12-17",
    crumb: "Anvelope OTR și agricole",
    title: "Anvelope OTR și agricole pentru utilaje",
    description:
      "Alege anvelope OTR pentru încărcătoare și dumpere sau anvelope agricole pentru tractoare. Livrăm și montăm anvelope noi și second hand în țară.",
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
    lastModified: "2026-12-17",
    crumb: "Anvelope OTR second hand",
    title: "Anvelope OTR second hand verificate, pe stoc",
    description:
      "Cauți anvelope OTR second hand pentru încărcător, dumper sau tractor? Verificăm anvelopele înainte de vânzare. Cere stocul pe dimensiunea utilajului tău.",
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
    lastModified: "2026-12-17",
    crumb: "Reșapare anvelope",
    title: "Reșapare anvelope camion și OTR",
    description:
      "Reșapăm anvelope de camion în toate dimensiunile și anvelope OTR. Află cum verificăm carcasa și aplicăm banda de rulare. Cere o evaluare pentru flota ta.",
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
        h: "Două profile: de șosea și on/off",
        p: [
          "Reșapăm anvelopele de camion cu două tipuri de profil. Profilul de șosea e pentru camioanele care rulează mai ales pe asfalt, la drum lung sau în distribuție. Profilul on/off e pentru basculante și camioane care intră și în șantier, în carieră sau pe drum de exploatare.",
          "Spune-ne ce transporți și pe ce drumuri, iar noi îți recomandăm profilul potrivit pentru fiecare axă.",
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
      ["Ce profile de reșapare aveți pentru camion?", "Două: profil de șosea, pentru camioanele care rulează pe asfalt, și profil on/off, pentru basculante și camioane care intră și în șantier sau carieră. Îți recomandăm profilul după drumurile pe care lucrezi."],
      ["Reșapați și anvelope OTR?", "Da. Reșapăm și facem service pentru anvelope OTR de utilaj și avem și anvelope industriale reșapate, nu doar pentru camion."],
      PRICE_QA,
    ],
  },

  "reparatii-anvelope": {
    slug: "reparatii-anvelope",
    lastModified: "2026-12-17",
    crumb: "Reparații anvelope",
    title: "Reparații anvelope OTR, agricole și camion",
    description:
      "Reparăm anvelope OTR, agricole și de camion cu tăieturi, înțepături sau flancuri afectate. Cere o evaluare în atelier sau o intervenție direct la utilaj.",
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
    lastModified: "2026-12-17",
    crumb: "Service pe teren",
    title: "Service anvelope OTR pe teren",
    description:
      "Solicită service pentru anvelope OTR direct în carieră, pe șantier sau la fermă. Echipa Marcelo Tyres asigură demontare, montaj și livrare în toată țara.",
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
    lastModified: "2026-12-17",
    crumb: "Servicii",
    title: "Servicii pentru anvelope grele",
    description:
      "Descoperă serviciile Marcelo Tyres pentru anvelope grele. Alege anvelope noi sau second hand, reșapare de camion, reparații în atelier sau montaj la utilaj.",
    kicker: "Servicii",
    h1: "Servicii pentru anvelope grele",
    lead: "De la vânzare și reșapare până la montaj pe teren, lucrăm cu flote de camioane, cariere, șantiere și ferme.",
    blocks: [],
    faq: [DIM_QA, FIELD_QA, PRICE_QA, WHERE_QA],
  },

  "livrare-anvelope-romania": {
    slug: "livrare-anvelope-romania",
    lastModified: "2026-12-17",
    crumb: "Livrare în România",
    title: "Livrare anvelope OTR și camion în România",
    description:
      "Livrăm și montăm anvelope OTR, agricole și de camion în toată România, din Techirghiol și Abrud. Vezi orașele și județele acoperite și cere o ofertă.",
    kicker: "Zone de livrare",
    h1: "Anvelope OTR, agricole și de camion, livrate în toată România",
    lead: "Două puncte de lucru, la Techirghiol și la Abrud, și transport propriu. Ajungem cu anvelopa și cu echipa de montaj în orice județ.",
    service: "Livrare și montaj anvelope în România",
    svc: "Anvelope OTR / agricole",
    blocks: [
      {
        h: "Cum acoperim țara",
        p: [
          "Din Techirghiol, jud. Constanța, livrăm în Dobrogea, Muntenia, Oltenia și Moldova: București, Constanța, Galați, Ploiești, Craiova, Iași și localitățile dintre ele.",
          "Din Abrud, jud. Alba, livrăm în Transilvania, Banat, Crișana și Maramureș: Cluj-Napoca, Târgu Mureș, Sibiu, Brașov, Timișoara, Oradea, Deva și zona Apusenilor.",
        ],
      },
      {
        h: "Ce putem aduce la tine",
        list: [
          "Anvelope OTR noi și second hand pentru încărcătoare și dumpere",
          "Anvelope agricole pentru tractoare și utilaje",
          "Anvelope de camion noi și reșapate, profil de șosea sau on/off",
          "Anvelope industriale reșapate",
          "Echipă de montaj direct la utilaj",
        ],
      },
    ],
    faq: [
      ["În ce orașe livrați anvelope?", "În toată România. Cel mai des livrăm în București, Constanța, Cluj-Napoca, Târgu Mureș, Timișoara, Iași, Brașov, Sibiu, Alba Iulia, Craiova, Oradea, Galați și Ploiești, dar ajungem în orice județ."],
      FIELD_QA,
      DIM_QA,
      PRICE_QA,
      WHERE_QA,
    ],
  },

  "despre-noi": {
    slug: "despre-noi",
    lastModified: "2026-12-17",
    crumb: "Despre noi",
    title: "Despre Marcelo Tyres și atelierul de anvelope",
    description:
      "Cunoaște echipa Marcelo Tyres din Techirghiol și Abrud. Lucrăm cu anvelope grele pentru camioane și utilaje, de la alegerea dimensiunii până la montaj pe teren.",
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
    lastModified: "2026-12-17",
    crumb: "Contact",
    title: "Contact Marcelo Tyres în Techirghiol și Abrud",
    description:
      "Contact Marcelo Tyres la 0728 290 270 sau pe WhatsApp. Sediu: Str. Avram Iancu nr. 4, Techirghiol. Punct de lucru: Str. Decebal nr. 11, Abrud.",
    kicker: "Contact",
    h1: "Contact și locații",
    lead: "Sună-ne sau scrie-ne pe WhatsApp la 0728 290 270. Discuți direct cu oamenii care fac lucrarea.",
    blocks: [],
    faq: [WHERE_QA, PRICE_QA, FIELD_QA],
  },
} satisfies Record<string, PageData>;

export type Slug = keyof typeof PAGES;
export const SLUGS = Object.keys(PAGES) as Slug[];
