import Image from "next/image";
import Link from "next/link";
import { COMPANY, LOCATIONS, NAV, PHONE, PHONE_DISPLAY, PHONE_SHORT, waLink } from "@/lib/site";
import { PhoneIcon, WaIcon } from "./Icons";

const SERVICES = [
  ["Anvelope OTR și agricole", "/anvelope-otr-agricole"],
  ["Anvelope OTR second hand", "/anvelope-otr-second-hand"],
  ["Reșapare anvelope camion", "/resapare-anvelope-camion"],
  ["Reparații anvelope", "/reparatii-anvelope"],
  ["Service OTR pe teren", "/service-anvelope-otr"],
  ["Livrare în România", "/livrare-anvelope-romania"],
  ["Despre noi", "/despre-noi"],
  ["Confidențialitate", "/confidentialitate"],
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
        <img aria-hidden="true" src="/img/brand/footer-bg.webp" alt="Fundal cu anvelope Marcelo Tyres" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-90" />
      </picture>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,11,13,.55)_0%,rgba(10,11,13,.72)_40%,rgba(10,11,13,.92)_100%)]" />

      {/* bandă de avertizare (galben / negru) */}
      <div aria-hidden="true" className="h-2 bg-[repeating-linear-gradient(-45deg,var(--color-accent)_0_14px,#111_14px_28px)] opacity-90" />

      {/* CTA */}
      <div className="wrap grid gap-6 py-10 sm:gap-8 sm:py-[clamp(48px,6vw,80px)] lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <p className="label text-accent">Răspundem rapid</p>
          <h2 className="heading mt-3 max-w-[18ch] text-[clamp(28px,4.4vw,60px)] text-white sm:mt-4">
            Utilaj oprit? <span className="text-white/45">Te punem din nou pe roți.</span>
          </h2>
        </div>
        <div data-nosnippet className="grid grid-cols-2 gap-2 sm:flex sm:gap-3 lg:justify-end">
          <a href={`tel:${PHONE}`} className="btn btn-primary whitespace-nowrap px-4 sm:px-6">
            <PhoneIcon className="size-4" /> {PHONE_SHORT}
          </a>
          <a href={waLink("Bună ziua! Aș dori o ofertă pentru anvelope.")} target="_blank" rel="noopener" className="btn whitespace-nowrap bg-wa px-4 text-white hover:brightness-110 sm:px-6">
            <WaIcon className="size-4" /> WhatsApp
          </a>
        </div>
      </div>

      <div className="wrap">
        <div aria-hidden="true" className="h-px bg-gradient-to-r from-brand-red/70 via-white/15 to-transparent" />
      </div>

      {/* coloane */}
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-8 py-9 sm:gap-10 sm:py-[clamp(40px,5vw,64px)] lg:grid-cols-[1.25fr_.8fr_1fr_1.25fr]">
        <div className="col-span-2 lg:col-span-1">
          <Image src="/img/logo.webp" alt="Marcelo Tyres SRL" sizes="(min-width: 640px) 190px, 150px" width={720} height={262} className="h-auto w-[150px] sm:w-[190px]" />
          <p className="mt-5 hidden max-w-[36ch] text-[15px] leading-relaxed text-mute sm:block">
            Anvelope OTR și agricole, reșapare camion în toate dimensiunile, service, reparații, livrare și montaj în toată țara.
          </p>
          <div className="mt-6 hidden items-center gap-3 sm:flex">
            <span className="grid size-11 place-content-center overflow-hidden rounded-full bg-[#0b0c0d] ring-2 ring-white/10">
              <Image src="/img/brand/mt-dark.webp" alt="Monograma Marcelo Tyres" aria-hidden="true" sizes="44px" width={192} height={192} className="size-full object-cover" />
            </span>
            <span className="text-[13.5px] leading-tight text-white/70">
              Marcelo Tyres SRL
              <span className="mt-0.5 block text-[12.5px] text-mute">Constanța · Alba</span>
            </span>
          </div>
        </div>

        <nav aria-label="Navigare subsol">
          <h3 className="label text-[11px] text-white">Navigare</h3>
          <ul className="mt-4 grid gap-2 text-[14.5px] text-mute sm:mt-5 sm:gap-2.5 sm:text-[15px]">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link className="transition-colors hover:text-white" href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="label text-[11px] text-white">Servicii</h3>
          <ul className="mt-4 grid gap-2 text-[14.5px] text-mute sm:mt-5 sm:gap-2.5 sm:text-[15px]">
            {SERVICES.map(([t, h]) => (
              <li key={t}>
                <Link className="transition-colors hover:text-white" href={h}>{t}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <h3 className="label text-[11px] text-white">Contact</h3>
          <a href={`tel:${PHONE}`} className="heading mt-4 block text-[22px] sm:mt-5 sm:text-[24px] text-white transition-colors hover:text-accent">{PHONE_DISPLAY}</a>
          <ul className="mt-4 grid gap-2 sm:mt-5 sm:gap-3">
            {LOCATIONS.map((l) => (
              <li key={l.city}>
                <a
                  href={l.maps}
                  target="_blank"
                  rel="noopener"
                  className="group flex gap-3 rounded-xl bg-white/[.04] p-3 ring-1 sm:p-3.5 ring-white/[.06] transition-colors hover:bg-white/[.07]"
                >
                  <PinIcon />
                  <span className="text-[14px] leading-snug">
                    <span className="font-semibold text-white">{l.county.replace("jud. ", "")}</span>
                    <span className="ml-2 text-[11.5px] font-semibold tracking-wide text-accent uppercase">{l.tag}</span>
                    <span className="mt-0.5 block text-mute">{l.street}</span>
                    <span className="mt-1 hidden text-[12.5px] text-white/50 transition-colors group-hover:text-white sm:block">Deschide în Maps →</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* identificarea firmei: Legea 365/2002, art. 5 */}
      <p className="wrap pb-6 text-[13px] leading-relaxed text-mute">
        {COMPANY.legal} · CUI {COMPANY.cui} · Reg. Com. {COMPANY.reg} · Sediu social: {COMPANY.seat}
        <br />
        <Image src="/img/brand/cookie.webp" alt="" sizes="22px" width={599} height={640} className="mr-1.5 inline-block h-[22px] w-auto align-[-6px]" />
        Site-ul nu folosește cookie-uri. <Link href="/confidentialitate" className="underline underline-offset-4 hover:text-white">Cum folosim datele tale</Link>
      </p>

      {/* wordmark mare, decupat jos */}
      <div aria-hidden="true" className="pointer-events-none hidden overflow-hidden sm:block">
        <p className="heading -mb-[0.22em] text-center text-[clamp(56px,13.5vw,210px)] leading-none whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.09)]">
          MARCELO TYRES
        </p>
      </div>

      <div className="wrap flex flex-col gap-3 border-t border-white/[.07] pt-5 text-[13px] text-white/40 sm:pt-6 lg:flex-row lg:items-center lg:justify-between">
        <span>© 2026 MARCELO TYRES SRL. Toate drepturile rezervate.</span>
        {/* semnătura agenției, discretă, în tonul footer-ului */}
        <span className="group/aievea flex w-fit items-center gap-2.5 rounded-full bg-white/[.04] py-1.5 pr-4 pl-2 ring-1 ring-white/[.08]">
          <span className="grid size-7 place-content-center rounded-full bg-white/[.07]">
            <Image src="/img/aievea.webp" alt="" sizes="22px" width={240} height={179} className="h-[13px] w-auto" />
          </span>
          <span className="leading-tight">
            <span className="block text-[10.5px] tracking-[.14em] text-white/40 uppercase">Design și dezvoltare web</span>
            <span className="block font-semibold text-white/75 transition-colors group-hover/aievea:text-white">Agenția Aievea</span>
          </span>
        </span>
        <span className="flex items-center gap-5">
          <a className="hover:text-white" href="https://anpc.ro" target="_blank" rel="noopener">ANPC</a>
          <a className="hover:text-white" href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noopener">ANPC · SAL</a>
          <a className="flex items-center gap-1.5 text-white/60 hover:text-white" href="#sus">
            Sus
            <svg viewBox="0 0 24 24" className="size-3.5 fill-none stroke-current [stroke-width:2.4]" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </span>
      </div>
    </footer>
  );
}
