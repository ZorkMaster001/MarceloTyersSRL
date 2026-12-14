import Image from "next/image";
import Reveal from "./Reveal";
import TrustVideo from "./TrustVideo";

/* ---------------------------------------------------------------
   Credibilitate: vechime, încredere, recunoaștere națională.
   Formulări calitative (fără ani / poziții exacte până nu le avem
   confirmate de pe diplome).
---------------------------------------------------------------- */

const ITEMS = [
  {
    ic: "trust-vechime",
    t: "Activitate de mulți ani",
    d: "Lucrăm de mult timp cu anvelope grele: OTR, agricole și camion. Cunoaștem utilajele și condițiile în care lucrează.",
  },
  {
    ic: "trust-incredere",
    t: "Un partener de încredere",
    d: "Clienți mulțumiți, care se întorc la noi: firme de transport, cariere, șantiere și ferme din toată țara.",
  },
  {
    ic: "trust-top",
    t: "Printre firmele de top din România",
    d: "Am fost clasați de mai multe ori în topul firmelor, cu diplome acordate de Camera de Comerț și Industrie.",
  },
] as const;

export default function Trust() {
  return (
    <section aria-labelledby="trust-h" className="sec relative isolate overflow-hidden bg-ink">
      <Image src="/img/brand/textura.webp" alt="Textură de fundal" fill sizes="100vw" aria-hidden="true" className="-z-20 object-cover opacity-[.14]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgba(244,180,0,.12),transparent_70%)]" />

      <div className="wrap">
        <header className="mx-auto max-w-[760px] text-center">
          <Reveal as="p" className="label text-accent">Recunoscuți la nivel național</Reveal>
          <Reveal as="h2" className="h2-display mt-4">
            <span id="trust-h">O firmă cu tradiție. </span>
            <span className="soft">Și cu rezultate care se văd.</span>
          </Reveal>
          <Reveal as="p" className="lead mx-auto mt-5 text-mute">
            Seriozitatea noastră a fost recunoscută de-a lungul anilor de clienți și de Camera de Comerț și Industrie.
          </Reveal>
        </header>

        <Reveal className="mx-auto mt-12 max-w-[1040px] lg:mt-16">
          {/* ramă aurie cu paspartu închis, ca ramele diplomelor */}
          <div className="relative">
            <span aria-hidden="true" className="absolute -inset-8 -z-10 rounded-[40px] bg-[radial-gradient(closest-side,rgba(227,181,74,.26),transparent)] blur-2xl" />
            <div className="rounded-[16px] bg-[linear-gradient(135deg,#6f5214_0%,#f3d47a_18%,#a77b22_36%,#f8e19a_52%,#8d6519_70%,#e7c057_86%,#6a4d12_100%)] p-[7px] shadow-[0_50px_100px_-40px_rgba(0,0,0,.95)]">
              <div className="rounded-[10px] bg-[#0b0c0e] p-[clamp(8px,1.2vw,14px)] shadow-[inset_0_0_0_1px_rgba(0,0,0,.6),inset_0_10px_30px_rgba(0,0,0,.8)]">
                <TrustVideo />
              </div>
            </div>
          </div>
        </Reveal>

        <ul className="mt-10 grid gap-5 md:grid-cols-3 lg:mt-14 lg:gap-6">
          {ITEMS.map((it, i) => (
            <Reveal
              as="li"
              key={it.t}
              delay={i * 0.08}
              className="group relative flex flex-col items-center rounded-[22px] bg-gradient-to-b from-white/[.07] to-white/[.015] px-6 pt-4 pb-8 text-center ring-1 ring-white/[.08]"
            >
              <span aria-hidden="true" className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" />
              <span aria-hidden="true" className="absolute top-10 left-1/2 size-40 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(244,180,0,.22),transparent_65%)] blur-lg transition-opacity duration-500 group-hover:opacity-100 md:opacity-70" />
              <Image
                src={`/img/brand/${it.ic}.webp`}
                alt={it.t} aria-hidden="true"
                sizes="(min-width: 1024px) 170px, 150px"
                width={420}
                height={420}
                className="relative h-auto w-[150px] drop-shadow-[0_22px_30px_rgba(0,0,0,.7)] transition-transform duration-700 ease-out-expo group-hover:-translate-y-1 group-hover:scale-[1.03] lg:w-[170px]"
              />
              <h3 className="heading relative mt-3 text-[21px] text-white lg:text-[23px]">{it.t}</h3>
              <p className="relative mt-3 max-w-[34ch] text-[15px] leading-relaxed text-white/60">{it.d}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
