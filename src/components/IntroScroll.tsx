"use client";

import { useEffect, useRef, useState } from "react";

/* ---------------------------------------------------------------
   Intro derulat la scroll:
   1) scroll-ul derulează videoul cadru cu cadru (canvas, 150 cadre)
   2) spre final imaginea se retrage (cover → contain) ca logo-ul
      din video să încapă și pe telefon
   3) logo-ul real (PNG transparent) se suprapune exact peste cel din video
   4) logo-ul zboară din mijloc în stânga-sus, în header (#hdr-logo)
---------------------------------------------------------------- */

const FRAMES = 150;
const VID_END = 0.66; // până aici rulează videoul
const LOGO_IN = 0.74; // logo-ul clar e complet vizibil
const FLY_START = 0.78;
const FLY_END = 0.97;
// poziția logo-ului în ultimul cadru al videoului (fracții din cadru)
const LOGO_BOX = { cx: 0.49, cy: 0.462, w: 0.68 };
const LOGO_RATIO = 720 / 262;
const BG = "#141618";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function IntroScroll() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fly = useRef<HTMLImageElement>(null);
  const tagline = useRef<HTMLDivElement>(null);
  const startLogo = useRef<HTMLDivElement>(null);
  const startShade = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  // logo-ul de start intră după ecranul de încărcare
  useEffect(() => {
    const go = () => setEntered(true);
    addEventListener("mt:loaded", go);
    const t = setTimeout(go, 9000);
    return () => { removeEventListener("mt:loaded", go); clearTimeout(t); };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.dataset.intro = "done";
      if (section.current) section.current.style.display = "none";
      return;
    }
    root.dataset.intro = "run";

    const sec = section.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d", { alpha: false })!;
    const flyEl = fly.current!;
    const set = innerWidth < 820 ? "sm" : "lg";
    const imgs: (HTMLImageElement | null)[] = new Array(FRAMES).fill(null);
    let cw = 0, ch = 0, dpr = 1, lastIdx = -1, raf = 0, dirty = true;

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      cw = cv.clientWidth;
      ch = cv.clientHeight;
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
      lastIdx = -1;
      dirty = true;
    };

    const nearest = (i: number) => {
      for (let d = 0; d < FRAMES; d++) {
        if (imgs[i - d]) return imgs[i - d];
        if (imgs[i + d]) return imgs[i + d];
      }
      return null;
    };

    // încărcare: primul cadru, ultimul, apoi restul în ordine
    const order = [0, FRAMES - 1, ...Array.from({ length: FRAMES - 2 }, (_, i) => i + 1)];
    let cancelled = false;
    let loaded = 0;
    (async () => {
      for (let k = 0; k < order.length && !cancelled; k += 6) {
        await Promise.all(
          order.slice(k, k + 6).map(
            (i) =>
              new Promise<void>((res) => {
                const im = new Image();
                im.decoding = "async";
                im.src = `/intro/${set}/${String(i + 1).padStart(3, "0")}.webp`;
                im.onload = () => {
                  imgs[i] = im; dirty = true; loaded++;
                  window.__mtFrames = loaded;
                  dispatchEvent(new CustomEvent("mt:frames", { detail: loaded }));
                  res();
                };
                im.onerror = () => { loaded++; window.__mtFrames = loaded; dispatchEvent(new CustomEvent("mt:frames", { detail: loaded })); res(); };
              }),
          ),
        );
      }
    })();

    const render = () => {
      raf = requestAnimationFrame(render);
      const r = sec.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = clamp(-r.top / total);
      const fp = clamp(p / VID_END);
      const idx = Math.round(fp * (FRAMES - 1));

      const img = imgs[idx] ?? nearest(idx);
      if (!img) return;
      const iw = img.naturalWidth, ih = img.naturalHeight;

      // cover → contain în ultima parte a videoului
      const cover = Math.max(cw / iw, ch / ih);
      const contain = Math.min(cw / iw, ch / ih) * (cw < ch ? 1.08 : 1);
      const s = lerp(cover, Math.min(cover, contain), smooth(0.55, 0.78, fp));
      const dw = iw * s, dh = ih * s;
      const dx = (cw - dw) / 2, dy = (ch - dh) / 2;

      if (dirty || idx !== lastIdx || fp > 0.5) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = BG;
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, dx, dy, dw, dh);
        if (dy > 1) {
          // îmbinare moale a marginilor pe telefon
          const fade = Math.min(140, dh * 0.25);
          let g = ctx.createLinearGradient(0, dy, 0, dy + fade);
          g.addColorStop(0, BG); g.addColorStop(1, "rgba(20,22,24,0)");
          ctx.fillStyle = g; ctx.fillRect(0, dy - 1, cw, fade);
          g = ctx.createLinearGradient(0, dy + dh, 0, dy + dh - fade);
          g.addColorStop(0, BG); g.addColorStop(1, "rgba(20,22,24,0)");
          ctx.fillStyle = g; ctx.fillRect(0, dy + dh - fade, cw, fade + 1);
        }
        lastIdx = idx;
        dirty = false;
      }

      // logo: poziția de start = logo-ul din video
      const sw = LOGO_BOX.w * dw;
      const sh = sw / LOGO_RATIO;
      const sx = dx + LOGO_BOX.cx * dw - sw / 2;
      const sy = dy + LOGO_BOX.cy * dh - sh / 2;
      const hdr = document.getElementById("hdr-logo");
      const e = hdr?.getBoundingClientRect();
      const t = easeInOut(clamp((p - FLY_START) / (FLY_END - FLY_START)));
      const x = e ? lerp(sx, e.left, t) : sx;
      const y = e ? lerp(sy, e.top, t) : sy;
      const w = e ? lerp(sw, e.width, t) : sw;

      const done = p >= FLY_END;
      if (root.dataset.intro !== (done ? "done" : "run")) root.dataset.intro = done ? "done" : "run";

      flyEl.style.width = `${sw}px`;
      flyEl.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${w / sw})`;
      flyEl.style.opacity = done ? "0" : String(smooth(VID_END - 0.03, LOGO_IN, p));
      flyEl.style.filter = `drop-shadow(0 ${lerp(24, 4, t)}px ${lerp(50, 14, t)}px rgba(0,0,0,.65))`;

      const away = smooth(FLY_START - 0.01, FLY_START + 0.07, p);
      cv.style.opacity = String(lerp(1, 0.14, away));
      cv.style.transform = `scale(${lerp(1, 1.08, away)})`;
      cv.style.filter = away > 0.01 ? `blur(${lerp(0, 10, away)}px)` : "";
      if (startLogo.current) {
        const o = smooth(0.003, 0.07, p);
        startLogo.current.style.opacity = String(1 - o);
        startLogo.current.style.transform = `translate3d(0, ${lerp(0, -40, o)}px, 0) scale(${lerp(1, 0.86, o)})`;
        startLogo.current.style.filter = o > 0.01 ? `blur(${o * 12}px)` : "";
        startLogo.current.style.visibility = o >= 1 ? "hidden" : "visible";
      }
      if (startShade.current) startShade.current.style.opacity = String(1 - smooth(0.003, 0.08, p));
      if (tagline.current) {
        const a = smooth(FLY_START + 0.06, FLY_END, p);
        tagline.current.style.opacity = String(a);
        tagline.current.style.transform = `translate3d(0, ${lerp(30, 0, a)}px, 0)`;
      }
    };

    resize();
    raf = requestAnimationFrame(render);
    addEventListener("resize", resize);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      root.dataset.intro = "done";
    };
  }, []);

  return (
    <section
      ref={section}
      aria-label="Intro Marcelo Tyres"
      className="relative h-[340svh] bg-[#141618] md:h-[460svh]"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,.5)_100%)]" />

        {/* logo-ul de start, peste primul cadru, până la primul scroll */}
        <div ref={startShade} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,11,12,.55)_0%,rgba(10,11,12,.82)_75%)]" />
        <div ref={startLogo} className="pointer-events-none absolute inset-0 grid place-content-center px-6 will-change-transform">
          <div
            className={`relative w-[min(640px,84vw)] transition-[opacity,transform,filter] duration-[1.4s] ease-out-expo ${
              entered ? "scale-100 opacity-100 blur-0" : "scale-110 opacity-0 blur-md"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/logo-lg.webp" alt="Marcelo Tyres SRL" className="h-auto w-full drop-shadow-[0_24px_50px_rgba(0,0,0,.85)]" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:url(/img/logo-lg.webp)] [mask-size:100%_100%]">
              <span className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent" style={{ animation: entered ? "mt-shine 3.2s 1s ease-in-out infinite" : undefined }} />
            </span>
          </div>
          <p
            className={`label mt-7 text-center text-white/70 transition-[opacity,transform] delay-500 duration-1000 ease-out-expo ${entered ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
          >
            Anvelope OTR · Agricole · Reșapare camion
          </p>
        </div>

        <div ref={tagline} className="pointer-events-none absolute inset-x-0 top-[44%] px-6 text-center opacity-0">
          <p className="label text-accent">Anvelope OTR · Agricole · Reșapare camion</p>
          <p className="heading mx-auto mt-4 max-w-[20ch] text-[clamp(28px,3.8vw,52px)] text-white">
            Partenerul de încredere pentru anvelope grele.
          </p>
        </div>
      </div>

      {/* logo-ul care zboară în header */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={fly}
        src="/img/logo.webp"
        alt="Sigla Marcelo Tyres"
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[120] h-auto origin-top-left opacity-0 will-change-transform"
      />
    </section>
  );
}
