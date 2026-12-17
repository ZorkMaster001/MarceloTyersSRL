"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLenis } from "lenis/react";
import { NAV, PHONE, PHONE_SHORT, waLink } from "@/lib/site";
import { PhoneIcon, WaIcon } from "./Icons";

const ease = [0.2, 0.75, 0.15, 1] as const;
const MLink = motion.create(Link);

const DESC: Record<string, string> = {
  "/servicii": "Vânzare, reșapare, service și montaj",
  "/anvelope-otr-agricole": "OTR, agricole și camion, noi și second hand",
  "/resapare-anvelope-camion": "Camion în toate dimensiunile și OTR",
  "/service-anvelope-otr": "Intervenții în carieră, șantier și fermă",
  "/anvelope-otr-second-hand": "Anvelope OTR și agricole second hand",
  "/contact": "Techirghiol și Abrud",
};
const MOBILE = [{ href: "/", label: "Acasă", desc: "Prima pagină" }, ...NAV.map((n) => ({ href: n.href as string, label: n.label as string, desc: DESC[n.href] ?? "" }))];

/* Navbar-ul stă în layout (nu se recreează la schimbarea paginii), așa că pastila
   tab-ului activ alunecă lin până la pagina nouă. Pe prima pagină apare după intro. */
export default function Header() {
  const path = usePathname();
  return path === "/admin" ? null : <PublicHeader />;
}

function PublicHeader() {
  const path = usePathname();
  const instant = path !== "/";
  const REVEAL = instant ? 0 : 0.75; // pe prima pagină butoanele apar după wipe-ul fundalului (1.1 s)
  const [solid, setSolid] = useState(instant);
  const [done, setDone] = useState(instant);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = NAV.some((n) => n.href === path) ? path : null;
  const lenis = useLenis();
  const show = done || open;

  useEffect(() => {
    let last = scrollY;
    let ticking = false;
    const update = () => {
      const y = scrollY;
      const introDone = document.documentElement.dataset.intro === "done";
      const hero = document.getElementById("acasa");
      const heroTop = hero ? hero.offsetTop + hero.offsetHeight - innerHeight : 0;
      setSolid(introDone && y > heroTop - 40);
      setDone(introDone);
      // bara se întinde și se lipește sus abia după ce s-a terminat derularea videoului
      setScrolled(introDone);
      if (!introDone || y < heroTop + 500 || y < last - 4) setHidden(false);
      else if (y > last + 6) setHidden(true);
      last = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    };
    addEventListener("scroll", onScroll, { passive: true });
    const mo = new MutationObserver(() => update());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-intro"] });
    update();
    return () => { removeEventListener("scroll", onScroll); mo.disconnect(); };
  }, []);

  // meniul de pe telefon se închide singur când se schimbă pagina
  const [menuPath, setMenuPath] = useState(path);
  if (menuPath !== path) { setMenuPath(path); setOpen(false); }

  useEffect(() => {
    if (open) lenis?.stop(); else lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, lenis]);

  return (
    <>
      <header
        data-nosnippet
        className={`fixed inset-x-0 top-0 z-[100] px-3 pt-3 transition-[transform,padding] duration-700 ease-out-expo ${hidden && !open ? "-translate-y-[130%] lg:translate-y-0" : ""} ${scrolled ? "lg:px-0 lg:pt-0" : "lg:pt-4"}`}
      >
        <div
          className={`relative mx-auto max-w-[1080px] overflow-hidden rounded-2xl shadow-[0_18px_40px_-18px_rgba(0,0,0,.75)] ring-1 ring-white/10 transition-[max-width,border-radius,background-color] duration-700 ease-out-expo ${
            scrolled ? "lg:max-w-[100vw] lg:rounded-none lg:bg-ink/35 lg:ring-white/[.06] lg:backdrop-blur-md" : ""
          }`}
        >
        {/* la scroll (PC): bara se întinde pe toată lățimea și devine translucidă */}
        <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${scrolled && !open ? "lg:opacity-[.62]" : ""}`}>
        {/* fundal 1: cât rulează videoul (neon roșu) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden bg-ink"
        >
          <div className="absolute inset-0 bg-[url(/img/brand/nav-video-bar-sm.webp)] bg-[length:100%_100%] bg-no-repeat lg:bg-[url(/img/brand/nav-video-bar.webp)]" />
          <div className="absolute inset-0 bg-black/15" />
        </div>

        {/* fundal 2: după intro (plăci metalice) — intră cu un wipe */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ clipPath: done || open ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
          transition={{ duration: 1.1, ease: [0.7, 0, 0.2, 1] }}
          className="absolute inset-0 overflow-hidden bg-ink"
        >
          <div className="absolute inset-0 bg-[url(/img/brand/nav-site-bar-sm.webp)] bg-[length:100%_100%] bg-no-repeat lg:bg-[url(/img/brand/nav-site-bar.webp)]" />
          <div className={`absolute inset-0 transition-colors duration-500 ${solid ? "bg-black/30" : "bg-black/10"}`} />
        </motion.div>
        </div>

        {/* scânteie roșie la schimbare */}
        {done && (
          <span
            key="spark"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-48 bg-gradient-to-r from-transparent via-brand-red to-white shadow-[0_0_14px_2px_rgba(255,59,48,.8)]"
            style={{ animation: "mt-spark 1.1s cubic-bezier(.7,0,.2,1) forwards" }}
          />
        )}

        <div className="relative mx-auto flex h-14 w-full max-w-[1080px] items-center gap-5 px-4 lg:h-[60px] lg:px-5">
          <Link href="/" aria-label="Marcelo Tyres SRL, acasă" className="shrink-0">
            <Image
              id="hdr-logo"
              src="/img/logo.webp"
              alt="Marcelo Tyres SRL"
              width={720}
              height={262}
              sizes="(min-width: 1024px) 122px, 104px"
              className="h-auto w-[104px] lg:w-[122px]"
            />
          </Link>

          {/* cât rulează intro-ul bara e goală; după wipe-ul fundalului apar butoanele, pe rând */}
          <nav aria-label="Meniu principal" aria-hidden={!show} className={`mx-auto hidden lg:block ${show ? "" : "pointer-events-none"}`}>
            <ul className="flex items-center gap-1.5">
              {NAV.map((n, i) => {
                const on = active === n.href;
                return (
                  <motion.li
                    key={n.href}
                    className="relative"
                    initial={false}
                    animate={show ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: -10, filter: "blur(4px)" }}
                    transition={{ duration: 0.5, delay: show ? REVEAL + i * 0.06 : 0, ease }}
                  >
                    <Link
                      href={n.href}
                      aria-current={on ? "page" : undefined}
                      className={`relative z-10 flex h-9 items-center rounded-lg px-3 text-[13.5px] font-semibold transition-[color,filter] duration-300 xl:px-3.5 ${on ? "text-text" : "bg-gradient-to-b from-[#3b3f45] to-[#1c1e22] text-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,.14),0_6px_14px_-6px_rgba(0,0,0,.8)] ring-1 ring-black/60 hover:brightness-125 hover:text-white"}`}
                    >
                      {n.label}
                    </Link>
                    {on && (
                      <motion.span
                        layoutId="nav-active"
                        transition={{ type: "spring", stiffness: 420, damping: 38 }}
                        className="absolute inset-0 rounded-lg bg-gradient-to-b from-[#ffc93a] to-[#dc9c00] shadow-[inset_0_1px_0_rgba(255,255,255,.45),0_8px_18px_-8px_rgba(244,180,0,.8)] ring-1 ring-black/40"
                      />
                    )}
                  </motion.li>
                );
              })}
            </ul>
          </nav>

          <motion.div
            className={`ml-auto flex items-center gap-5 lg:ml-0 ${show ? "" : "pointer-events-none"}`}
            aria-hidden={!show}
            initial={false}
            animate={show ? { opacity: 1, x: 0 } : { opacity: 0, x: 14 }}
            transition={{ duration: 0.55, delay: show ? REVEAL + NAV.length * 0.06 : 0, ease }}
          >
            {/* telefon: pastilă discretă, cu iconiță în cerc galben */}
            <a
              href={`tel:${PHONE}`}
              aria-label={`Sună la ${PHONE_SHORT}`}
              className="group hidden h-10 items-center gap-2.5 rounded-full bg-white/[.06] pr-4 pl-1 ring-1 ring-white/10 lg:pr-1 xl:pr-4 transition-colors hover:bg-white/[.1] md:flex"
            >
              <span className="grid size-8 place-content-center rounded-full bg-accent text-text transition-transform duration-300 group-hover:rotate-[-12deg]">
                <PhoneIcon className="size-[15px]" />
              </span>
              <span className="text-[13.5px] font-semibold tracking-wide text-white tabular-nums lg:hidden xl:inline">{PHONE_SHORT}</span>
            </a>
            {/* CTA: placă galbenă cu colțuri teșite, ca plăcile din fundal */}
            <a
              href="#oferta"
              className="group hidden h-10 items-center gap-2 bg-accent pr-4 pl-5 text-[12.5px] font-bold tracking-[.08em] text-text uppercase transition-colors [clip-path:polygon(10px_0,100%_0,100%_calc(100%-10px),calc(100%-10px)_100%,0_100%,0_10px)] hover:bg-accent-2 md:inline-flex"
            >
              Cere ofertă
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current [stroke-width:2.4] transition-transform duration-300 group-hover:translate-x-0.5"><path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mnav"
              aria-label={open ? "Închide meniul" : "Deschide meniul"}
              className="relative grid size-10 place-content-center rounded-lg hairline lg:hidden"
            >
              <span className={`absolute left-1/2 h-[2px] w-5 -translate-x-1/2 bg-white transition-all duration-300 ${open ? "top-1/2 rotate-45" : "top-[14px]"}`} />
              <span className={`absolute left-1/2 h-[2px] w-5 -translate-x-1/2 bg-white transition-all duration-300 ${open ? "opacity-0" : "top-1/2 -translate-y-1/2"}`} />
              <span className={`absolute left-1/2 h-[2px] w-5 -translate-x-1/2 bg-white transition-all duration-300 ${open ? "top-1/2 -rotate-45" : "bottom-[13px]"}`} />
            </button>
          </motion.div>
        </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mnav"
            role="dialog"
            aria-modal="true"
            aria-label="Meniu"
            // se deschide ca un cerc care pornește din butonul ☰ (dreapta sus) și se închide înapoi în el
            initial={{ clipPath: "circle(0px at calc(100% - 38px) 40px)" }}
            animate={{ clipPath: "circle(150vmax at calc(100% - 38px) 40px)" }}
            exit={{ clipPath: "circle(0px at calc(100% - 38px) 40px)", transition: { duration: 0.5, ease: [0.7, 0, 0.84, 0] } }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[99] overflow-y-auto overscroll-contain bg-ink pt-20 lg:hidden"
            data-lenis-prevent
          >
            {/* fundal: textura anvelopei + lumină caldă */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[url(/img/brand/textura.webp)] bg-cover bg-center opacity-[.12]" />
            <div aria-hidden="true" className="pointer-events-none fixed -top-20 -right-24 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(244,180,0,.22),transparent)]" />

            <div className="wrap relative flex min-h-full flex-col pt-4 pb-[calc(20px+env(safe-area-inset-bottom))]">
              <nav aria-label="Meniu mobil">
                <ul className="grid">
                  {MOBILE.map((n, i) => {
                    const on = path === n.href;
                    return (
                      <li key={n.href} className="overflow-hidden border-b border-white/[.07]">
                        <MLink
                          href={n.href}
                          onClick={() => setOpen(false)}
                          aria-current={on ? "page" : undefined}
                          initial={{ y: "105%", opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.18 + i * 0.055, duration: 0.6, ease }}
                          className="group relative flex items-center gap-4 py-3.5"
                        >
                          {on && <motion.span layoutId="mnav-on" className="absolute top-1/2 -left-[clamp(20px,4vw,48px)] h-8 w-1 -translate-y-1/2 rounded-r bg-accent" />}
                          <span className={`w-7 shrink-0 font-mono text-[12px] tabular-nums ${on ? "text-accent" : "text-white/35"}`}>{String(i + 1).padStart(2, "0")}</span>
                          <span className="min-w-0 flex-1">
                            <span className={`heading block text-[30px] leading-none transition-colors ${on ? "text-accent" : "text-white group-active:text-accent"}`}>{n.label}</span>
                            {n.desc && <span className="mt-1.5 block truncate text-[13px] text-mute">{n.desc}</span>}
                          </span>
                          <svg viewBox="0 0 24 24" className={`size-5 shrink-0 fill-none stroke-current [stroke-width:2] transition-transform duration-300 group-active:translate-x-1 ${on ? "text-accent" : "text-white/40"}`} aria-hidden="true">
                            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </MLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 + MOBILE.length * 0.055 + 0.05, duration: 0.6, ease }}
                className="mt-auto pt-8"
              >
                <p className="label text-[11px] text-white/45">Vorbește direct cu un specialist</p>
                <a href={`tel:${PHONE}`} className="heading mt-2 block text-[34px] leading-none text-white">{PHONE_SHORT}</a>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <a href={`tel:${PHONE}`} className="btn btn-primary whitespace-nowrap px-4"><PhoneIcon className="size-4" /> Sună acum</a>
                  <a href={waLink("Bună ziua! Aș dori o ofertă pentru anvelope.")} target="_blank" rel="noopener" className="btn whitespace-nowrap bg-wa px-4 text-white"><WaIcon className="size-4" /> WhatsApp</a>
                </div>
                <a href="#oferta" onClick={() => setOpen(false)} className="btn mt-2 w-full bg-white/[.07] text-white ring-1 ring-white/10">
                  Solicită ofertă scrisă
                </a>
                <p className="mt-5 text-center text-[12.5px] text-white/45">Techirghiol · Abrud · Livrare în toată țara</p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
