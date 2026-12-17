"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PHONE, PHONE_SHORT, waLink } from "@/lib/site";
import { PhoneIcon, WaIcon } from "./Icons";

const ease = [0.2, 0.75, 0.15, 1] as const;

const SHORTCUTS = [
  {
    href: "#oferta", title: "Cerere ofertă", sub: "Formular în 3 pași",
    icon: (
      <svg viewBox="0 0 24 24" className="size-[18px] fill-none stroke-current [stroke-width:2]" aria-hidden="true">
        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h5" />
      </svg>
    ),
  },
  {
    href: "/contact", title: "Unde suntem", sub: "Techirghiol · Abrud",
    icon: (
      <svg viewBox="0 0 24 24" className="size-[18px] fill-none stroke-current [stroke-width:2]" aria-hidden="true">
        <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
      </svg>
    ),
  },
];

export default function ContactFab() {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<"off" | "typing" | "on">("off");
  const [unread, setUnread] = useState(false);
  const shownOnce = useRef(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => {
      const hero = document.getElementById("acasa");
      const done = document.documentElement.dataset.intro === "done";
      // prima pagină: după intro; celelalte pagini: după primul ecran
      setVisible(done && (hero ? scrollY > hero.offsetTop + hero.offsetHeight - innerHeight * 1.3 : scrollY > innerHeight * 0.4));
    };
    addEventListener("scroll", on, { passive: true });
    const mo = new MutationObserver(() => on());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-intro"] });
    on();
    return () => { removeEventListener("scroll", on); mo.disconnect(); };
  }, []);

  // mesaj de întâmpinare, ca într-un chat: la fiecare vizită, după ce apare butonul.
  // Nu mai apare doar dacă vizitatorul l-a închis explicit în sesiunea curentă.
  useEffect(() => {
    if (!visible || shownOnce.current || sessionStorage.getItem("mt-msg-closed")) return;
    shownOnce.current = true;
    const t1 = setTimeout(() => { setMsg("typing"); setUnread(true); }, 1800);
    const t2 = setTimeout(() => setMsg((m) => (m === "typing" ? "on" : m)), 3300);
    const t3 = setTimeout(() => setMsg((m) => (m === "on" ? "off" : m)), 18000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); shownOnce.current = false; };
  }, [visible]);

  const toggle = () => { setMsg("off"); setUnread(false); setOpen((o) => !o); };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("pointerdown", onDown);
    addEventListener("keydown", onKey);
    return () => { removeEventListener("pointerdown", onDown); removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div
      ref={root}
      data-nosnippet
      className={`fixed right-[max(16px,env(safe-area-inset-right))] bottom-[calc(16px+env(safe-area-inset-bottom))] z-[95] flex flex-col items-end gap-3 transition-[translate,opacity] duration-500 ease-out-expo md:right-6 md:bottom-6 ${
        // fără translate când e vizibil: altfel panoul fixed de pe telefon s-ar poziționa față de buton
        visible || open ? "opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <AnimatePresence>
        {open && (
          <>
            {/* telefon: fundal estompat în spatele panoului de jos */}
            <motion.button
              type="button"
              aria-label="Închide"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 -z-10 bg-black/55 backdrop-blur-[2px] md:hidden"
            />
            <motion.div
              id="contact-panel"
              role="dialog"
              aria-label="Contact rapid"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ duration: 0.4, ease }}
              className="fixed inset-x-0 bottom-0 overflow-hidden rounded-t-[26px] bg-paper pb-[env(safe-area-inset-bottom)] text-text shadow-[0_-20px_60px_-20px_rgba(0,0,0,.6)] md:static md:w-[360px] md:rounded-[22px] md:pb-0 md:shadow-[0_40px_80px_-30px_rgba(0,0,0,.75),0_0_0_1px_rgba(0,0,0,.06)]"
            >
              {/* antet închis */}
              <div className="relative bg-text px-5 pt-3 pb-5 text-white md:pt-5">
                <span aria-hidden="true" className="mx-auto mb-4 block h-1 w-10 rounded-full bg-white/25 md:hidden" />
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="grid size-12 shrink-0 place-content-center overflow-hidden rounded-full bg-[#0b0c0d] ring-2 ring-accent/80">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/img/brand/mt-dark.webp" alt="Monograma Marcelo Tyres" aria-hidden="true" className="size-full object-cover" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <p className="text-[16px] font-semibold">Marcelo Tyres</p>
                    <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-white/60">
                      <span className="relative flex size-2">
                        <span className="absolute inset-0 animate-ping rounded-full bg-wa/60" />
                        <span className="relative size-2 rounded-full bg-wa" />
                      </span>
                      Vorbești direct cu un specialist
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Închide"
                    className="ml-auto grid size-9 shrink-0 place-content-center rounded-full bg-white/10 transition hover:bg-white/20"
                  >
                    <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current [stroke-width:2.4] [stroke-linecap:round]"><path d="M6 6l12 12M18 6 6 18" /></svg>
                  </button>
                </div>
              </div>

              <div className="grid gap-2.5 p-4">
                <p className="px-1 text-[12px] font-bold tracking-[.1em] text-text/45 uppercase">Cum vrei să ne contactezi?</p>

                <motion.a
                  href={`tel:${PHONE}`}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08, duration: 0.35, ease }}
                  className="group flex items-center gap-3.5 rounded-2xl bg-accent p-3.5 transition hover:bg-accent-2 active:scale-[.99]"
                >
                  <span className="grid size-11 shrink-0 place-content-center rounded-xl bg-text text-accent"><PhoneIcon className="size-5" /></span>
                  <span className="leading-tight">
                    <span className="block text-[12.5px] font-semibold text-text/70">Sună acum</span>
                    <span className="mt-0.5 block text-[19px] font-bold tracking-tight tabular-nums">{PHONE_SHORT}</span>
                  </span>
                  <Arrow />
                </motion.a>

                <motion.a
                  href={waLink("Bună ziua! Aș dori informații despre anvelope.")}
                  target="_blank"
                  rel="noopener"
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.13, duration: 0.35, ease }}
                  className="group flex items-center gap-3.5 rounded-2xl bg-wa p-3.5 text-white transition hover:brightness-110 active:scale-[.99]"
                >
                  <span className="grid size-11 shrink-0 place-content-center rounded-xl bg-white/15"><WaIcon className="size-5" /></span>
                  <span className="leading-tight">
                    <span className="block text-[12.5px] font-semibold text-white/80">Scrie-ne pe</span>
                    <span className="mt-0.5 block text-[19px] font-bold tracking-tight">WhatsApp</span>
                  </span>
                  <Arrow />
                </motion.a>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18, duration: 0.35, ease }}
                  className="grid grid-cols-2 gap-2.5"
                >
                  {SHORTCUTS.map((s) => (
                    <a
                      key={s.href}
                      href={s.href}
                      onClick={() => setOpen(false)}
                      className="flex flex-col gap-2 rounded-2xl bg-white p-3.5 ring-1 ring-black/[.06] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(0,0,0,.4)]"
                    >
                      <span className="grid size-9 place-content-center rounded-lg bg-text text-accent">{s.icon}</span>
                      <span className="leading-tight">
                        <span className="block text-[14px] font-semibold">{s.title}</span>
                        <span className="mt-0.5 block text-[12px] text-gray">{s.sub}</span>
                      </span>
                    </a>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {msg !== "off" && !open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.4, ease }}
            style={{ transformOrigin: "bottom right" }}
            className="relative mr-1 w-[min(290px,calc(100vw-40px))]"
          >
            <button
              type="button"
              onClick={toggle}
              className="flex w-full items-start gap-3 rounded-2xl rounded-br-md bg-white p-3.5 pr-9 text-left text-text shadow-[0_24px_60px_-18px_rgba(0,0,0,.55)]"
            >
              <span aria-hidden="true" className="mt-0.5 grid size-10 shrink-0 place-content-center overflow-hidden rounded-full bg-[#0b0c0d] ring-2 ring-accent/70">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/brand/mt-dark.webp" alt="Monograma Marcelo Tyres" aria-hidden="true" className="size-full object-cover" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-[13px] font-semibold">
                  Marcelo Tyres <span className="size-1.5 rounded-full bg-wa" />
                </span>
                {msg === "typing" ? (
                  <span className="mt-2 flex gap-1" aria-label="scrie…">
                    {[0, 1, 2].map((d) => (
                      <motion.span key={d} className="size-1.5 rounded-full bg-gray"
                        animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }} />
                    ))}
                  </span>
                ) : (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-0.5 block text-[14.5px] leading-snug text-[#30353a]">
                    Bună ziua! Ai nevoie de o anvelopă sau de o ofertă? Suntem aici.
                  </motion.span>
                )}
              </span>
            </button>
            <button
              type="button"
              onClick={() => { setMsg("off"); sessionStorage.setItem("mt-msg-closed", "1"); }}
              aria-label="Închide mesajul"
              className="absolute top-2 right-2 grid size-7 place-content-center rounded-full text-gray transition hover:bg-paper-2 hover:text-text"
            >
              <svg viewBox="0 0 24 24" className="size-3.5 fill-none stroke-current [stroke-width:2.6] [stroke-linecap:round]"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* butonul: doar iconița anvelopă-telefon, fără fundal */}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="contact-panel"
        aria-label={open ? "Închide contactul rapid" : "Deschide contactul rapid"}
        className={`group relative grid size-[76px] place-content-center transition-transform duration-300 ease-out-expo hover:scale-105 active:scale-95 md:size-[84px] ${open ? "max-md:hidden" : ""}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.svg
              key="x"
              viewBox="0 0 24 24"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="size-[52px] rounded-full bg-text p-3.5 fill-none stroke-white shadow-[0_14px_34px_-8px_rgba(0,0,0,.7)] [stroke-width:2.6] [stroke-linecap:round]"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </motion.svg>
          ) : (
            <motion.span key="c" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.3, ease }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/brand/contact.webp" alt="Telefon pentru contact" aria-hidden="true" className="size-[76px] object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,.6)] transition-transform duration-700 ease-out-expo group-hover:rotate-[-12deg] md:size-[84px]" />
            </motion.span>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {unread && !open && (
            <motion.span
              initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
              className="absolute top-1 right-1 grid size-5 place-content-center rounded-full bg-brand-red text-[11px] font-bold text-white ring-2 ring-ink"
            >
              1
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-auto size-5 shrink-0 fill-none stroke-current opacity-60 [stroke-width:2.2] transition group-hover:translate-x-0.5 group-hover:opacity-100">
    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
