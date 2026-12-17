"use client";

import { useEffect, useRef } from "react";

/* Clip scurt, fără sunet, care pornește singur când intră în ecran și se oprește când iese. */
export default function AutoVideo({ src, label, className = "" }: { src: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.4 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} muted loop playsInline preload="none" poster={`/video/${src}.webp`} aria-label={label} className={className}>
      <source src={`/video/${src}.mp4`} type="video/mp4" />
    </video>
  );
}
