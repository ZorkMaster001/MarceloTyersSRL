"use client";

import { useEffect, useRef } from "react";
import { SoundButton, useSound } from "./SoundToggle";

const VISIBLE = 0.5; // pornește (cu sunet) doar când cel puțin jumătate din video e pe ecran

/* Video cu diplomele: se încarcă puțin înainte să ajungi la el, pornește când e
   vizibil (cu sunet, vezi useSound) și se oprește când iese din ecran.
   Cu reduced motion rămâne posterul static. */
export default function TrustVideo() {
  const v = useRef<HTMLVideoElement>(null);
  const { muted, toggle } = useSound(v, { auto: true, threshold: VISIBLE });

  useEffect(() => {
    const el = v.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // preîncărcare cu ~un ecran înainte, ca să pornească instant
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && el.preload !== "auto") { el.preload = "auto"; el.load(); near.disconnect(); }
      },
      { rootMargin: "100% 0px" },
    );
    const seen = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()),
      { threshold: VISIBLE },
    );
    near.observe(el);
    seen.observe(el);
    return () => { near.disconnect(); seen.disconnect(); };
  }, []);

  return (
    <div className="relative aspect-video overflow-hidden rounded-[6px] bg-black">
      <video
        ref={v}
        className="absolute inset-0 h-full w-full cursor-pointer object-cover"
        muted
        loop
        playsInline
        preload="none"
        poster="/video/diplome-poster.webp?v=2"
        aria-label="Peretele cu diplomele și trofeele Marcelo Tyres"
        data-sound
        onClick={toggle}
      >
        <source src="/video/diplome-sm.mp4?v=3" type="video/mp4" media="(max-width: 767px)" />
        <source src="/video/diplome.webm?v=3" type="video/webm" />
        <source src="/video/diplome.mp4?v=3" type="video/mp4" />
      </video>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(0,0,0,.45)_100%)] shadow-[inset_0_0_24px_rgba(0,0,0,.8)]" />
      <SoundButton muted={muted} onClick={toggle} className="absolute right-3 bottom-3 z-10" />
    </div>
  );
}
