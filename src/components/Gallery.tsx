import Image from "next/image";
import Link from "next/link";
import AutoVideo from "./AutoVideo";
import BeforeAfter from "./BeforeAfter";
import Reveal from "./Reveal";
import RoMap from "./RoMap";
import { REGIUNI, ZONE_LINKS } from "@/lib/zone";

/* Poze și clipuri reale din atelier și de pe teren, cu etichetă pe fiecare. */

type Item = { img?: string; video?: string; alt: string; tag: string; cap?: string };

export function Tile({ it, sizes, className = "" }: { it: Item; sizes: string; className?: string }) {
  return (
    <figure className={`group relative m-0 aspect-[3/4] overflow-hidden rounded-xl bg-ink-3 ${className}`}>
      {it.video ? (
        <AutoVideo src={it.video} label={it.alt} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <Image src={`/img/${it.img}.webp`} alt={it.alt} fill sizes={sizes} className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]" />
      )}
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3.5 pt-12 sm:p-4 sm:pt-14">
        <span className="label inline-flex items-center gap-2 text-[10.5px] text-accent"><span className="size-1.5 bg-accent" />{it.tag}</span>
        {it.cap && <span className="mt-1 block text-[13.5px] leading-snug font-medium text-white sm:text-[14.5px]">{it.cap}</span>}
      </figcaption>
    </figure>
  );
}

/* ---------------- Reșapare: cele două profile + anvelope reșapate, înainte și după montaj ---------------- */
const PROFILES = [
  {
    t: "Profil de șosea",
    d: "Pentru camioanele care rulează mai ales pe asfalt, la drum lung sau în distribuție. Canale longitudinale, rulare liniștită și uzură uniformă.",
    for: "Cap tractor, semiremorcă, distribuție",
  },
  {
    t: "Profil on/off",
    d: "Pentru camioanele care pleacă de pe asfalt și intră în șantier, în carieră sau pe drum de exploatare. Blocuri adânci, tracțiune și rezistență la tăieturi.",
    for: "Basculante, betoniere, transport forestier",
  },
];

const RETREADED: Item[] = [
  { img: "otr-resapate", alt: "Anvelope OTR reșapate, cu bandă de rulare nouă", tag: "OTR reșapate", cap: "Bandă de rulare nouă pe carcasă verificată" },
  { img: "industriale-resapate", alt: "Anvelope industriale reșapate pentru utilaje compacte", tag: "Industriale reșapate", cap: "Pentru miniîncărcătoare și utilaje compacte" },
];

export function RetreadExtras() {
  return (
    <div className="mt-14 lg:mt-20">
      <Reveal as="h3" className="heading max-w-[22ch] text-[clamp(26px,3vw,40px)] text-white">
        Două profile de reșapare pentru camion: <span className="text-white/45">de șosea și on/off.</span>
      </Reveal>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:mt-8">
        {PROFILES.map((p, i) => (
          <Reveal key={p.t} delay={i * 0.07} className="rounded-2xl bg-gradient-to-b from-white/[.07] to-white/[.02] p-6 ring-1 ring-white/[.08] lg:p-8">
            <span className="label text-[11px] text-accent">Profil {i + 1}</span>
            <h4 className="heading mt-2 text-[24px] text-white">{p.t}</h4>
            <p className="mt-3 text-[15.5px] leading-relaxed text-white/70">{p.d}</p>
            <p className="mt-4 border-t border-white/10 pt-4 text-[14px] text-mute"><strong className="font-semibold text-white">Potrivit pentru:</strong> {p.for}</p>
          </Reveal>
        ))}
      </div>

      <Reveal as="h3" className="heading mt-14 max-w-[24ch] text-[clamp(26px,3vw,40px)] text-white lg:mt-20">
        Anvelope reșapate, <span className="text-white/45">înainte și după montaj.</span>
      </Reveal>
      <div className="mt-6 grid items-center gap-8 lg:mt-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <Reveal className="mx-auto w-full max-w-[520px]">
          <BeforeAfter
            before="/img/montaj-inainte.webp"
            after="/img/montaj-dupa.webp"
            beforeAlt="Încărcător frontal cu anvelopele uzate, înainte de montaj"
            afterAlt="Încărcător frontal după montajul anvelopelor OTR reșapate"
          />
          <p className="mt-3 flex items-center justify-center gap-2 text-[13.5px] text-mute">
            <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-accent [stroke-width:2.2]" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Trage de mâner ca să compari
          </p>
        </Reveal>
        <div>
          <Reveal as="p" className="lead max-w-[46ch] text-white/70">
            În stânga, un încărcător pe anvelopele vechi, tocite. În dreapta, utilajul repus în lucru pe anvelope OTR reșapate, cu profil adânc.
          </Reveal>
          <div className="mt-7 grid grid-cols-2 gap-3 lg:gap-4">
            {RETREADED.map((it, i) => (
              <Reveal key={it.tag} delay={i * 0.06}>
                <Tile it={it} sizes="(min-width:1024px) 24vw, 50vw" />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Pe teren: service la utilaj și transport la client ---------------- */
const FIELD: Item[] = [
  { img: "service-teren", alt: "Schimb de anvelopă OTR la un dumper articulat, pe șantier", tag: "Service pe teren", cap: "Schimb de anvelopă la dumper, direct pe șantier" },
  { video: "transport", alt: "Autoutilitară încărcată cu anvelope OTR, pleacă spre client", tag: "Transport gratuit la client", cap: "Anvelopele pleacă spre client cu transportul nostru" },
  { img: "montaj-dupa", alt: "Încărcător frontal cu anvelope OTR montate", tag: "Montaj la utilaj", cap: "Încărcător repus în lucru" },
];

export function FieldMedia() {
  return (
    <section className="sec bg-ink">
      <div className="wrap">
        <header className="mb-10 grid gap-6 lg:mb-14 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <Reveal as="h2" className="h2-display max-w-[16ch]">
            Venim noi la utilaj. <span className="soft">Cu anvelopa și cu echipa.</span>
          </Reveal>
          <Reveal as="p" className="lead text-mute lg:justify-self-end">
            Aducem anvelopele cu transportul nostru și le montăm acolo unde lucrează utilajul: în carieră, pe șantier sau la fermă.
          </Reveal>
        </header>
        <div className="no-scrollbar -mx-[clamp(20px,4vw,48px)] grid auto-cols-[72%] grid-flow-col gap-3 overflow-x-auto px-[clamp(20px,4vw,48px)] [scroll-snap-type:x_mandatory] sm:auto-cols-[44%] md:mx-0 md:grid-flow-row md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
          {FIELD.map((it, i) => (
            <Reveal key={it.tag} delay={i * 0.07} className="snap-center">
              <Tile it={it} sizes="(min-width:768px) 31vw, 72vw" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Zone de livrare: toate județele, grupate pe regiuni, fiecare cu pagina lui ---------------- */
export function Zones() {
  const link = Object.fromEntries(ZONE_LINKS.map((z) => [z.slug, z]));
  return (
    <section id="zone" className="sec relative isolate overflow-hidden bg-ink-2">
      <Image src="/img/brand/textura.webp" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-[.12]" />
      <div aria-hidden="true" className="absolute -top-40 right-[-10%] -z-10 size-[560px] rounded-full bg-accent/[.07] blur-3xl" />
      <div className="wrap">
        <header className="grid items-center gap-8 lg:grid-cols-[1.15fr_.85fr] lg:gap-16">
          <div>
            <Reveal as="p" className="label inline-flex items-center gap-2 text-[11px] text-accent"><span className="size-1.5 bg-accent" />Zone de livrare</Reveal>
            <Reveal as="h2" className="h2-display mt-4 max-w-[15ch]">
              Anvelope pentru utilaje, <span className="soft">livrate în orice județ.</span>
            </Reveal>
            <Reveal as="p" className="lead mt-5 max-w-[52ch] text-mute">
              Două puncte de lucru, în județele Constanța și Alba, și transport propriu. Alege județul tău și vezi ce livrăm acolo.
            </Reveal>
            <Reveal className="mt-7 flex flex-wrap gap-x-8 gap-y-4">
              {[["41", "de județe, plus București"], ["2", "puncte de lucru"], ["OTR", "agricole, industriale, camion"]].map(([n, t]) => (
                <div key={t} className="border-l-2 border-accent pl-3.5">
                  <div className="heading text-[26px] leading-none text-white">{n}</div>
                  <div className="mt-1.5 text-[13px] text-mute">{t}</div>
                </div>
              ))}
            </Reveal>
          </div>
          <Reveal className="mx-auto hidden w-full max-w-[420px] rounded-2xl bg-paper p-6 shadow-[0_40px_80px_-40px_rgba(0,0,0,.9)] sm:block lg:mx-0 lg:justify-self-end">
            <RoMap />
          </Reveal>
        </header>

        <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-6">
          {REGIUNI.map((r, i) => (
            <Reveal key={r.nume} delay={(i % 3) * 0.06} className={`rounded-2xl bg-gradient-to-b from-white/[.06] to-white/[.02] p-5 ring-1 ring-white/[.08] sm:p-6 ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="heading text-[20px] text-white">{r.nume}</h3>
                <span className="label shrink-0 text-[10px] text-accent">din {r.din}</span>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {r.orase.map((s) => (
                  <li key={s}>
                    <Link href={link[s].href} title={`Anvelope pentru utilaje și camioane în ${link[s].oras}`} className="group flex items-baseline gap-1.5 rounded-full bg-white/[.06] px-3.5 py-2 text-[14px] ring-1 ring-white/[.06] transition-colors hover:bg-accent hover:text-text">
                      <span className="font-semibold text-white group-hover:text-text">{link[s].judet}</span>
                      {link[s].judet !== link[s].oras && !link[s].judet.includes("·") && <span className="text-[12px] text-mute group-hover:text-text/70">{link[s].oras}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
