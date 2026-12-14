"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { preload } from "react-dom";

/* ---------------------------------------------------------------
   Ecran de încărcare: fundal de brand, logo și bara de progres.
   Roata 3D a intro-ului rulează peste el (stratul ei e deasupra).
   La final ecranul pleacă spre stânga, iar hero-ul vine din dreapta.
---------------------------------------------------------------- */

const NEED = 36;
const MIN_MS = 350; // doar cât să nu „clipească”; restul așteaptă încărcarea reală
const MAX_MS = 8000;
const curtain = [0.65, 0, 0.25, 1] as const; // aceeași curbă ca pan-ul din hero

declare global {
  interface Window { __mtFrames?: number; __mtLoaded?: boolean }
}

function Bar({ barRef }: { barRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div className="mx-auto h-[3px] w-[min(320px,62vw)] overflow-hidden rounded-full bg-white/12">
      <div ref={barRef} className="h-full origin-left scale-x-[.04] rounded-full bg-gradient-to-r from-brand-red to-accent" />
    </div>
  );
}

export default function Preloader() {
  // primele lucruri pe care le cere browserul: fundalul și logo-ul ecranului de încărcare
  preload("/img/logo-lg.webp", { as: "image", fetchPriority: "high" });
  preload("/img/brand/loading-bg.webp?v=2", { as: "image", fetchPriority: "high", media: "(min-width: 768px)" });
  preload("/img/brand/loading-bg-sm.webp?v=2", { as: "image", fetchPriority: "high", media: "(max-width: 767px)" });
  const [show, setShow] = useState(true);
  const bar = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (show) lenis?.stop();
    else lenis?.start();
  }, [show, lenis]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = "hidden";
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    scrollTo(0, 0);

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = Math.min(1, (window.__mtFrames ?? 0) / NEED);
    let shown = 0;
    let raf = 0;
    const t0 = performance.now();
    let prev = t0;
    const onFrames = (e: Event) => { target = Math.min(1, (e as CustomEvent<number>).detail / NEED); };
    addEventListener("mt:frames", onFrames);

    const loop = () => {
      const now = performance.now();
      const el = now - t0;
      // timp real (nu limitat la 0.1 s): pe dispozitive care randează greu bara nu mai rămâne în urmă
      const dt = Math.min(0.5, (now - prev) / 1000);
      prev = now;
      const goal = reduce || el > MAX_MS ? 1 : target;
      shown += (goal - shown) * (1 - Math.exp(-dt * 9));
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.04, shown)})`;
      if (shown > 0.985 && el > (reduce ? 300 : MIN_MS)) {
        if (bar.current) bar.current.style.transform = "scaleX(1)";
        root.style.overflow = "";
        setShow(false);
        window.__mtLoaded = true;
        dispatchEvent(new Event("mt:loaded"));
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("mt:frames", onFrames);
      root.style.overflow = "";
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="preloader"
          role="status"
          aria-live="polite"
          aria-label="Se încarcă Marcelo Tyres"
          initial={false}
          exit={{ x: "-100%" }}
          transition={{ duration: 1.3, ease: curtain }}
          className="fixed inset-0 z-[400] overflow-hidden bg-ink"
        >
          <motion.div
            aria-hidden="true"
            className="absolute inset-0"
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 7, ease: "easeOut" }}
          >
            <picture>
              <source media="(max-width: 767px)" srcSet="/img/brand/loading-bg-sm.webp?v=2" />
              { }
              <img src="/img/brand/loading-bg.webp?v=2" alt="Anvelope pentru utilaje grele" aria-hidden="true" fetchPriority="high" className="h-full w-full object-cover object-[50%_60%]" />
            </picture>
          </motion.div>
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,13,15,.55)_0%,rgba(12,13,15,.12)_45%,rgba(12,13,15,.4)_100%)]" />

          {/* logo sus; roata 3D rulează dedesubt (alt strat), bara jos */}
          <motion.div
            className="absolute top-[max(9%,64px)] left-1/2 w-[min(500px,78vw,72vh)] -translate-x-1/2"
            initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.9, ease: [0.2, 0.75, 0.15, 1] }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/logo-lg.webp" alt="Marcelo Tyres SRL" className="h-auto w-full drop-shadow-[0_20px_40px_rgba(0,0,0,.8)]" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:url(/img/logo-lg.webp)] [mask-size:100%_100%]"
            >
              <span className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent" style={{ animation: "mt-shine 2.6s 0.8s ease-in-out infinite" }} />
            </span>
          </motion.div>

          <motion.div
            className="absolute inset-x-0 top-[84%]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.2, 0.75, 0.15, 1] }}
          >
            <Bar barRef={bar} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
