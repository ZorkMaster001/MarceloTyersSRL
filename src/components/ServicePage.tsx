import { pageSeo } from "@/lib/metadata";
import Link from "next/link";
import Image from "next/image";
import Footer from "./Footer";
import ContactFab from "./ContactFab";
import Faq from "./Faq";
import Offer from "./Offer";
import Reveal from "./Reveal";
import IntroDone from "./IntroDone";
import JsonLd from "./JsonLd";
import { PhoneIcon, WaIcon } from "./Icons";
import { Marquee } from "./Sections";
import { PAGES, type PageData, type Slug } from "@/lib/pages";
import { PHONE, PHONE_SHORT, abs, waLink } from "@/lib/site";

// fundalul hero-ului pentru fiecare pagină (poze reale unde avem)
const HERO: Record<Slug, string> = {
  "livrare-anvelope-romania": "/img/brand/hero.webp",
  "anvelope-otr-agricole": "/img/otr-stoc.webp",
  "anvelope-otr-second-hand": "/img/otr-second-hand.webp",
  "resapare-anvelope-camion": "/img/resapare-camion.webp",
  "reparatii-anvelope": "/video/reparatii.webp",
  "service-anvelope-otr": "/img/service-teren.webp",
  "despre-noi": "/video/diplome-poster.webp",
  servicii: "/img/brand/loading-bg.webp",
  contact: "/img/brand/loading-bg.webp",
};

const HERO_ALT: Record<Slug, string> = {
  "livrare-anvelope-romania": "Utilaj echipat cu anvelope OTR livrate de Marcelo Tyres",
  "anvelope-otr-agricole": "Anvelope pentru utilaje în curtea atelierului",
  "anvelope-otr-second-hand": "Anvelope OTR second hand din stoc",
  "resapare-anvelope-camion": "Anvelopă de camion reșapată",
  "reparatii-anvelope": "Reparație la o anvelopă de utilaj",
  "service-anvelope-otr": "Schimb de anvelopă OTR la un dumper, pe șantier",
  "despre-noi": "Diplomele obținute de Marcelo Tyres",
  "servicii": "Anvelope grele pentru utilaje",
  "contact": "Anvelope pentru utilaje grele"
};


const related: Partial<Record<Slug, Slug[]>> = {
  "anvelope-otr-agricole": ["anvelope-otr-second-hand", "service-anvelope-otr"],
  "anvelope-otr-second-hand": ["anvelope-otr-agricole", "service-anvelope-otr"],
  "resapare-anvelope-camion": ["reparatii-anvelope", "service-anvelope-otr"],
  "reparatii-anvelope": ["resapare-anvelope-camion", "service-anvelope-otr"],
  "service-anvelope-otr": ["reparatii-anvelope", "livrare-anvelope-romania"],
  "livrare-anvelope-romania": ["anvelope-otr-agricole", "service-anvelope-otr"],
};

export function pageMetadata(slug: Slug) {
  const p = PAGES[slug];
  return pageSeo("/" + slug, p.title, p.description);
}

/* Pagină de serviciu: antet (breadcrumb, H1, text), conținut, secțiunile primite,
   întrebări frecvente, ofertă. Date structurate: BreadcrumbList + Service. */
export default function ServicePage({ slug, data, children }: { slug?: Slug; data?: PageData; children?: React.ReactNode }) {
  const p: PageData = data ?? PAGES[slug!];
  const hero = slug ? HERO[slug] : "/img/stoc-second-hand-2.webp";
  const heroAlt = slug ? HERO_ALT[slug] : "Anvelope OTR pe stoc la Marcelo Tyres";
  const rel: Slug[] = (slug && related[slug]) || ["anvelope-otr-second-hand", "resapare-anvelope-camion", "livrare-anvelope-romania"];
  const url = abs(`/${p.slug}`);
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: abs("/") },
        ...(data ? [{ "@type": "ListItem", position: 2, name: "Livrare în România", item: abs("/livrare-anvelope-romania") }] : []),
        { "@type": "ListItem", position: data ? 3 : 2, name: p.crumb, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#pagina`,
      url,
      name: p.title,
      description: p.description,
      inLanguage: "ro-RO",
      isPartOf: { "@id": `${abs("/")}#website` },
      about: { "@id": `${abs("/")}#firma` },
    },
    ...(p.service
      ? [{
          "@context": "https://schema.org",
          "@type": "Service",
          name: p.service,
          serviceType: p.service,
          description: p.description,
          url,
          provider: { "@id": `${abs("/")}#firma` },
          areaServed: { "@type": "Country", name: "România" },
        }]
      : []),
  ];
  const svc = p.svc;

  return (
    <>
      <IntroDone />
      <JsonLd data={ld} />
      <main id="continut" className="page-in">
        {/* hero ca pe prima pagină: poză pe tot ecranul, titlu mare, intrare animată */}
        <section className="relative isolate flex min-h-[82svh] items-end overflow-hidden bg-ink pt-28 pb-[clamp(48px,7vw,96px)] lg:min-h-[88svh]">
          <Image src={hero} alt={heroAlt} fill preload sizes="100vw" className="hero-zoom -z-20 object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(15,17,19,.92)_0%,rgba(15,17,19,.7)_42%,rgba(15,17,19,.2)_100%),linear-gradient(180deg,rgba(15,17,19,.55)_0%,transparent_30%,transparent_60%,var(--color-ink)_100%)]" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1 bg-gradient-to-r from-brand-red via-accent to-transparent opacity-80" />
          <div className="wrap">
            <p className="hero-in label inline-flex items-center gap-2 text-[11px] text-accent" style={{ animationDelay: ".05s" }}><span className="size-1.5 bg-accent" />{p.kicker}</p>
            <h1 className="hero-in heading mt-5 max-w-[18ch] text-[clamp(40px,6.2vw,92px)] leading-[.95] text-white" style={{ animationDelay: ".15s" }}>{p.h1}</h1>
            <p className="hero-in lead mt-6 max-w-[58ch] text-white/75" style={{ animationDelay: ".3s" }}>{p.lead}</p>
            <div data-nosnippet className="hero-in mt-9 flex flex-wrap gap-3" style={{ animationDelay: ".45s" }}>
              <a href="#oferta" data-svc={svc} className="btn btn-primary">Cere ofertă</a>
              <a href={`tel:${PHONE}`} className="btn bg-white/[.1] text-white ring-1 ring-white/15 backdrop-blur-sm hover:bg-white/[.16]"><PhoneIcon className="size-4" /> {PHONE_SHORT}</a>
              <a href={waLink(`Bună ziua! Aș dori informații despre: ${p.crumb}.`)} target="_blank" rel="noopener" className="btn bg-wa text-white hover:brightness-110"><WaIcon className="size-4" /> WhatsApp</a>
            </div>
          </div>
        </section>
        <Marquee />

        {p.blocks.length > 0 && (
          <section className="sec bg-paper text-text">
            <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-2">
              {p.blocks.map((b) => (
                <Reveal key={b.h} className="max-w-[62ch]">
                  <h2 className="heading text-[clamp(24px,2.4vw,32px)]">{b.h}</h2>
                  {b.p?.map((t) => <p key={t} className="mt-4 text-[16.5px] leading-relaxed text-gray">{t}</p>)}
                  {b.list && (
                    <ul className="mt-5 grid gap-3">
                      {b.list.map((t) => (
                        <li key={t} className="flex items-start gap-3 text-[16px]">
                          <svg viewBox="0 0 20 20" className="mt-1 size-[18px] shrink-0 fill-none stroke-brand-red [stroke-width:2.4]" aria-hidden="true"><path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {(data || (slug && related[slug])) && (
          <nav aria-label="Servicii conexe" className="bg-paper text-text">
            <div className="wrap flex flex-wrap items-center gap-2.5 pb-10">
              <span className="label mr-1 text-[11px] text-gray">Vezi și</span>
              {rel.map((other) => (
                <Link key={other} href={"/" + other} className="rounded-full bg-white px-4 py-2 text-[14.5px] font-medium shadow-[0_10px_24px_-18px_rgba(0,0,0,.5)] ring-1 ring-black/[.06] transition-colors hover:bg-text hover:text-white">{PAGES[other].crumb}</Link>
              ))}
            </div>
          </nav>
        )}
        {children}
        <Faq items={p.faq} />
        <Offer />
      </main>
      <Footer />
      <ContactFab />
    </>
  );
}
