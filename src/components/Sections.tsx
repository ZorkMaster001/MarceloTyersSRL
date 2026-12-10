import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import { LOCATIONS } from "@/lib/site";

/* ---------------- Banda cu identitatea firmei ---------------- */
export function Marquee() {
  return (
    <div aria-hidden="true" className="overflow-hidden bg-black">
      <div className="flex w-max animate-marquee">
        {[0, 1, 2, 3].map((i) => (
          <Image key={i} src="/img/banda.webp" alt="" width={1119} height={160} sizes="1119px" className="h-[clamp(64px,6.5vw,96px)] w-auto flex-none" />
        ))}
      </div>
    </div>
  );
}

export function Tag({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span className={`label inline-flex items-center gap-2 text-[11px] ${light ? "text-gray" : "text-white/80"}`}>
      <span className="size-1.5 bg-accent" />
      {children}
    </span>
  );
}

/* ---------------- Servicii (secțiune deschisă) ---------------- */
const SERVICES = [
  { ic: "ic-anv-otr", t: "Anvelope OTR și agricole", d: "Pentru încărcătoare, buldoexcavatoare, dumpere, tractoare și utilaje agricole, noi și second hand.", href: "/anvelope-otr-agricole" },
  { ic: "ic-anv-camion", t: "Reșapare anvelope camion", d: "Toate dimensiunile. Carcasă verificată, bandă de rulare nouă, cost mult sub o anvelopă nouă.", href: "/resapare-anvelope-camion" },
  { ic: "ic-resapare", t: "Reșapare anvelope OTR", d: "Readucem în exploatare anvelopele mari de utilaj, cu economie serioasă pe flotă.", href: "/resapare-anvelope-camion" },
  { ic: "ic-utilaj", t: "Service anvelope OTR", d: "Demontare, montare și intervenții direct în carieră, pe șantier sau la fermă.", href: "/service-anvelope-otr" },
  { ic: "ic-garantie", t: "Reparații anvelope", d: "Tăieturi, înțepături și flancuri afectate, reparate profesional și verificate.", href: "/reparatii-anvelope" },
  { ic: "ic-camion", t: "Livrare și montaj", d: "Transport propriu și montaj la fața locului, cu echipament pentru dimensiuni mari.", href: "/service-anvelope-otr" },
] as const;

export function Services() {
  return (
    <section id="servicii" className="sec bg-paper text-text">
      <div className="wrap">
        <header className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <Reveal as="h2" className="h2-display max-w-[17ch]">
            Tot ce ține de anvelopele grele, <span className="soft">într-un singur loc.</span>
          </Reveal>
          <Reveal as="p" className="lead text-gray lg:justify-self-end">
            De la vânzare și reșapare până la montaj pe teren, lucrăm cu flote de camioane, cariere, șantiere și ferme.
          </Reveal>
        </header>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {SERVICES.map((s, i) => (
            <Reveal key={s.t} delay={(i % 3) * 0.07}>
              <Link
                href={s.href}
                className="group flex h-full gap-5 rounded-xl bg-white p-5 shadow-[0_18px_40px_-30px_rgba(0,0,0,.35)] transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,.4)] sm:flex-col sm:gap-0 sm:p-7"
              >
                <Image
                  src={`/img/brand/${s.ic}.webp`}
                  alt=""
                  width={240}
                  height={270}
                  className="h-[72px] w-[64px] shrink-0 object-contain transition-transform duration-500 ease-out-expo group-hover:scale-105 sm:h-[96px] sm:w-[86px]"
                />
                <div className="sm:mt-6">
                  <h3 className="heading text-[19px] sm:text-[21px]">{s.t}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-gray sm:text-[15px]">{s.d}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Gama de anvelope (închisă, cu textură) ---------------- */
const RANGE = [
  { img: "anvelopa-otr", t: "Anvelope OTR", d: "Pentru încărcătoare frontale, dumpere și buldoexcavatoare. Profile adânci pentru carieră și șantier.", tags: ["Noi", "Second hand"], svc: "Anvelope OTR / agricole" },
  { img: "anvelopa-camion", t: "Anvelope camion", d: "Pentru transport greu, de tracțiune și direcție, în toate dimensiunile uzuale.", tags: ["Toate dimensiunile"], svc: "Anvelope camion" },
  { img: "anvelopa-resapata", t: "Anvelope reșapate", d: "Carcasă verificată și bandă de rulare nouă. Aceeași aderență, la un cost semnificativ mai mic.", tags: ["Economie", "Durabilitate"], svc: "Reșapare camion" },
];

export function Range() {
  return (
    <section id="gama" className="sec relative isolate overflow-hidden bg-ink">
      <Image src="/img/brand/textura.webp" alt="" fill sizes="100vw" aria-hidden="true" className="-z-10 object-cover opacity-[.22]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-ink via-ink/70 to-ink" />
      <div className="wrap">
        <header className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <Reveal as="h2" className="h2-display max-w-[16ch]">
            Gama noastră de anvelope. <span className="soft">Pentru drum, carieră și câmp.</span>
          </Reveal>
          <Reveal as="p" className="lead text-mute lg:justify-self-end">
            Lucrăm cu anvelope noi, second hand verificate și reșapate. Îți recomandăm varianta potrivită pentru utilaj și buget.
          </Reveal>
        </header>

        <div className="no-scrollbar -mx-[clamp(20px,4vw,48px)] grid auto-cols-[82%] grid-flow-col gap-4 overflow-x-auto px-[clamp(20px,4vw,48px)] [scroll-snap-type:x_mandatory] sm:auto-cols-[60%] md:mx-0 md:grid-flow-row md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
          {RANGE.map((r, i) => (
            <Reveal key={r.t} delay={i * 0.08} className="snap-center">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-b from-ink-3 to-ink-2 p-6 lg:p-8">
                <div className="relative mx-auto aspect-[3/4] w-[72%] max-w-[260px]">
                  <div aria-hidden="true" className="absolute inset-x-[8%] bottom-[2%] h-[14%] rounded-[50%] bg-black/70 blur-xl transition-transform duration-700 ease-out-expo group-hover:scale-90" />
                  <div aria-hidden="true" className="absolute inset-[10%] rounded-full bg-accent/10 blur-3xl transition-opacity duration-700 group-hover:opacity-100 opacity-60" />
                  <Image
                    src={`/img/brand/${r.img}.webp`}
                    alt={r.t}
                    fill
                    sizes="(min-width:768px) 22vw, 60vw"
                    className="object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,.5)] transition-transform duration-700 ease-out-expo group-hover:-translate-y-2 group-hover:-rotate-2"
                  />
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  {r.tags.map((t) => (
                    <span key={t} className="rounded-full bg-white/[.06] px-3 py-1 text-[12.5px] font-medium text-white/75">{t}</span>
                  ))}
                </div>
                <h3 className="heading mt-4 text-[24px] text-white">{r.t}</h3>
                <p className="mt-2 flex-1 text-[15px] text-mute">{r.d}</p>
                <a href="#oferta" data-svc={r.svc} className="btn btn-primary mt-6 h-12 w-full">Cere preț</a>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Reșapare (deschisă, cu infografic) ---------------- */
const STEPS = [
  ["Inspecție carcasă", "Verificăm structura și flancurile. Reșapăm doar ce merită."],
  ["Șlefuire", "Îndepărtăm banda veche și pregătim suprafața."],
  ["Aplicare bandă de rulare", "Montăm banda nouă, potrivită utilizării."],
  ["Vulcanizare", "Banda se vulcanizează pe carcasă, la temperatură controlată."],
  ["Control final", "Fiecare anvelopă e verificată înainte de livrare."],
];

export function Retread() {
  return (
    <section id="resapare" className="sec relative isolate overflow-hidden bg-ink">
      <Image src="/img/brand/textura.webp" alt="" fill sizes="100vw" aria-hidden="true" className="-z-10 object-cover opacity-[.16]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-ink via-ink/60 to-ink" />
      <div className="wrap">
        <header className="mb-10 grid gap-6 lg:mb-14 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <Reveal as="h2" className="h2-display max-w-[16ch]">
            O carcasă bună <span className="soft">merită o a doua viață.</span>
          </Reveal>
          <Reveal as="p" className="lead text-mute lg:justify-self-end">
            Reșaparea refolosește carcasa sănătoasă și îi aplică o bandă de rulare nouă: o anvelopă pregătită pentru drum, la o fracțiune din prețul uneia noi.
          </Reveal>
        </header>

        <Reveal as="figure" className="relative m-0 [mask-composite:intersect] [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent),linear-gradient(180deg,transparent,#000_5%,#000_93%,transparent)] [-webkit-mask-composite:source-in]">
          <Image
            src="/img/brand/proces-resapare.webp"
            alt="Procesul de reșapare Marcelo Tyres: inspecție carcasă, șlefuire, aplicare bandă de rulare, vulcanizare, control final"
            width={1600}
            height={900}
            sizes="(min-width:1240px) 1200px, 100vw"
            className="h-auto w-full"
          />
        </Reveal>

        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:mt-8 lg:grid-cols-5 lg:gap-4">
          {STEPS.map(([h, p], i) => (
            <Reveal
              as="li"
              key={h}
              delay={i * 0.06}
              className={`flex items-start gap-4 rounded-xl bg-gradient-to-b from-white/[.06] to-white/[.02] p-5 ring-1 ring-white/[.07] sm:block sm:p-6 ${i === 4 ? "sm:col-span-2 lg:col-span-1" : ""}`}
            >
              <Image
                src={`/img/brand/step-0${i + 1}.webp`}
                alt=""
                width={360}
                height={180}
                className="mt-0.5 h-auto w-[56px] shrink-0 drop-shadow-[0_8px_12px_rgba(0,0,0,.7)] sm:w-[64px]"
              />
              <div>
                <h3 className="text-[18px] leading-snug font-semibold text-white sm:mt-4 sm:text-[18.5px]">
                  <span className="sr-only">Pasul {i + 1}: </span>{h}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-white/65 sm:mt-2 sm:text-[15.5px]">{p}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href="#oferta" data-svc="Reșapare camion" className="btn btn-primary">Solicită preț pentru reșapare</a>
          <span className="text-[15px] text-mute">Reșapăm anvelope de camion în <strong className="font-semibold text-white">toate dimensiunile</strong>.</span>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Stoc OTR (deschisă) ---------------- */
const TICKS = [
  "Anvelope pentru încărcătoare frontale și dumpere",
  "Anvelope agricole pentru tractoare și utilaje",
  "Dimensiuni mari, greu de găsit",
  "Verificate înainte de vânzare",
];

export function Stock() {
  return (
    <section id="stoc" className="sec bg-paper text-text">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <Reveal as="h2" className="h2-display">
            Anvelope OTR second hand, <span className="soft">verificate și gata de montaj.</span>
          </Reveal>
          <Reveal as="p" className="lead mt-5 text-gray">
            Avem permanent pe stoc anvelope OTR și agricole second hand. Stocul se schimbă des, așa că spune-ne dimensiunea și îți confirmăm disponibilitatea.
          </Reveal>
          <ul className="mt-8 grid gap-3">
            {TICKS.map((t, i) => (
              <Reveal as="li" key={t} delay={i * 0.05} className="flex items-start gap-3 text-[15.5px]">
                <svg viewBox="0 0 20 20" className="mt-1 size-[18px] shrink-0 fill-none stroke-brand-red [stroke-width:2.4]" aria-hidden="true"><path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {t}
              </Reveal>
            ))}
          </ul>
          <Reveal className="mt-9">
            <a href="#oferta" data-svc="Anvelope OTR second hand" className="btn btn-dark">Întreabă de o dimensiune</a>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Reveal className="relative aspect-[3/4] overflow-hidden rounded-xl">
            <Image src="/img/otr-second-hand.webp" alt="Anvelope OTR second hand pe stoc" fill sizes="(min-width:1024px) 27vw, 50vw" className="object-cover" />
          </Reveal>
          <Reveal delay={0.1} className="relative mt-10 aspect-[3/4] overflow-hidden rounded-xl">
            <Image src="/img/otr-stoc.webp" alt="Anvelope OTR și agricole în curtea atelierului" fill sizes="(min-width:1024px) 27vw, 50vw" className="object-cover" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------- De ce noi (închisă) ---------------- */
const WHY = [
  {
    t: "Specializați pe anvelope grele",
    d: "OTR, agricole și camion. Cunoaștem utilajele și condițiile în care lucrează.",
    ic: "why-specializati",
  },
  {
    t: "Intervenim la locul de muncă",
    d: "Livrare și montaj în carieră, pe șantier, la fermă sau în parcul auto.",
    ic: "why-teren",
  },
  {
    t: "Soluția cea mai economică",
    d: "Reparăm ce se poate repara, reșapăm ce merită și recomandăm anvelope noi doar când e cazul.",
    ic: "why-economic",
  },
  {
    t: "Comunicare directă",
    d: "Discuți direct cu oamenii care fac lucrarea, la telefon sau pe WhatsApp.",
    ic: "why-comunicare",
  },
];

export function Why() {
  return (
    <section className="sec relative isolate overflow-hidden bg-ink-2">
      <Image src="/img/brand/textura.webp" alt="" fill sizes="100vw" aria-hidden="true" className="-z-10 object-cover opacity-[.14]" />
      <div className="wrap">
        <header className="mb-12 max-w-[640px] lg:mb-16">
          <Reveal as="h2" className="h2-display">
            Un utilaj oprit costă. <span className="soft">Lucrăm ca să nu stea.</span>
          </Reveal>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w, i) => (
            <Reveal key={w.t} delay={i * 0.06} className="rounded-xl bg-white/[.03] p-6 lg:p-7">
              <Image src={`/img/brand/${w.ic}.webp`} alt="" width={320} height={320} className="size-[76px] object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,.55)] lg:size-[88px]" />
              <h3 className="mt-5 text-[18px] leading-snug font-semibold text-white">{w.t}</h3>
              <p className="mt-2 text-[15px] text-mute">{w.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Locații (deschisă, cu hărți reale) ---------------- */
export function Locations() {
  return (
    <section id="locatii" className="sec bg-paper text-text">
      <div className="wrap">
        <header className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <Reveal as="h2" className="h2-display">Două puncte de lucru. <span className="soft">Livrare în toată țara.</span></Reveal>
          </div>
        </header>
        <div className="grid gap-5 md:grid-cols-2">
          {LOCATIONS.map((l, i) => (
            <Reveal key={l.city} delay={i * 0.08}>
              <article className="overflow-hidden rounded-xl bg-white shadow-[0_24px_50px_-30px_rgba(0,0,0,.35)]">
                <div className="relative aspect-[16/10] bg-paper-2">
                  <iframe
                    title={`Hartă ${l.city}`}
                    src={`https://www.google.com/maps?q=${encodeURIComponent(`${l.street}, ${l.city}, ${l.county}, România`)}&z=15&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 h-full w-full border-0 grayscale-[.6]"
                  />
                </div>
                <div className="flex flex-wrap items-end justify-between gap-4 p-6 lg:p-8">
                  <div>
                    <Tag light>{l.tag}</Tag>
                    <h3 className="heading mt-3 text-[26px]">{l.city}</h3>
                    <p className="mt-1 text-[15.5px] text-gray">{l.street}, {l.county}</p>
                  </div>
                  <a href={l.maps} target="_blank" rel="noopener" className="btn h-11 bg-paper-2 px-5 text-[14.5px] hover:bg-line-dark">
                    Indicații rutiere
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
