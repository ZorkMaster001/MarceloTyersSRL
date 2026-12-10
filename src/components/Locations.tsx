import Image from "next/image";
import Reveal from "./Reveal";
import { PhoneIcon, WaIcon } from "./Icons";
import { LOCATIONS, PHONE, waLink } from "@/lib/site";

/* Două puncte de lucru, ca două „cărți poștale”: peisajul orașului mare, sus
   (lacul și portul pentru Techirghiol, munții pentru Abrud), iar dedesubt o placă
   închisă, în stilul cardurilor din site, cu adresa, acțiunile și harta. */

const PLACE: Record<string, { src: string; pos: string; region: string }> = {
  Techirghiol: { src: "/img/brand/locatie-techirghiol.webp", pos: "object-[70%_55%]", region: "Litoral · Dobrogea" },
  Abrud: { src: "/img/brand/locatie-abrud.webp", pos: "object-[75%_45%]", region: "Munții Apuseni" },
};

const Arrow = () => (
  <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current [stroke-width:2.2] transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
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
            const pl = PLACE[l.city];
            return (
              <Reveal key={l.city} delay={i * 0.1}>
                <article className="group/loc flex h-full flex-col overflow-hidden rounded-2xl bg-ink text-white shadow-[0_40px_80px_-44px_rgba(0,0,0,.6)]">
                  {/* peisajul */}
                  <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]">
                    {pl && (
                      <Image
                        src={pl.src}
                        alt={`Peisaj ${l.city}`}
                        fill
                        sizes="(min-width:1024px) 50vw, 100vw"
                        className={`object-cover ${pl.pos} transition-transform duration-[1.6s] ease-out-expo group-hover/loc:scale-[1.04]`}
                      />
                    )}
                    {/* doar jos se închide, ca titlul să se citească; restul pozei rămâne curat */}
                    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-ink via-ink/55 to-transparent" />
                    <span className="label absolute top-5 left-5 rounded-md bg-ink/80 px-3 py-1.5 text-[11px] text-accent backdrop-blur-sm">{l.tag}</span>
                    <div className="absolute inset-x-6 bottom-5 sm:inset-x-8 sm:bottom-7">
                      <p className="label text-[11px] text-white/70">{pl?.region}</p>
                      <h3 className="heading mt-1 text-[clamp(34px,4vw,52px)] leading-none drop-shadow-[0_4px_18px_rgba(0,0,0,.5)]">{l.city}</h3>
                    </div>
                  </div>

                  {/* placa cu informații */}
                  <div className="grid flex-1 gap-6 p-6 sm:grid-cols-[1fr_200px] sm:p-8">
                    <div className="flex flex-col">
                      <address className="text-[16.5px] leading-snug not-italic text-white/85">
                        {l.street}
                        <span className="block text-white/55">{l.city}, {l.county}</span>
                      </address>
                      <div className="mt-auto flex flex-wrap gap-2 pt-6">
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addr + ", România")}`}
                          target="_blank"
                          rel="noopener"
                          className="group btn btn-primary h-11 px-5 text-[14.5px]"
                        >
                          Indicații rutiere <Arrow />
                        </a>
                        <a href={`tel:${PHONE}`} aria-label={`Sună la ${l.city}`} className="btn h-11 bg-white/[.07] px-4 text-white ring-1 ring-white/10 hover:bg-white/[.12]">
                          <PhoneIcon className="size-4" />
                        </a>
                        <a href={waLink(`Bună ziua! Am o întrebare pentru punctul din ${l.city}.`)} target="_blank" rel="noopener" aria-label={`WhatsApp pentru ${l.city}`} className="btn h-11 bg-white/[.07] px-4 text-white ring-1 ring-white/10 hover:bg-wa">
                          <WaIcon className="size-4" />
                        </a>
                      </div>
                    </div>
                    <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-ink-3 ring-1 ring-white/10 sm:aspect-auto sm:min-h-[140px]">
                      <iframe
                        title={`Hartă ${l.city}: ${addr}`}
                        src={`https://www.google.com/maps?q=${encodeURIComponent(`${l.street}, ${l.city}, ${l.county}, România`)}&z=14&output=embed`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="absolute inset-0 h-full w-full border-0 grayscale-[.35]"
                      />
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
