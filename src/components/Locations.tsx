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
            Ne găsești la Techirghiol, în județul Constanța, și la Abrud, în județul Alba. Iar dacă utilajul nu poate veni la noi, venim noi la el.
          </Reveal>
          <Reveal className="mt-8 hidden max-w-[400px] lg:block">
            <RoMap />
          </Reveal>
        </div>

        <div className="grid gap-5">
          {LOCATIONS.map((l, i) => {
            const addr = `${l.street}, ${l.city}, ${l.county}`;
            return (
              <Reveal key={l.city} delay={i * 0.08}>
                <article className="relative isolate grid gap-3 overflow-hidden rounded-2xl p-3 shadow-[0_24px_50px_-30px_rgba(0,0,0,.45)] sm:grid-cols-[44%_1fr] sm:gap-4 sm:p-5">
                  {/* fundalul cardului: peisajul orașului */}
                  <Image src={PHOTO[l.city] ?? "/img/brand/hero.webp"} alt={`Peisaj din ${l.city}, ${l.county}`} fill sizes="(min-width:1024px) 55vw, 100vw" className="-z-20 object-cover object-[70%_50%]" />
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/[.06]" />

                  {/* harta locației */}
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-paper-2 shadow-[0_14px_30px_-14px_rgba(0,0,0,.55)] ring-2 ring-white/90 sm:aspect-auto sm:min-h-[210px]">
                    <iframe
                      title={`Hartă ${l.city}: ${addr}`}
                      src={`https://www.google.com/maps?q=${encodeURIComponent(`${l.street}, ${l.city}, ${l.county}, România`)}&z=15&output=embed`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  </div>

                  <div className="flex flex-col rounded-xl bg-white/55 p-5 shadow-[0_14px_30px_-18px_rgba(0,0,0,.45)] ring-1 ring-white/50 backdrop-blur-[3px] sm:p-6">
                    <span className="label text-[11px] text-brand-red">{l.tag}</span>
                    <h3 className="heading mt-2 text-[28px] leading-none">{l.city}</h3>
                    <address className="mt-2 text-[15.5px] not-italic text-gray">{l.street}, {l.county}</address>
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
