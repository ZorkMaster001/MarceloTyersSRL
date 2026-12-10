import Image from "next/image";
import Reveal from "./Reveal";
import { PhoneIcon, WaIcon } from "./Icons";
import { LOCATIONS, PHONE, waLink } from "@/lib/site";

/* Două puncte de lucru: fiecare card închis (ramă aurie, „tab” cu pin, hartă încadrată)
   stă peste peisajul orașului lui: lacul / portul pentru Techirghiol, munții pentru Abrud. */

const BG: Record<string, { src: string; pos: string }> = {
  Techirghiol: { src: "/img/brand/locatie-techirghiol.webp", pos: "object-[60%_50%]" },
  Abrud: { src: "/img/brand/locatie-abrud.webp", pos: "object-[70%_40%]" },
};

const Store = () => (
  <svg viewBox="0 0 24 24" className="size-full fill-none stroke-current [stroke-width:1.7] [stroke-linecap:round] [stroke-linejoin:round]" aria-hidden="true">
    <path d="M3 9.5 4.5 4h15L21 9.5M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M4.5 12.5V20h15v-7.5M9.5 20v-5h5v5" />
  </svg>
);
const Garage = () => (
  <svg viewBox="0 0 24 24" className="size-full fill-none stroke-current [stroke-width:1.7] [stroke-linecap:round] [stroke-linejoin:round]" aria-hidden="true">
    <path d="M2.5 9 12 3.5 21.5 9v11.5h-19zM6 20.5V12h12v8.5M6 14.5h12M6 17.5h12" />
  </svg>
);
const Pin = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M12 22s-7.5-6.5-7.5-12.3a7.5 7.5 0 0 1 15 0C19.5 15.5 12 22 12 22z" className="fill-current" />
    <circle cx="12" cy="9.7" r="2.7" className="fill-ink" />
  </svg>
);
const Waze = () => (
  <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current [stroke-width:1.9] [stroke-linecap:round] [stroke-linejoin:round]" aria-hidden="true">
    <path d="M20.5 11c0-4.4-3.8-7.5-8.4-7.5S3.5 6.6 3.5 11c0 1.6.3 2.9-1 4 1.6 1.2 3 1.5 4.3 1.5A8.9 8.9 0 0 0 12 18.5c4.7 0 8.5-3.1 8.5-7.5z" />
    <circle cx="8" cy="20" r="1.3" /><circle cx="15.5" cy="20" r="1.3" /><path d="M9 10.5h.01M15 10.5h.01M9.5 13.5c1.4 1.2 3.6 1.2 5 0" />
  </svg>
);

export default function Locations() {
  return (
    <section id="locatii" className="sec relative bg-paper text-text">
      <div className="wrap">
        <header className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <Reveal as="h2" className="h2-display">Două puncte de lucru. <span className="soft">Livrare în toată țara.</span></Reveal>
          <Reveal as="p" className="lead text-gray lg:justify-self-end">
            Ne găsești pe litoral, la Techirghiol, și în Munții Apuseni, la Abrud. Iar dacă utilajul nu poate veni la noi, venim noi la el.
          </Reveal>
        </header>

        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          {LOCATIONS.map((l, i) => {
            const addr = `${l.street}, ${l.city}, ${l.county}`;
            const bg = BG[l.city];
            return (
              <Reveal key={l.city} delay={i * 0.1}>
                <article className="relative isolate overflow-hidden rounded-[28px] p-3 pt-10 shadow-[0_40px_80px_-40px_rgba(0,0,0,.55)] sm:p-6 sm:pt-14">
                  {/* peisajul orașului */}
                  {bg && <Image src={bg.src} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className={`-z-20 object-cover ${bg.pos}`} />}
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,17,19,.05)_0%,rgba(15,17,19,.25)_100%)]" />

                  {/* cardul */}
                  <div className="relative rounded-[22px] bg-[linear-gradient(160deg,rgba(244,180,0,.55),rgba(244,180,0,.08)_35%,rgba(255,255,255,.06)_60%,rgba(244,180,0,.45))] p-px shadow-[0_30px_60px_-24px_rgba(0,0,0,.85),0_0_40px_-12px_rgba(244,180,0,.35)]">
                    <div className="relative overflow-hidden rounded-[21px] bg-[linear-gradient(180deg,#1b1e22_0%,#111316_100%)] px-4 pt-10 pb-4 sm:px-6 sm:pt-11 sm:pb-6">
                      {/* strălucire caldă jos, ca urma unei anvelope luminate */}
                      <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-1/2 h-32 w-[90%] -translate-x-1/2 rounded-[50%] bg-accent/25 blur-3xl" />
                      {/* decor: dungi teșite stânga / linie dreapta */}
                      <span aria-hidden="true" className="absolute top-4 left-6 flex gap-1">
                        {[0, 1, 2].map((k) => <span key={k} className="h-2 w-3 -skew-x-[30deg] bg-accent/80" />)}
                      </span>
                      <span aria-hidden="true" className="absolute top-5 right-6 h-px w-16 bg-gradient-to-l from-transparent to-white/20" />
                      <span className="label absolute top-[13px] right-6 hidden text-[10px] text-white/40 sm:block">{l.tag}</span>

                      {/* harta, încadrată */}
                      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-ink-3 ring-2 ring-accent/70 shadow-[0_0_0_4px_rgba(244,180,0,.08),0_0_30px_-6px_rgba(244,180,0,.45)]">
                        <iframe
                          title={`Hartă ${l.city}: ${addr}`}
                          src={`https://www.google.com/maps?q=${encodeURIComponent(`${l.street}, ${l.city}, ${l.county}, România`)}&z=15&output=embed`}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          className="absolute inset-0 h-full w-full border-0"
                        />
                      </div>

                      {/* rând: iconiță | oraș + adresă | direcții */}
                      <div className="relative mt-5 flex items-center gap-4 sm:mt-6 sm:gap-5">
                        <span className="size-10 shrink-0 text-accent sm:size-12">{i === 0 ? <Store /> : <Garage />}</span>
                        <span aria-hidden="true" className="h-12 w-px bg-gradient-to-b from-transparent via-accent/60 to-transparent" />
                        <div className="min-w-0 flex-1">
                          <h3 className="heading text-[24px] leading-none text-white sm:text-[28px]">{l.city}</h3>
                          <address className="mt-1.5 text-[14.5px] not-italic text-white/65 sm:text-[15px]">{l.street}, {l.county}</address>
                        </div>
                        <span aria-hidden="true" className="hidden h-12 w-px bg-gradient-to-b from-transparent via-accent/60 to-transparent sm:block" />
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addr + ", România")}`}
                          target="_blank"
                          rel="noopener"
                          aria-label={`Indicații rutiere spre ${l.city}`}
                          className="group grid size-12 shrink-0 place-content-center"
                        >
                          <span className="grid size-9 rotate-45 place-content-center rounded-md ring-2 ring-accent transition-colors duration-300 group-hover:bg-accent">
                            <svg viewBox="0 0 24 24" className="size-4 -rotate-45 fill-none stroke-accent [stroke-width:2.4] transition-colors group-hover:stroke-text" aria-hidden="true"><path d="M5 18v-4a4 4 0 0 1 4-4h10M15 6l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                          </span>
                        </a>
                      </div>

                      {/* bara de acțiuni */}
                      <div className="relative mt-5 grid grid-cols-3 divide-x divide-white/10 rounded-full bg-white/[.04] ring-1 ring-white/10 sm:mt-6">
                        <a href={`tel:${PHONE}`} className="flex h-12 items-center justify-center gap-2 rounded-l-full text-[13.5px] font-semibold text-white/85 transition-colors hover:bg-white/[.06] hover:text-accent">
                          <PhoneIcon className="size-4 text-accent" /> Sună
                        </a>
                        <a href={waLink(`Bună ziua! Am o întrebare pentru punctul din ${l.city}.`)} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 text-[13.5px] font-semibold text-white/85 transition-colors hover:bg-white/[.06] hover:text-accent">
                          <WaIcon className="size-4 text-accent" /> WhatsApp
                        </a>
                        <a href={`https://waze.com/ul?q=${encodeURIComponent(addr)}&navigate=yes`} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-r-full text-[13.5px] font-semibold text-white/85 transition-colors hover:bg-white/[.06] hover:text-accent">
                          <span className="text-accent"><Waze /></span> Waze
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* „tab”-ul cu pin, peste marginea de sus a cardului */}
                  <div aria-hidden="true" className="absolute top-[18px] left-1/2 z-10 -translate-x-1/2 sm:top-[30px]">
                    <div className="grid h-12 w-24 place-content-center bg-[#16191c] [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)] shadow-[inset_0_1px_0_rgba(244,180,0,.6)]">
                      <Pin className="size-6 text-accent drop-shadow-[0_0_10px_rgba(244,180,0,.8)]" />
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
