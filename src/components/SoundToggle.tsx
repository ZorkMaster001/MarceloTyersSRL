"use client";

import { useEffect, useState, type RefObject } from "react";

/* Sunet pentru videouri: pornesc mereu fără sunet (cerință browser pentru autoplay);
   utilizatorul îl pornește din buton / atingând videoul. Se aude un singur video
   o dată, iar când videoul iese din ecran sunetul se oprește din nou. */
export function useSound(ref: RefObject<HTMLVideoElement | null>) {
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const mute = () => { v.muted = true; setMuted(true); };
    const other = (e: Event) => { if ((e as CustomEvent).detail !== v) mute(); };
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) mute(); });
    addEventListener("mt:sound", other);
    io.observe(v);
    return () => { removeEventListener("mt:sound", other); io.disconnect(); };
  }, [ref]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setMuted(next);
    if (!next) {
      dispatchEvent(new CustomEvent("mt:sound", { detail: v }));
      v.play().catch(() => {});
    }
  };

  return { muted, toggle };
}

export function SoundButton({ muted, onClick, className = "" }: { muted: boolean; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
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
