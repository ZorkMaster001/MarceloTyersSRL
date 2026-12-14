"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import Reveal from "./Reveal";
import { SoundButton, useSound } from "./SoundToggle";

const REELS = [
  { src: "livrare", tag: "Livrare", cap: "Anvelopele OTR pleacă spre client cu transportul nostru. 🚛", label: "Livrare anvelope OTR cu autoutilitara" },
  { src: "service-otr", tag: "Service OTR", cap: "Schimb de anvelopă pe încărcător, direct pe teren. Fără drumuri inutile. 🔧", label: "Service anvelope OTR pe un încărcător frontal" },
  { src: "reparatii", tag: "Reparații", cap: "Anvelopă de utilaj reparată în atelier și pregătită de lucru.", label: "Reparație anvelopă de utilaj" },
];

function Icon({ d, className = "size-6" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} fill-none stroke-white [stroke-width:1.9] [stroke-linecap:round] [stroke-linejoin:round] drop-shadow-[0_1px_3px_rgba(0,0,0,.6)]`} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Phone({ r, featured = false }: { r: (typeof REELS)[number]; featured?: boolean }) {
  const vid = useRef<HTMLVideoElement>(null);
  const prog = useRef<HTMLDivElement>(null);
  const [liked, setLiked] = useState(false);
  const { muted, toggle } = useSound(vid);

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting && !reduce ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.45 },
    );
    io.observe(v);
    let raf = 0;
    const tick = () => {
      if (prog.current && v.duration) prog.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <figure className="relative m-0">
      {/* rama telefonului */}
      <div
        className={`relative aspect-[9/19.3] w-full rounded-[clamp(34px,4vw,48px)] bg-[linear-gradient(145deg,#4a4e53_0%,#1b1d20_35%,#2c2f33_70%,#55595e_100%)] p-[clamp(7px,.8vw,10px)] shadow-[0_50px_90px_-30px_rgba(0,0,0,.9),inset_0_0_0_1px_rgba(255,255,255,.12)] ${
          featured ? "ring-1 ring-accent/30" : ""
        }`}
      >
        {/* butoane laterale */}
        <span aria-hidden="true" className="absolute top-[18%] -left-[3px] h-[7%] w-[3px] rounded-l bg-[#3a3d41]" />
        <span aria-hidden="true" className="absolute top-[28%] -left-[3px] h-[11%] w-[3px] rounded-l bg-[#3a3d41]" />
        <span aria-hidden="true" className="absolute top-[24%] -right-[3px] h-[14%] w-[3px] rounded-r bg-[#3a3d41]" />

        <div className="relative h-full w-full overflow-hidden rounded-[clamp(28px,3.3vw,40px)] bg-black">
          <video
            ref={vid}
            muted
            loop
            playsInline
            preload="none"
            poster={`/video/${r.src}.webp?v=3`}
            aria-label={r.label}
            data-sound
            onClick={toggle}
            className="absolute inset-0 h-full w-full cursor-pointer object-cover"
          >
            <source src={`/video/${r.src}.mp4?v=3`} type="video/mp4" />
          </video>
          <SoundButton muted={muted} onClick={toggle} className="absolute top-[9%] right-[5%] z-[6]" />

          {/* insula + bară de stare */}
          <div aria-hidden="true" className="absolute top-[1.6%] left-1/2 z-10 h-[3.6%] w-[32%] -translate-x-1/2 rounded-full bg-black" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 z-[5] flex h-[7%] items-center justify-between bg-gradient-to-b from-black/50 to-transparent px-[8%] text-[11px] font-semibold text-white">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <svg viewBox="0 0 18 12" className="h-2.5 w-3.5 fill-white"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="7" rx="1" /><rect x="10" y="2" width="3" height="10" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" opacity=".4" /></svg>
              <svg viewBox="0 0 26 12" className="h-2.5 w-5"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="white" opacity=".5" /><rect x="2.5" y="2.5" width="15" height="7" rx="1.5" fill="white" /><rect x="23.5" y="4" width="2" height="4" rx="1" fill="white" opacity=".5" /></svg>
            </span>
          </div>

          {/* acțiuni dreapta */}
          <div className="absolute right-[4%] bottom-[19%] z-[5] flex flex-col items-center gap-[clamp(12px,1.6vw,18px)]">
            <button type="button" aria-label="Apreciază" onClick={() => setLiked((l) => !l)} className="transition-transform active:scale-90">
              <svg viewBox="0 0 24 24" className={`size-[26px] drop-shadow-[0_1px_3px_rgba(0,0,0,.6)] transition-colors ${liked ? "fill-brand-red stroke-brand-red" : "fill-none stroke-white"} [stroke-width:1.9]`} aria-hidden="true">
                <path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z" />
              </svg>
            </button>
            <Icon d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5z" />
            <Icon d="M22 3 11 14M22 3l-7 19-4-8-8-4z" />
            <Icon d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </div>

          {/* profil + text */}
          <figcaption className="absolute inset-x-0 bottom-0 z-[5] bg-gradient-to-t from-black/85 via-black/45 to-transparent px-[6%] pt-[30%] pb-[9%] text-white">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-content-center overflow-hidden rounded-full bg-[#0b0c0d] ring-2 ring-white/80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/brand/mt-dark.webp" alt="Monograma Marcelo Tyres" aria-hidden="true" className="size-full object-cover" />
              </span>
              <span className="text-[13px] font-semibold">marcelotyres</span>
              <span className="rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-white/70">Urmărește</span>
            </div>
            <p className="mt-2 line-clamp-2 pr-[14%] text-[12.5px] leading-snug text-white/90">{r.cap}</p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-white/70">
              <svg viewBox="0 0 24 24" className="size-3 fill-white/80"><path d="M9 18V5l12-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zm12-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3z" /></svg>
              Sunet original · Marcelo Tyres
            </p>
          </figcaption>

          {/* progres video + bară home */}
          <div className="absolute inset-x-0 bottom-[3.2%] z-[6] h-[2px] bg-white/20">
            <div ref={prog} className="h-full origin-left scale-x-0 bg-white" />
          </div>
          <div aria-hidden="true" className="absolute bottom-[1%] left-1/2 z-[6] h-[4px] w-[34%] -translate-x-1/2 rounded-full bg-white/80" />
          {/* reflex pe sticlă */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[7] bg-[linear-gradient(115deg,rgba(255,255,255,.12)_0%,transparent_28%,transparent_72%,rgba(255,255,255,.05)_100%)]" />
        </div>
      </div>
    </figure>
  );
}

function Tilted({ children, progress, side }: { children: React.ReactNode; progress: MotionValue<number>; side: -1 | 0 | 1 }) {
  const reduce = useReducedMotion();
  const rotY = useTransform(progress, [0, 0.5, 1], reduce ? [0, 0, 0] : [side * 32, side * 16, side * 8]);
  const y = useTransform(progress, [0, 1], reduce ? [0, 0] : side === 0 ? [80, -40] : [140, 20]);
  const x = useTransform(progress, [0, 0.5], reduce ? [0, 0] : [side * -40, 0]);
  return (
    <motion.div style={{ rotateY: rotY, y, x, transformStyle: "preserve-3d" }} className={side === 0 ? "z-10 w-[300px]" : "w-[262px]"}>
      {children}
    </motion.div>
  );
}

export default function Reels() {
  const stage = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(1);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "end start"] });

  // pe telefon pornim de la telefonul din mijloc
  useEffect(() => {
    const el = strip.current;
    if (!el || innerWidth >= 1024) return;
    const kid = el.children[1] as HTMLElement | undefined;
    if (kid) el.scrollLeft = kid.offsetLeft - (el.clientWidth - kid.offsetWidth) / 2;
  }, []);

  const onScroll = () => {
    const el = strip.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0, d = Infinity;
    [...el.children].forEach((k, i) => {
      const c = (k as HTMLElement).offsetLeft + (k as HTMLElement).offsetWidth / 2;
      if (Math.abs(c - mid) < d) { d = Math.abs(c - mid); best = i; }
    });
    setCur(best);
  };

  return (
    <section id="teren" className="sec relative overflow-hidden bg-ink">
      <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 h-[700px] w-[900px] -translate-x-1/2 -translate-y-1/4 rounded-full bg-[radial-gradient(closest-side,rgba(215,31,38,.18),transparent)]" />
      <div className="wrap relative">
        <header className="mb-14 grid items-end gap-5 lg:mb-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
          <Reveal as="h2" className="h2-display">
            Intervenim acolo <span className="soft">unde lucrează utilajul.</span>
          </Reveal>
          <Reveal as="p" className="lead text-mute lg:justify-self-end">
            Imagini din activitatea noastră zilnică: livrare, montaj și reparații direct pe teren.
          </Reveal>
        </header>

        {/* desktop: trei telefoane în perspectivă */}
        <div ref={stage} className="relative hidden items-center justify-center gap-[4vw] pt-16 pb-10 [perspective:1600px] lg:flex">
          {REELS.map((r, i) => (
            <Tilted key={r.src} progress={scrollYProgress} side={(i - 1) as -1 | 0 | 1}>
              <Phone r={r} featured={i === 1} />
            </Tilted>
          ))}
        </div>

        {/* telefon / tabletă: carusel */}
        <div
          ref={strip}
          onScroll={onScroll}
          className="no-scrollbar -mx-[clamp(20px,4vw,48px)] flex snap-x snap-mandatory gap-5 overflow-x-auto px-[calc(50vw-min(34vw,150px))] pt-2 pb-6 lg:hidden"
        >
          {REELS.map((r, i) => (
            <div
              key={r.src}
              className={`w-[min(68vw,300px)] shrink-0 snap-center transition-[transform,opacity] duration-500 ease-out-expo ${i === cur ? "scale-100 opacity-100" : "scale-[.9] opacity-50"}`}
            >
              <Phone r={r} featured={i === cur} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-center gap-2 lg:hidden" aria-hidden="true">
          {REELS.map((r, i) => (
            <span key={r.src} className={`h-1.5 rounded-full transition-all duration-500 ease-out-expo ${i === cur ? "w-7 bg-accent" : "w-1.5 bg-white/25"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
