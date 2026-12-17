"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

/* Înainte / după: tragi de mâner (sau de oriunde din poză) și poza „după” o acoperă pe cea „înainte”.
   La prima intrare în ecran mânerul face singur o trecere, ca să se vadă că se poate trage.
   Poziția stă într-o variabilă CSS (--p), fără re-randări React la fiecare mișcare. */
export default function BeforeAfter({ before, after, beforeAlt, afterAlt }: { before: string; after: string; beforeAlt: string; afterAlt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const touched = useRef(false);

  const set = (p: number) => {
    const v = Math.min(100, Math.max(0, p));
    box.current?.style.setProperty("--p", v + "%");
    if (range.current) range.current.value = String(Math.round(v));
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0;
    // trecerea de prezentare: 50 → 88 → 14 → 50
    const demo = () => {
      const keys = [50, 88, 14, 50], dur = 2600, t0 = performance.now();
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const step = (now: number) => {
        if (touched.current) return;
        const t = Math.min(1, (now - t0) / dur) * (keys.length - 1);
        const i = Math.min(keys.length - 2, Math.floor(t));
        set(keys[i] + (keys[i + 1] - keys[i]) * ease(t - i));
        if (t < keys.length - 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(demo, 350);
    }, { threshold: 0.55 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const drag = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };

  return (
    <div
      ref={box}
      style={{ "--p": "50%" } as React.CSSProperties}
      className="group/ba relative aspect-[3/4] cursor-ew-resize touch-pan-y overflow-hidden rounded-2xl bg-ink-3 shadow-[0_40px_80px_-40px_rgba(0,0,0,.9)] ring-1 ring-white/10 select-none"
      onPointerDown={(e) => { touched.current = true; e.currentTarget.setPointerCapture(e.pointerId); drag(e); }}
      onPointerMove={(e) => { if (e.buttons || e.pointerType === "touch") { if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e); } }}
    >
      {/* după (dedesubt, se vede în dreapta mânerului) */}
      <Image src={after} alt={afterAlt} fill sizes="(min-width:1024px) 42vw, 100vw" draggable={false} className="pointer-events-none object-cover" />
      {/* înainte (deasupra, tăiată la poziția mânerului) */}
      <div className="pointer-events-none absolute inset-0 [clip-path:inset(0_calc(100%-var(--p))_0_0)]">
        <Image src={before} alt={beforeAlt} fill sizes="(min-width:1024px) 42vw, 100vw" draggable={false} className="object-cover saturate-[.8]" />
        <div className="absolute inset-0 bg-black/15" />
      </div>

      <span className="label pointer-events-none absolute top-4 left-4 rounded-full bg-black/65 px-3 py-1.5 text-[10.5px] text-white backdrop-blur-sm">Înainte</span>
      <span className="label pointer-events-none absolute top-4 right-4 rounded-full bg-accent px-3 py-1.5 text-[10.5px] text-text">După</span>

      {/* mânerul */}
      <div className="pointer-events-none absolute inset-y-0 left-[var(--p)] w-0">
        <div className="absolute inset-y-0 -left-px w-[2px] bg-accent shadow-[0_0_18px_2px_rgba(244,180,0,.55)]" />
        <div className="absolute top-1/2 left-0 grid size-14 -translate-x-1/2 -translate-y-1/2 place-content-center rounded-full bg-accent text-text shadow-[0_10px_30px_-6px_rgba(0,0,0,.8),0_0_0_6px_rgba(244,180,0,.22)] transition-transform duration-300 group-active/ba:scale-110">
          <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current [stroke-width:2.4]" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>

      {/* pentru tastatură și cititoare de ecran */}
      <input
        ref={range}
        type="range" min={0} max={100} defaultValue={50}
        aria-label="Compară înainte și după montaj"
        onChange={(e) => { touched.current = true; set(Number(e.target.value)); }}
        className="absolute inset-x-4 bottom-3 h-6 cursor-ew-resize opacity-0 focus-visible:opacity-100"
      />
    </div>
  );
}
