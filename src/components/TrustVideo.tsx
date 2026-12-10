"use client";

import { useEffect, useRef } from "react";

/* Video cu diplomele: rulează doar cât e pe ecran (economisește CPU / baterie).
   Cu reduced motion rămâne posterul static. */
export default function TrustVideo() {
  const v = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = v.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (el.preload !== "auto") { el.preload = "auto"; el.load(); }
          el.play().catch(() => {});
        } else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="relative aspect-video overflow-hidden rounded-[6px] bg-black">
      <video
        ref={v}
        className="absolute inset-0 h-full w-full object-cover"
        muted
        loop
        playsInline
        preload="none"
        poster="/video/diplome-poster.webp?v=2"
        aria-label="Peretele cu diplomele și trofeele Marcelo Tyres"
      >
        <source src="/video/diplome-sm.mp4?v=2" type="video/mp4" media="(max-width: 767px)" />
        <source src="/video/diplome.webm?v=2" type="video/webm" />
        <source src="/video/diplome.mp4?v=2" type="video/mp4" />
      </video>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(0,0,0,.45)_100%)] shadow-[inset_0_0_24px_rgba(0,0,0,.8)]" />
    </div>
  );
}
