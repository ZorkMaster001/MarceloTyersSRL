"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

const GESTURES = ["pointerdown", "pointerup", "touchend", "keydown"] as const;

/* Sunet pentru videouri. Se aude un singur video o dată, iar când videoul iese
   din ecran sunetul se oprește.
   auto: sunetul pornește singur când videoul intră în ecran. Browserele permit
   asta doar după ce vizitatorul a interacționat cu pagina (click / atingere /
   tastă), așa că, dacă e blocat, pornește la prima interacțiune cât videoul e
   pe ecran. Dacă vizitatorul oprește sunetul din buton, nu mai pornește singur. */
export function useSound(ref: RefObject<HTMLVideoElement | null>, { auto = false, volume = 0.7, threshold = 0.4 } = {}) {
  const [muted, setMuted] = useState(true);
  const userOff = useRef(false);
  const api = useRef<{ on: () => void; off: () => void } | null>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.volume = volume;
    const autoOn = auto && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let inView = false;

    const set = (m: boolean) => { v.muted = m; setMuted(m); };
    const off = () => set(true);
    const on = () => {
      set(false);
      dispatchEvent(new CustomEvent("mt:sound", { detail: v }));
      v.play().catch((err: DOMException) => {
        // blocat de browser: continuă fără sunet și așteaptă o interacțiune
        if (err?.name === "NotAllowedError") { set(true); v.play().catch(() => {}); }
      });
    };
    api.current = { on, off };

    // click-urile pe buton / pe video le tratează toggle(), nu le număr ca „prima interacțiune”
    const gesture = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-sound]")) return;
      if (autoOn && inView && v.muted && !userOff.current) on();
    };
    const other = (e: Event) => { if ((e as CustomEvent).detail !== v) off(); };
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (!inView) off();
        else if (autoOn && !userOff.current) on();
      },
      { threshold },
    );
    io.observe(v);
    addEventListener("mt:sound", other);
    GESTURES.forEach((g) => addEventListener(g, gesture, { capture: true, passive: true }));
    return () => {
      io.disconnect();
      removeEventListener("mt:sound", other);
      GESTURES.forEach((g) => removeEventListener(g, gesture, { capture: true }));
    };
  }, [ref, auto, volume, threshold]);

  const toggle = () => {
    const v = ref.current;
    if (!v || !api.current) return;
    if (v.muted) { userOff.current = false; api.current.on(); }
    else { userOff.current = true; api.current.off(); }
  };

  return { muted, toggle };
}

export function SoundButton({ muted, onClick, className = "" }: { muted: boolean; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      data-sound
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      aria-label={muted ? "Pornește sunetul" : "Oprește sunetul"}
      aria-pressed={!muted}
      className={`grid size-10 place-content-center rounded-full bg-black/45 text-white ring-1 ring-white/25 backdrop-blur-md transition-[background-color,transform] hover:bg-black/65 active:scale-90 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current [stroke-width:1.9] [stroke-linecap:round] [stroke-linejoin:round]" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4z" className="fill-current" />
        {muted ? (
          <path d="m16 9 5 6m0-6-5 6" />
        ) : (
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
        )}
      </svg>
    </button>
  );
}
