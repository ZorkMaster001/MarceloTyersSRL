"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { PHONE, PHONE_SHORT } from "@/lib/site";
import { PhoneIcon, SvcIcons } from "./Icons";

const ease = [0.2, 0.75, 0.15, 1] as const;

const PILLARS = [
  { ic: "otr", t: "Anvelope OTR & agricole", s: "Noi și second hand" },
  { ic: "truck", t: "Reșapare camion", s: "Toate dimensiunile" },
  { ic: "wrench", t: "Service & reparații", s: "Inclusiv OTR, pe teren" },
  { ic: "van", t: "Livrare & montaj", s: "La locul de muncă" },
] as const;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);

  const fade = (d: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 22 } as const),
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.9, delay: d, ease },
  });

  return (
    <section ref={ref} id="acasa" className="relative isolate flex min-h-svh flex-col overflow-hidden bg-ink">
      <motion.div style={{ y: imgY }} className="absolute inset-0 -z-20 scale-[1.06]" aria-hidden="true">
        <Image src="/img/brand/hero.webp" alt="Utilaj echipat cu anvelope OTR" fill preload sizes="100vw" className="object-cover object-[72%_60%] lg:object-[100%_55%]" />
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(15,17,19,.45)_0%,rgba(15,17,19,.72)_50%,#0f1113_100%)] lg:bg-[linear-gradient(90deg,#0f1113_0%,rgba(15,17,19,.9)_30%,rgba(15,17,19,.35)_62%,rgba(15,17,19,.1)_100%)]"
      />

      <div className="wrap flex flex-1 flex-col justify-center pt-32 pb-12 lg:pt-40">
        <motion.h1 {...fade(0.08)} className="heading max-w-[15ch] text-[clamp(38px,5.6vw,76px)] text-balance text-white">
          Anvelope pentru utilaje grele <span className="text-white/45">și camioane.</span>
        </motion.h1>
        <motion.p {...fade(0.18)} className="lead mt-6 text-white/75">
          Vânzare anvelope OTR și agricole, reșapare de camion în toate dimensiunile, service și reparații, cu livrare și montaj direct la locul de muncă.
        </motion.p>
        <motion.div {...fade(0.28)} data-nosnippet className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a href="#oferta" className="btn btn-primary">Solicită ofertă</a>
          <a href={`tel:${PHONE}`} className="btn btn-ghost-dark whitespace-nowrap">
            <PhoneIcon className="size-4" /> {PHONE_SHORT}
          </a>
        </motion.div>
      </div>

      {/* piloni de servicii */}
      <motion.div {...fade(0.4)} className="relative bg-ink/60 backdrop-blur-md">
        <ul className="wrap grid grid-cols-2 gap-x-6 lg:grid-cols-4">
          {PILLARS.map((p) => (
            <li
              key={p.t}
              className="flex items-center gap-3.5 py-4 lg:py-7"
            >
              {SvcIcons[p.ic]("size-8 shrink-0 text-accent max-sm:hidden")}
              <span className="leading-tight">
                <span className="block text-[14.5px] font-semibold text-white lg:text-[15.5px]">{p.t}</span>
                <span className="mt-0.5 block text-[13px] text-mute">{p.s}</span>
              </span>
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
}
