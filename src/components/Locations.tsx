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
            <RoMap compact className="w-[118px] shrink-0 sm:w-[150px] lg:hidden" />
          </div>
          <Reveal as="p" className="lead mt-5 max-w-[46ch] text-gray">
            Ne găsești la Techirghiol și la Abrud. Iar dacă utilajul nu poate veni la noi, venim noi la el.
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
                <article className="grid overflow-hidden rounded-2xl bg-white shadow-[0_24px_50px_-30px_rgba(0,0,0,.35)] sm:grid-cols-[42%_1fr]">
                  <div className="relative aspect-[16/9] sm:aspect-auto sm:min-h-[200px]">
                    <Image src={PHOTO[l.city] ?? "/img/brand/hero.webp"} alt={`${l.city}, ${l.county}`} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 42vw, 100vw" className="object-cover object-[70%_50%]" />
                  </div>
                  <div className="flex flex-col p-6 sm:p-7">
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
                      <a href={`tel:${PHONE}`} className="btn h-11 bg-paper-2 px-4 text-[14.5px] hover:bg-line-dark">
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
