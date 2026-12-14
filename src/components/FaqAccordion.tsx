"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Reveal from "./Reveal";
import type { QA } from "@/lib/pages";

export default function FaqAccordion({ items }: { items: readonly QA[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="grid gap-3">
      {items.map(([q, a], i) => {
        const on = open === i;
        return (
          <Reveal key={q} delay={i * 0.04} className="rounded-xl bg-white px-5 shadow-[0_18px_40px_-32px_rgba(0,0,0,.35)] lg:px-7">
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(on ? null : i)}
                className="group flex w-full items-center gap-4 py-5 text-left lg:py-6"
              >
                <span className="flex-1 text-[clamp(17px,1.4vw,19px)] leading-snug font-semibold">
                  {q}
                </span>
                <span className={`relative grid size-9 shrink-0 place-content-center rounded-full transition-colors duration-300 ${on ? "bg-text" : "bg-paper-2"}`}>
                  <span className={`absolute inset-0 m-auto h-0.5 w-3.5 ${on ? "bg-white" : "bg-text"}`} />
                  <span className={`absolute inset-0 m-auto h-3.5 w-0.5 transition-transform duration-300 ${on ? "scale-y-0 bg-white" : "bg-text"}`} />
                </span>
              </button>
            </h3>
            {/* răspunsul rămâne mereu în HTML (indexat de Google / AI), doar se pliază */}
            <motion.div
              id={`faq-${i}`}
              initial={false}
              animate={on ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.75, 0.15, 1] }}
              className="overflow-hidden"
              aria-hidden={!on}
            >
              <p className="max-w-[60ch] pb-6 pr-12 text-[16px] text-gray">{a}</p>
            </motion.div>
          </Reveal>
        );
      })}
    </div>
  );
}
