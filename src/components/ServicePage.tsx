import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "./Header";
import Footer from "./Footer";
import ContactFab from "./ContactFab";
import Faq from "./Faq";
import Offer from "./Offer";
import Reveal from "./Reveal";
import IntroDone from "./IntroDone";
import JsonLd from "./JsonLd";
import { PhoneIcon, WaIcon } from "./Icons";
import { PAGES, type PageData, type Slug } from "@/lib/pages";
import { PHONE, PHONE_SHORT, SITE_NAME, abs, waLink } from "@/lib/site";

export function pageMetadata(slug: Slug): Metadata {
  const p = PAGES[slug];
  const url = `/${p.slug}`;
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "ro_RO", url, siteName: SITE_NAME, title: `${p.title} | ${SITE_NAME}`, description: p.description, images: [{ url: "/img/og.jpg", width: 1200, height: 630 }] },
  };
}

/* Pagină de serviciu: antet (breadcrumb, H1, text), conținut, secțiunile primite,
   întrebări frecvente, ofertă. Date structurate: BreadcrumbList + Service. */
export default function ServicePage({ slug, children }: { slug: Slug; children?: React.ReactNode }) {
  const p: PageData = PAGES[slug];
  const url = abs(`/${p.slug}`);
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: abs("/") },
        { "@type": "ListItem", position: 2, name: p.crumb, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#pagina`,
      url,
      name: `${p.title} | ${SITE_NAME}`,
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
      <Header instant />
      <main id="continut">
        <section className="relative isolate overflow-hidden bg-ink pt-[clamp(120px,14vw,170px)] pb-[clamp(56px,7vw,96px)]">
          <Image src="/img/brand/textura.webp" alt="" fill sizes="100vw" aria-hidden="true" className="-z-20 object-cover opacity-[.18]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_70%_at_85%_10%,rgba(244,180,0,.14),transparent_70%),linear-gradient(180deg,transparent_40%,var(--color-ink)_100%)]" />
          <div className="wrap">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 text-[13px] text-mute">
                <li><Link href="/" className="transition-colors hover:text-white">Acasă</Link></li>
                <li aria-hidden="true" className="text-white/25">/</li>
                <li aria-current="page" className="text-white/80">{p.crumb}</li>
              </ol>
            </nav>
            <p className="label mt-8 inline-flex items-center gap-2 text-[11px] text-accent"><span className="size-1.5 bg-accent" />{p.kicker}</p>
            <h1 className="h2-display mt-4 max-w-[20ch]">{p.h1}</h1>
            <p className="lead mt-5 max-w-[62ch] text-mute">{p.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#oferta" data-svc={svc} className="btn btn-primary">Cere ofertă</a>
              <a href={`tel:${PHONE}`} className="btn bg-white/[.07] text-white ring-1 ring-white/10 hover:bg-white/[.12]"><PhoneIcon className="size-4" /> {PHONE_SHORT}</a>
              <a href={waLink(`Bună ziua! Aș dori informații despre: ${p.crumb}.`)} target="_blank" rel="noopener" className="btn bg-wa text-white hover:brightness-110"><WaIcon className="size-4" /> WhatsApp</a>
            </div>
          </div>
        </section>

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

        {children}
        <Faq items={p.faq} />
        <Offer />
      </main>
      <Footer />
      <ContactFab />
    </>
  );
}
