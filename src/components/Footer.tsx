import Image from "next/image";
import Link from "next/link";
import { LOCATIONS, NAV, PHONE, PHONE_DISPLAY, PHONE_SHORT, waLink } from "@/lib/site";
import { PhoneIcon, WaIcon } from "./Icons";

const SERVICES = [
  ["Anvelope OTR și agricole", "/anvelope-otr-agricole"],
  ["Anvelope OTR second hand", "/anvelope-otr-second-hand"],
  ["Reșapare anvelope camion", "/resapare-anvelope-camion"],
  ["Reparații anvelope", "/reparatii-anvelope"],
  ["Service OTR pe teren", "/service-anvelope-otr"],
  ["Despre noi", "/despre-noi"],
] as const;

const PinIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0 fill-none stroke-accent [stroke-width:2]" aria-hidden="true">
    <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" strokeLinejoin="round" />
    <circle cx="12" cy="9.5" r="2.3" />
  </svg>
);

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-[#0a0b0d] pb-[calc(24px+env(safe-area-inset-bottom))]">
      <picture>
        <source media="(max-width: 767px)" srcSet="/img/brand/footer-bg-sm.webp" />
        <img aria-hidden="true" src="/img/brand/footer-bg.webp" alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-90" />
      </picture>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,11,13,.55)_0%,rgba(10,11,13,.72)_40%,rgba(10,11,13,.92)_100%)]" />

      {/* bandă de avertizare (galben / negru) */}
      <div aria-hidden="true" className="h-2 bg-[repeating-linear-gradient(-45deg,var(--color-accent)_0_14px,#111_14px_28px)] opacity-90" />

      {/* CTA */}
      <div className="wrap grid gap-8 py-[clamp(48px,6vw,80px)] lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <p className="label text-accent">Răspundem rapid</p>
          <h2 className="heading mt-4 max-w-[18ch] text-[clamp(32px,4.4vw,60px)] text-white">
            Utilaj oprit? <span className="text-white/45">Te punem din nou pe roți.</span>
          </h2>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
          <a href={`tel:${PHONE}`} className="btn btn-primary whitespace-nowrap px-6">
            <PhoneIcon className="size-4" /> {PHONE_SHORT}
          </a>
          <a href={waLink("Bună ziua! Aș dori o ofertă pentru anvelope.")} target="_blank" rel="noopener" className="btn whitespace-nowrap bg-wa px-6 text-white hover:brightness-110">
            <WaIcon className="size-4" /> Scrie-ne pe WhatsApp
          </a>
        </div>
      </div>

      <div className="wrap">
        <div aria-hidden="true" className="h-px bg-gradient-to-r from-brand-red/70 via-white/15 to-transparent" />
      </div>

      {/* coloane */}
      <div className="wrap grid gap-10 py-[clamp(40px,5vw,64px)] sm:grid-cols-2 lg:grid-cols-[1.25fr_.8fr_1fr_1.25fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Image src="/img/logo.webp" alt="Marcelo Tyres SRL" width={720} height={262} className="h-auto w-[190px]" />
          <p className="mt-5 max-w-[36ch] text-[15px] leading-relaxed text-mute">
            Anvelope OTR și agricole, reșapare camion în toate dimensiunile, service, reparații, livrare și montaj în toată țara.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <span className="grid size-11 place-content-center overflow-hidden rounded-full bg-[#0b0c0d] ring-2 ring-white/10">
              <Image src="/img/brand/mt-dark.webp" alt="" width={192} height={192} className="size-full object-cover" />
            </span>
            <span className="text-[13.5px] leading-tight text-white/70">
              Marcelo Tyres SRL
              <span className="mt-0.5 block text-[12.5px] text-mute">Techirghiol · Abrud</span>
            </span>
          </div>
        </div>

        <nav aria-label="Navigare subsol">
          <h3 className="label text-[11px] text-white">Navigare</h3>
          <ul className="mt-5 grid gap-2.5 text-[15px] text-mute">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link className="transition-colors hover:text-white" href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="label text-[11px] text-white">Servicii</h3>
          <ul className="mt-5 grid gap-2.5 text-[15px] text-mute">
            {SERVICES.map(([t, h]) => (
              <li key={t}>
                <Link className="transition-colors hover:text-white" href={h}>{t}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="label text-[11px] text-white">Contact</h3>
          <a href={`tel:${PHONE}`} className="heading mt-5 block text-[24px] text-white transition-colors hover:text-accent">{PHONE_DISPLAY}</a>
          <ul className="mt-5 grid gap-3">
            {LOCATIONS.map((l) => (
              <li key={l.city}>
                <a
                  href={l.maps}
                  target="_blank"
                  rel="noopener"
                  className="group flex gap-3 rounded-xl bg-white/[.04] p-3.5 ring-1 ring-white/[.06] transition-colors hover:bg-white/[.07]"
                >
                  <PinIcon />
                  <span className="text-[14px] leading-snug">
                    <span className="font-semibold text-white">{l.city}</span>
                    <span className="ml-2 text-[11.5px] font-semibold tracking-wide text-accent uppercase">{l.tag}</span>
                    <span className="mt-0.5 block text-mute">{l.street}, {l.county}</span>
                    <span className="mt-1 block text-[12.5px] text-white/50 transition-colors group-hover:text-white">Deschide în Maps →</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* wordmark mare, decupat jos */}
      <div aria-hidden="true" className="pointer-events-none overflow-hidden">
        <p className="heading -mb-[0.22em] text-center text-[clamp(56px,13.5vw,210px)] leading-none whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.09)]">
          MARCELO TYRES
        </p>
      </div>

      <div className="wrap flex flex-col justify-between gap-4 border-t border-white/[.07] pt-6 text-[13px] text-white/40 lg:flex-row lg:items-center">
        <span>© 2026 MARCELO TYRES SRL. Toate drepturile rezervate.</span>
        {/* semnătura agenției */}
        <span className="group/aievea relative inline-flex w-fit items-center gap-3 rounded-full bg-[linear-gradient(110deg,#ff4fb8,#7a5cff_45%,#1fe08a)] p-px shadow-[0_0_0_rgba(0,0,0,0)] transition-shadow duration-500 hover:shadow-[0_0_28px_-4px_rgba(255,79,184,.55),0_0_34px_-6px_rgba(31,224,138,.5)]">
          <span className="inline-flex items-center gap-2.5 rounded-full bg-[#0d0e11] py-2 pr-4 pl-3 text-[13.5px] text-white/70">
            Made with
            <svg viewBox="0 0 24 24" className="size-4 fill-brand-red drop-shadow-[0_0_6px_rgba(215,31,38,.8)] transition-transform duration-500 group-hover/aievea:scale-125" role="img" aria-label="love"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z" /></svg>
            by
            <Image src="/img/aievea.webp" alt="" width={240} height={179} className="h-[24px] w-auto transition-transform duration-500 group-hover/aievea:-rotate-6" />
            <span className="bg-[linear-gradient(110deg,#ff6cc6,#b9a6ff_50%,#3ff0a0)] bg-clip-text text-[15px] font-bold tracking-wide text-transparent">Aievea</span>
          </span>
        </span>
        <span className="flex items-center gap-5">
          <a className="hover:text-white" href="https://anpc.ro" target="_blank" rel="noopener">ANPC</a>
          <a className="hover:text-white" href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener">SOL</a>
          <a className="flex items-center gap-1.5 text-white/60 hover:text-white" href="#sus">
            Sus
            <svg viewBox="0 0 24 24" className="size-3.5 fill-none stroke-current [stroke-width:2.4]" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </span>
      </div>
    </footer>
  );
}
