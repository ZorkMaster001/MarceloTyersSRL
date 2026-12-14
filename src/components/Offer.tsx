import Image from "next/image";
import Reveal from "./Reveal";
import OfferForm from "./OfferForm";
import { PHONE, PHONE_DISPLAY } from "@/lib/site";

const STEPS = [
  ["Completezi cererea", "Ce anvelopă cauți sau ce lucrare ai nevoie. Durează un minut."],
  ["Primești prețul", "Revenim cu oferta, de obicei în aceeași zi, la telefon sau pe WhatsApp."],
  ["Livrăm și montăm", "La sediu sau direct la utilaj: carieră, șantier, fermă."],
] as const;

export default function Offer() {
  return (
    <section id="oferta" className="sec relative isolate overflow-hidden bg-ink">
      <Image src="/img/brand/hero.webp" alt="Utilaj echipat cu anvelope OTR" fill sizes="100vw" aria-hidden="true" className="-z-20 object-cover object-[70%_45%]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--color-ink)_0%,rgba(15,17,19,.55)_22%,rgba(15,17,19,.5)_70%,var(--color-ink)_100%),linear-gradient(90deg,rgba(15,17,19,.94)_0%,rgba(15,17,19,.78)_38%,rgba(15,17,19,.3)_70%,rgba(15,17,19,.45)_100%)]" />
      <div className="wrap grid items-start gap-[clamp(40px,6vw,90px)] lg:grid-cols-[.9fr_1.1fr]">
        {/* stânga: titlu, pași, telefon */}
        <div className="lg:sticky lg:top-28">
          <Reveal as="h2" className="h2-display">
            Solicită o ofertă. <span className="soft">Revenim rapid cu prețul.</span>
          </Reveal>
          <Reveal as="p" className="lead mt-5 text-mute">
            Pentru o ofertă exactă, trece dimensiunea anvelopei. O găsești scrisă pe flancul ei.
          </Reveal>

          {/* pași: număr mic, pe aceeași coloană, legat de o linie; textul are greutatea vizuală */}
          <ol className="relative mt-10 grid gap-8">
            <span aria-hidden="true" className="absolute top-10 bottom-6 left-[31px] w-px bg-gradient-to-b from-accent/70 via-white/15 to-transparent sm:left-[35px]" />
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.08} className="relative grid grid-cols-[62px_1fr] items-start gap-5 sm:grid-cols-[70px_1fr] sm:gap-6">
                <Image
                  src={`/img/brand/step-0${i + 1}.webp`}
                  alt={`Pasul ${i + 1}`} aria-hidden="true"
                  sizes="(min-width: 640px) 70px, 62px" width={360}
                  height={180}
                  className="relative mt-0.5 h-auto w-full drop-shadow-[0_10px_16px_rgba(0,0,0,.7)]"
                />
                <span>
                  <span className="sr-only">Pasul {i + 1}: </span>
                  <span className="block text-[19px] leading-snug font-semibold text-white sm:text-[20px]">{t}</span>
                  <span className="mt-1.5 block max-w-[42ch] text-[15.5px] leading-relaxed text-white/65 sm:text-[16px]">{d}</span>
                </span>
              </Reveal>
            ))}
          </ol>

          <Reveal>
            <a href={`tel:${PHONE}`} className="group relative mt-12 flex items-center gap-5 pl-2">
              <span aria-hidden="true" className="absolute top-1/2 left-14 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(244,180,0,.32),transparent_65%)] blur-md transition-opacity duration-500 group-hover:opacity-100 sm:opacity-80" />
              <Image src="/img/brand/contact.webp" alt="Telefon pentru contact" aria-hidden="true" sizes="104px" width={320} height={292} className="relative h-auto w-[104px] shrink-0 drop-shadow-[0_18px_26px_rgba(0,0,0,.75)] transition-transform duration-700 ease-out-expo group-hover:rotate-[-10deg] group-hover:scale-105" />
              <span className="relative leading-tight">
                <span className="label block text-[11px] text-accent">Preferi să suni?</span>
                <span className="heading mt-2 block text-[clamp(26px,2.6vw,34px)] text-white transition-colors group-hover:text-accent">{PHONE_DISPLAY}</span>
                <span className="mt-1.5 block text-[13.5px] text-white/55">Atinge numărul ca să suni direct, sau scrie-ne pe WhatsApp.</span>
              </span>
            </a>
          </Reveal>
        </div>

        {/* dreapta: configuratorul de ofertă */}
        <Reveal>
          <OfferForm />
        </Reveal>
      </div>
    </section>
  );
}
