"use client";

import { useState } from "react";

/* Harta Google se încarcă doar la cerere: până apeși butonul, browserul nu contactează Google
   și nu primește cookie-urile lui. Așa rămâne adevărat că site-ul nu pune cookie-uri fără acord. */
export default function MapEmbed({ query, title, city }: { query: string; title: string; city: string }) {
  const [on, setOn] = useState(false);
  if (on)
    return (
      <iframe
        title={title}
        src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full border-0"
      />
    );
  return (
    <button
      type="button"
      onClick={() => setOn(true)}
      className="group absolute inset-0 grid w-full place-content-center gap-2 bg-[radial-gradient(circle_at_50%_40%,#fff_0%,var(--color-paper-2)_70%)] p-4 text-center"
    >
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(21,24,27,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(21,24,27,.06)_1px,transparent_1px)] bg-[size:28px_28px]" />
      <svg viewBox="0 0 24 24" className="relative mx-auto size-9 fill-accent stroke-text [stroke-width:1.6] drop-shadow-[0_6px_8px_rgba(0,0,0,.25)] transition-transform duration-300 group-hover:-translate-y-1" aria-hidden="true">
        <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" strokeLinejoin="round" /><circle cx="12" cy="9.5" r="2.4" className="fill-text" />
      </svg>
      <span className="relative text-[15px] font-semibold text-text">Arată harta din {city}</span>
      <span className="relative text-[12px] leading-snug text-gray">Se încarcă de la Google Maps</span>
    </button>
  );
}
