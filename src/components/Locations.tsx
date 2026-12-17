import Image from "next/image";
import Reveal from "./Reveal";
import RoMap from "./RoMap";
import { PhoneIcon } from "./Icons";
import { LOCATIONS, PHONE, PHONE_SHORT } from "@/lib/site";

/* Locații, simplu: harta României (cele două puncte legate) + câte un card pe oraș,
   cu peisajul orașului, adresa și două butoane. */

const PHOTO: Record<string, string> = {
  Techirghiol: "/img/brand/locatie-techirghiol.webp",
  Abrud: "/img/brand/locatie-abrud.webp",
};

const MAP: Record<string, string> = { Techirghiol: "constanta", Abrud: "alba" };

export default function Locations() {
  return (
    <section id="locatii" className="sec bg-paper text-text">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
        <div>
          {/* telefon: harta mică, lângă titlu */}
          <div className="flex items-center justify-between gap-4">
            <Reveal as="h2" className="h2-display">Două puncte de lucru. <span className="soft">Livrare în toată țara.</span></Reveal>
            <RoMap compact className="w-[138px] shrink-0 sm:w-[170px] lg:hidden" />
          </div>
          <Reveal as="p" className="lead mt-5 max-w-[46ch] text-gray">
            Ne găsești în județul Constanța și în județul Alba. Iar dacă utilajul nu poate veni la noi, venim noi la el.
          </Reveal>
          <Reveal className="mt-8 hidden max-w-[400px] lg:block">
            <RoMap />
          </Reveal>
        </div>

        <div className="grid gap-5">
          {LOCATIONS.map((l, i) => {
            const addr = `${l.street}, ${l.city}, ${l.county}`;
            const judet = l.county.replace("jud. ", "");
            return (
              <Reveal key={l.city} delay={i * 0.08}>
                <article className="relative isolate grid gap-3 overflow-hidden rounded-2xl p-3 shadow-[0_24px_50px_-30px_rgba(0,0,0,.45)] sm:grid-cols-[44%_1fr] sm:gap-4 sm:p-5">
                  {/* fundalul cardului: peisajul orașului */}
                  <Image src={PHOTO[l.city] ?? "/img/brand/hero.webp"} alt={`Peisaj din ${l.county.replace("jud. ", "județul ")}`} fill sizes="(min-width:1024px) 55vw, 100vw" className="-z-20 object-cover object-[70%_50%]" />
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/[.06]" />

                  {/* harta locației: imagine proprie, în culorile site-ului (scripts/harti.mjs); click = Google Maps */}
                  <a
                    href={l.maps}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Deschide în Google Maps: ${l.street}, ${judet}`}
                    className="group/map relative block aspect-[16/11] overflow-hidden rounded-xl bg-ink shadow-[0_14px_30px_-14px_rgba(0,0,0,.7)] ring-2 ring-white/90 sm:aspect-auto sm:min-h-[230px]"
                  >
                    <Image src={`/img/harta-${MAP[l.city]}.webp`} alt={`Harta zonei: ${l.street}, județul ${judet}`} fill sizes="(min-width:1024px) 26vw, 92vw" className="object-cover transition-transform duration-[1200ms] ease-out-expo group-hover/map:scale-[1.07]" />
                    <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_30%,rgba(15,17,19,.55)_100%)]" />
                    {/* acul, cu unde care pulsează */}
                    <span aria-hidden="true" className="absolute top-1/2 left-1/2 size-0">
                      <span className="map-ping absolute -top-7 -left-7 size-14 rounded-full bg-accent/35" />
                      <span className="map-ping absolute -top-7 -left-7 size-14 rounded-full bg-accent/25 [animation-delay:1.1s]" />
                      <svg viewBox="0 0 24 24" className="absolute -top-[38px] -left-5 size-10 fill-accent stroke-ink [stroke-width:1.4] drop-shadow-[0_8px_10px_rgba(0,0,0,.7)] transition-transform duration-500 ease-out-expo group-hover/map:-translate-y-1.5"><path d="M12 22s-7.5-6.6-7.5-12.3A7.5 7.5 0 0 1 19.5 9.7C19.5 15.4 12 22 12 22z" strokeLinejoin="round" /><circle cx="12" cy="9.7" r="2.6" className="fill-ink" /></svg>
                    </span>
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1.5 text-[12px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-sm transition-colors group-hover/map:bg-accent group-hover/map:text-text">
                      Deschide în Maps
                      <svg viewBox="0 0 24 24" className="size-3.5 fill-none stroke-current [stroke-width:2.4]" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                    <span className="absolute right-2 bottom-1.5 text-[9.5px] text-white/45">© OpenStreetMap</span>
                  </a>

                  <div className="flex flex-col rounded-xl bg-white/55 p-5 shadow-[0_14px_30px_-18px_rgba(0,0,0,.45)] ring-1 ring-white/50 backdrop-blur-[3px] sm:p-6">
                    <span className="label text-[11px] text-brand-red">{l.tag}</span>
                    <h3 className="heading mt-2 text-[28px] leading-none">{l.county.replace("jud. ", "")}</h3>
                    <address className="mt-2 text-[15.5px] not-italic text-gray">{l.street}</address>
                    <div className="mt-auto flex flex-wrap gap-2 pt-5">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addr + ", România")}`}
                        target="_blank"
                        rel="noopener"
                        className="btn btn-dark h-11 px-5 text-[14.5px]"
                      >
                        Indicații rutiere
                      </a>
                      <a href={`tel:${PHONE}`} className="btn h-11 bg-white/80 px-4 text-[14.5px] hover:bg-white">
                        <PhoneIcon className="size-4" /> {PHONE_SHORT}
                      </a>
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
