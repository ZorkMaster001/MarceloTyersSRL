"use client";
/* `state` e un obiect mutabil citit de bucla 3D în fiecare cadru — mutația e intenționată. */
/* eslint-disable react-hooks/immutability */

import NextImage from "next/image";
import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { WheelState } from "./intro/WheelScene";

gsap.registerPlugin(ScrollTrigger);

const WheelScene = dynamic(() => import("./intro/WheelScene"), { ssr: false });

/* ---------------------------------------------------------------
   Intro în 4 timpi:
   0) încărcare: roata rulează pe loc sub logo (stratul ei stă peste preloader)
   1) gata: preloader-ul pleacă spre stânga, hero-ul vine din dreapta —
      ca și cum camera merge spre dreapta; roata se așază în hero
   2) hero = doar logo-ul Marcelo Tyres + roata. La scroll, roata
      și logo-ul ies prin dreapta
   3) apoi scroll-ul derulează videoul cadru cu cadru; la final logo-ul
      din video zboară în navbar
   Fără accelerare grafică sau dacă scena 3D cade: roată 2D, aceeași coregrafie.
   Reduced motion: fără intro, cu roata ca imagine fixă. Roata nu lipsește niciodată
   (verificat de scripts/verifica-roata.mjs).
---------------------------------------------------------------- */

const FRAMES = 150;
const HERO_OUT = 0.17; // până aici iese roata + logo-ul
const VID_START = 0.14;
const VID_END = 0.64; // videoul rulează până aici
const PASS_END = 0.87; // între VID_END și aici roata trece prin fața textului (~un ecran de scroll)
const NAV_AT = 0.9; // după text: navbar-ul primește logo-ul, wipe-ul și butoanele (reversibil)
const OUT_START = 0.93; // apoi textul urcă ușor, iar cadrul pleacă odată cu pagina
const TAG = "Partenerul de încredere pentru anvelope grele.";
const BG = "#141618";
const PAN_EASE = "power3.inOut"; // = curba preloader-ului (.65,0,.25,1)
const PAN_S = 1.3;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type Mode = "3d" | "2d" | "off";
function pickMode(): Mode {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
  try {
    // fără placă video, browserul randează 3D-ul pe procesor: încărcare de ~15 s și câteva cadre
    // pe secundă. Refuzăm varianta asta și folosim roata 2D, care merge fluid oriunde.
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return "2d";
    gl.getExtension("WEBGL_lose_context")?.loseContext(); // eliberăm contextul de probă
  } catch {
    return "2d";
  }
  return "3d";
}

/* Dacă bucata 3D nu se descarcă sau scena aruncă o eroare, trecem pe roata 2D
   (altfel cădea toată pagina și ecranul de încărcare rămânea blocat). */
class SceneGuard extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/* centrul roții 2D în hero: pe desktop în stânga, ca roata 3D; pe telefon sus, pe mijloc */
const hero2d = () => (innerWidth >= 1024 ? { cx: innerWidth * 0.26, cy: innerHeight * 0.52 } : { cx: innerWidth / 2, cy: innerHeight * 0.33 });

export default function HeroIntro() {
  const section = useRef<HTMLElement>(null);
  const pan = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const heroLogo = useRef<HTMLDivElement>(null);
  const heroShade = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  const tagWrap = useRef<HTMLDivElement>(null);
  const tagText = useRef<HTMLParagraphElement>(null);
  const w2exit = useRef<HTMLDivElement>(null);
  const w2pos = useRef<HTMLDivElement>(null);
  const w2roll = useRef<HTMLDivElement>(null);
  const w2img = useRef<HTMLImageElement>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [front, setFront] = useState(true); // stratul roții peste preloader
  const [wheelOn, setWheelOn] = useState(true);
  const [state] = useState<WheelState>(() => ({ intro: 0, roll: 0, fx: 1, dragYaw: 0, px: 0, py: 0, pass: 0, sx: 0, sxPass: -1 }));
  const sceneReady = useRef(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMode(pickMode()), []);
  const fallback = useCallback(() => setMode((m) => (m === "3d" ? "2d" : m)), []);

  /* ---------- încărcare cadre + derulare ---------- */
  useEffect(() => {
    if (!mode) return;
    const root = document.documentElement;
    if (mode === "off") {
      root.dataset.intro = "done";
      window.__mtFrames = 999;
      dispatchEvent(new CustomEvent("mt:frames", { detail: 999 }));
      return;
    }
    root.dataset.intro = "run";
    if (mode === "2d") sceneReady.current = true;

    const sec = section.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d", { alpha: false })!;
    const set = innerWidth < 820 ? "sm" : "lg";
    const imgs: (HTMLImageElement | null)[] = new Array(FRAMES).fill(null);
    let cw = 0, ch = 0, dpr = 1, lastIdx = -1, raf = 0, dirty = true, loaded = 0, p = 0;

    // preloader-ul așteaptă primele cadre și scena 3D
    const report = () => {
      const n = sceneReady.current ? loaded : Math.min(loaded, 30);
      window.__mtFrames = n;
      dispatchEvent(new CustomEvent("mt:frames", { detail: n }));
    };
    // roata trebuie să apuce să ruleze vizibil în ecranul de încărcare (~1 s) înainte de pan
    let sceneT = 0;
    const onScene = () => { sceneT = window.setTimeout(() => { sceneReady.current = true; report(); }, 1100); };
    addEventListener("mt:scene", onScene);

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      cw = cv.clientWidth;
      ch = cv.clientHeight;
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
      lastIdx = -1;
      dirty = true;
      if (mode === "2d" && window.__mtLoaded && w2pos.current) {
        const size = w2pos.current.offsetWidth, { cx, cy } = hero2d();
        gsap.set(w2pos.current, { x: cx - size / 2, y: cy - size / 2, scale: 1 });
      }
    };
    const nearest = (i: number) => {
      for (let d = 0; d < FRAMES; d++) {
        if (imgs[i - d]) return imgs[i - d];
        if (imgs[i + d]) return imgs[i + d];
      }
      return null;
    };

    const order = [0, FRAMES - 1, ...Array.from({ length: FRAMES - 2 }, (_, i) => i + 1)];
    let cancelled = false;
    // flux continuu: 8 descărcări în paralel, fiecare loc liber pornește imediat următorul cadru
    // (înainte: loturi de câte 6 care se așteptau între ele → cel mai lent cadru bloca tot lotul)
    let next = 0;
    const pump = () => {
      if (cancelled || next >= order.length) return;
      const i = order[next++];
      const im = new Image();
      im.decoding = "async";
      if (next <= 12) im.fetchPriority = "high"; // primele cadre: necesare pentru preloader
      im.onload = () => { imgs[i] = im; dirty = true; loaded++; report(); pump(); };
      im.onerror = () => { loaded++; report(); pump(); };
      im.src = `/intro/${set}/${String(i + 1).padStart(3, "0")}.webp`;
    };
    for (let k = 0; k < 8; k++) pump();

    const st = ScrollTrigger.create({
      trigger: sec,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => { p = s.progress; },
      onRefresh: (s) => { p = s.progress; },
    });
    p = st.progress; // trecerea 3D → 2D se poate întâmpla și cu pagina deja derulată

    /* --- după video: ecran negru, roata trece prin fața lui și dezvăluie textul ---
       Legat de scroll (nu cronometrat): roata există doar în porțiunea asta a scenei,
       la scroll rapid doar trece mai repede, la scroll înapoi se întoarce. */
    let wheelVisible: boolean | null = null;
    let lastMask = "";
    const showWheel = (v: boolean) => { if (v !== wheelVisible) { wheelVisible = v; setWheelOn(v); } };
    const mask = (px: number | null) => {
      const el = tagText.current;
      if (!el) return;
      const m = px === null ? "none" : `linear-gradient(90deg,#000 ${Math.round(px - 90)}px,transparent ${Math.round(px)}px)`;
      if (m === lastMask) return;
      lastMask = m;
      el.style.maskImage = m;
      el.style.webkitMaskImage = m;
    };
    // trecerea roții urmărește scroll-ul amortizat: la un swipe rapid roata tot rulează vizibil,
    // nu „sare” instant în poziția finală
    let curT = 0, lastT = performance.now();
    const passScene = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastT) / 1000);
      lastT = now;
      const tgt = clamp((p - VID_END - 0.01) / (PASS_END - VID_END - 0.01));
      // amortizare doar în zona trecerii; în afara ei (salt înapoi în video / după text)
      // starea e imediat cea corectă, ca roata să nu ruleze peste video
      const inZone = p > VID_END && p < PASS_END + 0.01;
      curT = inZone ? curT + (tgt - curT) * (1 - Math.exp(-dt * 5)) : tgt;
      if (Math.abs(tgt - curT) < 0.002) curT = tgt;
      const t = curT;
      const passing = t > 0 && t < 1;
      // stratul roții pornește puțin înainte de trecere, ca scena 3D să fie deja pregătită
      const near = p > VID_END - 0.03 && p < PASS_END + 0.005;
      if (dim.current) dim.current.style.opacity = String(smooth(VID_END - 0.02, VID_END + 0.01, p));
      state.pass = passing ? t * t * (3 - 2 * t) : 0;
      if (t <= 0) mask(-200);
      else if (t >= 1) mask(null);
      else {
        const el = tagText.current;
        let sx: number | null = state.pass * 1.2 - 0.1; // roata 2D: aceeași mișcare, calculată aici
        // 3D: folosim poziția roții doar dacă scena a calculat-o pentru trecerea de acum;
        // altfel (primul cadru, salt mare de scroll) textul așteaptă roata, nu apare înaintea ei
        if (mode === "3d") sx = Math.abs(state.sxPass - state.pass) < 0.04 ? state.sx : null;
        if (el && sx !== null) mask(sx * innerWidth - el.getBoundingClientRect().left + 40);
      }
      // roata 2D trece și ea prin fața textului (centrul pe mijlocul ecranului)
      if (mode === "2d" && passing && w2exit.current && w2roll.current && w2pos.current) {
        const size = w2pos.current.offsetWidth;
        const { cx, cy } = hero2d();
        const d = (state.pass * 1.2 - 0.1) * innerWidth - cx;
        w2exit.current.style.transform = `translate3d(${d}px,${innerHeight / 2 - cy}px,0)`;
        w2roll.current.style.transform = `rotate(${(d / (size / 2)) * (180 / Math.PI)}deg)`;
      }
      showWheel(p < HERO_OUT + 0.02 || near);
      return passing;
    };
    let inView = true;
    let lastS = -1, lastP = -1;
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      // în afara scenei roata nu are voie să apară
      if (!inView) { state.pass = 0; showWheel(false); }
    });
    io.observe(sec);
    const render = () => {
      raf = requestAnimationFrame(render);
      if (!inView) return;
      // cât trece roata, masca urmează poziția ei din scena 3D (actualizată la fiecare cadru)
      const passing = passScene(); // rulează la fiecare cadru (amortizarea are nevoie de timp)
      if (p === lastP && !dirty) return;
      lastP = p;

      /* --- roata + logo-ul hero ies prin dreapta --- */
      const out = clamp(p / HERO_OUT);
      state.roll = out;
      if (heroLogo.current) {
        const e = out * out;
        heroLogo.current.style.transform = `translate3d(${e * innerWidth * 0.75}px,0,0) rotate(${e * 4}deg)`;
        heroLogo.current.style.opacity = String(1 - smooth(0.55, 1, out));
      }
      if (heroShade.current) heroShade.current.style.opacity = String(1 - smooth(0.5, 1, out));
      if (!passing && w2exit.current && w2roll.current && w2pos.current) {
        const e = out * out;
        const size = w2pos.current.offsetWidth;
        const d = e * (innerWidth - hero2d().cx + size);
        w2exit.current.style.transform = `translate3d(${d}px,0,0)`;
        w2roll.current.style.transform = `rotate(${(d / (size / 2)) * (180 / Math.PI)}deg)`;
      }
      state.fx = passing ? 1 : 1 - smooth(0.75, 1, out);

      /* --- videoul, cadru cu cadru --- */
      const fp = clamp((p - VID_START) / (VID_END - VID_START));
      const idx = Math.round(fp * (FRAMES - 1));
      const img = imgs[idx] ?? nearest(idx);
      if (!img) return;
      const iw = img.naturalWidth, ih = img.naturalHeight;
      // desktop: mereu „cover” (fără micșorare la final); telefon (portret):
      // spre final imaginea se retrage puțin ca logo-ul din video să încapă
      const cover = Math.max(cw / iw, ch / ih);
      const contain = Math.min(cw / iw, ch / ih) * 1.08;
      const s = cw < ch ? lerp(cover, Math.min(cover, contain), smooth(0.6, 0.9, fp)) : cover;
      const dw = iw * s, dh = ih * s;
      const dx = (cw - dw) / 2, dy = (ch - dh) / 2;

      if (dirty || idx !== lastIdx || Math.abs(s - lastS) > 1e-4) {
        lastS = s;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = BG;
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, dx, dy, dw, dh);
        if (dy > 1) {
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

      /* --- final --- */
      const navDone = p >= NAV_AT;
      if (root.dataset.intro !== (navDone ? "done" : "run")) root.dataset.intro = navDone ? "done" : "run";
      // final: fără estompare în negru (rămânea o zonă goală mare). Textul urcă ușor și se
      // atenuează puțin, apoi tot cadrul pleacă în sus odată cu pagina și vine secțiunea următoare.
      const fade = smooth(OUT_START, 1, p);
      if (tagWrap.current) {
        tagWrap.current.style.opacity = String(1 - 0.35 * fade);
        tagWrap.current.style.transform = `translate3d(0,${(-fade * 36).toFixed(1)}px,0)`;
      }
    };

    resize();
    report();
    raf = requestAnimationFrame(render);
    addEventListener("resize", resize);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      st.kill();
      io.disconnect();
      removeEventListener("resize", resize);
      removeEventListener("mt:scene", onScene);
      clearTimeout(sceneT);
      root.dataset.intro = "done";
    };
  }, [mode, state]);

  /* ---------- trecerea din preloader în hero ---------- */
  useEffect(() => {
    if (!mode || mode === "off") return;
    const panEl = pan.current!;
    if (!window.__mtLoaded) gsap.set(panEl, { x: innerWidth });

    // roata 2D: rulează pe loc sub logo-ul din preloader
    let spin: gsap.core.Tween | null = null;
    if (mode === "2d" && !window.__mtLoaded) {
      const size = w2pos.current!.offsetWidth;
      gsap.set(w2pos.current, { x: innerWidth / 2 - size / 2, y: innerHeight * 0.6 - size / 2, scale: 0.55 });
      spin = gsap.to(w2img.current, { rotation: "+=360", duration: 0.9, ease: "none", repeat: -1 });
    }

    const go = () => {
      const tl = gsap.timeline({ onComplete: () => setFront(false) });
      tl.to(panEl, { x: 0, duration: PAN_S, ease: PAN_EASE }, 0);
      tl.to(state, { intro: 1, duration: PAN_S + 0.35, ease: "none" }, 0);
      tl.from("[data-hero-in]", { autoAlpha: 0, y: 18, duration: 0.9, stagger: 0.08, ease: "expo.out" }, PAN_S * 0.7);
      if (mode === "2d") {
        spin?.kill();
        const size = w2pos.current!.offsetWidth;
        const { cx, cy } = hero2d();
        tl.to(w2pos.current, { x: cx - size / 2, y: cy - size / 2, scale: 1, duration: PAN_S + 0.2, ease: "power3.out" }, 0);
        // rotația urmează distanța parcursă de „cameră”
        const turns = (innerWidth * 1.1) / (size / 2) * (180 / Math.PI);
        tl.to(w2img.current, { rotation: `+=${turns}`, duration: PAN_S + 0.2, ease: "power3.out" }, 0);
      }
    };
    if (window.__mtLoaded) {
      gsap.set(panEl, { x: 0 });
      state.intro = 1;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFront(false);
    } else addEventListener("mt:loaded", go, { once: true });
    return () => { removeEventListener("mt:loaded", go); spin?.kill(); };
  }, [mode, state]);

  /* ---------- interacțiune (desktop): drag pentru rotire, înclinare ---------- */
  useEffect(() => {
    if (mode !== "3d") return;
    const el = section.current!;
    let down = false, lastX = 0;
    const move = (e: PointerEvent) => {
      state.px = (e.clientX / innerWidth) * 2 - 1;
      state.py = (e.clientY / innerHeight) * 2 - 1;
      if (down) { state.dragYaw += (e.clientX - lastX) * 0.008; lastX = e.clientX; }
    };
    const grab = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("[data-wheel-hit]")) { down = true; lastX = e.clientX; }
    };
    const up = () => { down = false; gsap.to(state, { dragYaw: 0, duration: 1.6, ease: "power3.out" }); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", grab);
    addEventListener("pointerup", up);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", grab);
      removeEventListener("pointerup", up);
    };
  }, [mode, state]);

  // reduced motion: fără intro, doar un hero static (păstrează și H1-ul paginii)
  if (mode === "off")
    return (
      <section id="acasa" aria-label="Marcelo Tyres" className="relative grid min-h-[78svh] place-content-center place-items-center gap-10 bg-[#141618] px-6 pt-24 pb-16 text-center lg:grid-cols-[auto_auto] lg:gap-[7vw]">
        <NextImage src="/img/brand/wheel-3d.webp" alt="Roată de utilaj greu cu jantă galbenă" width={943} height={977} preload sizes="(min-width: 1024px) 32vw, 60vw" className="h-auto w-[min(280px,60vw)] lg:w-[min(480px,32vw)]" />
        <div>
        <h1 className="sr-only">Marcelo Tyres SRL: anvelope OTR, agricole și reșapare camion</h1>
        <NextImage src="/img/logo-lg.webp" alt="Sigla Marcelo Tyres" width={1100} height={400} preload sizes="(min-width: 605px) 520px, 86vw" className="mx-auto h-auto w-[min(520px,86vw)]" />
        <p className="label mt-6 text-white/70">Anvelope OTR · Agricole · Reșapare camion</p>
        </div>
      </section>
    );

  return (
    <section ref={section} id="acasa" aria-label="Intro Marcelo Tyres" className="relative h-[400svh] bg-[#141618] md:h-[500svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div ref={pan} className="absolute inset-0 will-change-transform">
          <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
          <div ref={dim} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,.5)_100%)]" />

          {/* hero: doar logo-ul și roata */}
          <div ref={heroShade} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_60%,rgba(10,11,12,.62)_0%,rgba(10,11,12,.9)_70%)]" />
          <div className="pointer-events-none absolute inset-x-6 top-[56%] lg:inset-x-auto lg:top-1/2 lg:right-[6%] lg:w-[min(600px,42vw)] lg:-translate-y-1/2">
          <div ref={heroLogo} className="will-change-transform">
            <h1 className="sr-only">Marcelo Tyres SRL: anvelope OTR, agricole și reșapare camion</h1>
            <NextImage data-hero-in src="/img/logo-lg.webp" alt="Sigla Marcelo Tyres" width={1100} height={400} preload sizes="(min-width: 1429px) 600px, (min-width: 1024px) 42vw, (min-width: 605px) 520px, 86vw" className="mx-auto h-auto w-[min(520px,86vw)] drop-shadow-[0_24px_50px_rgba(0,0,0,.85)] lg:w-full" />
            <p data-hero-in className="label mt-6 text-center text-white/70">Anvelope OTR · Agricole · Reșapare camion</p>
          </div>
          </div>

          {/* după video: doar textul, alb, pe negru; îl dezvăluie roata care trece peste el */}
          <div ref={tagWrap} className="pointer-events-none absolute inset-0 grid place-content-center px-6 text-center">
            <p
              ref={tagText}
              className="heading mx-auto max-w-[16ch] text-[clamp(36px,5.4vw,80px)] text-white"
              style={{ maskImage: "linear-gradient(90deg,#000 -290px,transparent -200px)", WebkitMaskImage: "linear-gradient(90deg,#000 -290px,transparent -200px)" }}
            >
              {TAG}
            </p>
          </div>
        </div>

        {mode === "3d" && (
          <div data-wheel-hit aria-hidden="true" className="absolute top-[24%] left-[8%] hidden h-[60%] w-[34%] cursor-grab lg:block active:cursor-grabbing" />
        )}
      </div>

      {/* stratul roții: peste preloader cât se încarcă, apoi sub navbar */}
      <div
        ref={layer}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{ zIndex: front ? 401 : 90, visibility: wheelOn ? "visible" : "hidden" }}
      >
        {mode === "3d" && (
          <SceneGuard onFail={fallback}>
            <WheelScene state={state} active={wheelOn} onReady={() => dispatchEvent(new Event("mt:scene"))} onFail={fallback} />
          </SceneGuard>
        )}
        {mode === "2d" && (
          <div ref={w2exit} className="absolute inset-0">
            <div ref={w2pos} className="absolute top-0 left-0 w-[min(46vw,210px)] will-change-transform lg:w-[min(31vw,56vh,440px)]">
              <div ref={w2roll}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={w2img} src="/img/brand/wheel-2d.webp" fetchPriority="high" alt="Roată de utilaj" aria-hidden="true" width={336} height={336} className="h-auto w-full drop-shadow-[0_26px_30px_rgba(0,0,0,.7)]" />
              </div>
            </div>
          </div>
        )}
      </div>

    </section>
  );
}
