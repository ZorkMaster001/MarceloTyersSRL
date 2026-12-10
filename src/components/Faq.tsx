"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Reveal from "./Reveal";

const QA = [
  ["Ce dimensiuni de anvelope de camion reșapați?", "Reșapăm anvelope de camion în toate dimensiunile. Spune-ne dimensiunea (o găsești pe flancul anvelopei, de ex. 315/80 R22.5) și îți confirmăm imediat."],
  ["Aveți anvelope OTR second hand pe stoc?", "Da, avem în permanență anvelope OTR și agricole second hand, verificate înainte de vânzare. Stocul se schimbă des, așa că întreabă-ne de dimensiunea de care ai nevoie."],
  ["Puteți veni la utilaj, pe șantier sau în carieră?", "Da. Facem livrare cu transport propriu și intervenții de montaj și service direct la locul de muncă. Spune-ne locația și utilajul."],
  ["De unde știu dacă anvelopa mea merită reșapată?", "Totul depinde de starea carcasei. O inspectăm și îți spunem sincer dacă merită reșapată, reparată sau înlocuită. Alegi varianta cea mai economică."],
  ["Cum aflu prețul?", "Cel mai rapid: sună-ne sau trimite pe WhatsApp dimensiunea și, dacă poți, o poză cu anvelopa. Revenim cu prețul cât mai repede."],
  ["Unde vă găsim?", "Sediul este în Techirghiol, jud. Constanța (Str. Alunului nr. 2), iar punctul de lucru în Abrud, jud. Alba (Str. Decebal nr. 11). Livrăm în toată țara."],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: QA.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="intrebari" className="sec bg-paper-2 text-text">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap grid gap-[clamp(36px,6vw,90px)] lg:grid-cols-[.85fr_1.15fr]">
        <header className="lg:sticky lg:top-28 lg:self-start">
          <Reveal as="h2" className="h2-display">
            Întrebări frecvente. <span className="soft">Răspunsuri clare.</span>
          </Reveal>
        </header>
        <div className="grid gap-3">
          {QA.map(([q, a], i) => {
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
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      id={`faq-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.2, 0.75, 0.15, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[60ch] pb-6 pr-12 text-[16px] text-gray">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
