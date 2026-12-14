import { HOME_QA, type QA } from "@/lib/pages";
import FaqAccordion from "./FaqAccordion";
import JsonLd from "./JsonLd";
import Reveal from "./Reveal";

export default function Faq({ items = HOME_QA }: { items?: readonly QA[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <section id="intrebari" className="sec bg-paper-2 text-text">
      <JsonLd data={jsonLd} />
      <div className="wrap grid gap-[clamp(36px,6vw,90px)] lg:grid-cols-[.85fr_1.15fr]">
        <header className="lg:sticky lg:top-28 lg:self-start">
          <Reveal as="h2" className="h2-display">
            Întrebări frecvente. <span className="soft">Răspunsuri clare.</span>
          </Reveal>
        </header>
        <FaqAccordion items={items} />
      </div>
    </section>
  );
}
