"use client";

import { track } from "@/lib/traffic";
import { normalizePhone } from "@/lib/desk/model";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PhoneIcon, WaIcon } from "./Icons";
import { PHONE, PHONE_SHORT, SERVICE_OPTIONS, waLink } from "@/lib/site";

/* ---------------------------------------------------------------
   Cerere de ofertă ca o fișă de comandă, în 3 pași:
   1) serviciul (plăci cu iconițe)  2) anvelopa (dimensiune, bucăți)
   3) contactul + rezumat → mesaj WhatsApp gata completat
---------------------------------------------------------------- */

type Svc = (typeof SERVICE_OPTIONS)[number];
const ICONS: Record<Svc, string> = {
  "Anvelope OTR / agricole": "ic-anv-otr",
  "Anvelope OTR second hand": "ic-utilaj",
  "Anvelope camion": "ic-camion",
  "Reșapare camion": "ic-anv-camion",
  "Reșapare / service OTR": "ic-resapare",
  "Reparație anvelopă": "ic-garantie",
};
const SIZES = ["23.5R25", "20.5R25", "17.5R25", "315/80 R22.5", "385/65 R22.5", "12.5/80-18"];
const TITLES = ["Ce te interesează?", "Despre anvelopă", "Unde te sunăm?"] as const;
const ease = [0.2, 0.75, 0.15, 1] as const;

const input =
  "w-full rounded-xl bg-white px-4 py-3.5 text-[15.5px] text-text ring-1 ring-black/10 transition placeholder:text-black/30 hover:ring-black/20 focus:ring-2 focus:ring-text focus:outline-none aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-brand-red";
const lbl = "mb-2 block text-[13px] font-semibold text-text/70";

export default function OfferForm() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [svc, setSvc] = useState<Svc | null>(null);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  const [name, setName] = useState("");
  const [tel, setTel] = useState("");
  const [err, setErr] = useState(false);
  const trap = useRef<HTMLInputElement>(null);

  const go = (n: number) => { setDir(n > step ? 1 : -1); setStep(n); };

  // butoanele din site cu data-svc preselectează serviciul și sar la pasul 2
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-svc]");
      const v = el?.dataset.svc as Svc | undefined;
      if (v && v in ICONS) { setSvc(v); setDir(1); setStep(1); }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const pick = (o: Svc) => {
    setSvc(o);
    setTimeout(() => go(1), reduce ? 0 : 260);
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !normalizePhone(tel)) { setErr(true); return; }
    setErr(false);
    const lines = [
      "Bună ziua! Aș dori o ofertă.",
      `Nume: ${name.trim()}`,
      `Telefon: ${tel.trim()}`,
      svc && `Serviciu: ${svc}`,
      size.trim() && `Dimensiune: ${size.trim()}`,
      `Bucăți: ${qty}`,
      msg.trim() && `Detalii: ${msg.trim()}`,
    ].filter(Boolean);
    track("whatsapp");
    // cererea ajunge și direct la firmă: dacă omul nu mai apasă „trimite” în WhatsApp, nu se pierde
    void fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone: tel, service: svc, size, qty, note: msg, website: trap.current?.value }),
      keepalive: true,
      credentials: "omit",
    }).catch(() => {});
    window.open(waLink(lines.join("\n")), "_blank", "noopener");
  };

  const slide = {
    initial: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * 36 }),
    animate: { opacity: 1, x: 0 },
    exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * -36 }),
  };

  return (
    <form
      onSubmit={send}
      noValidate
      className="relative overflow-hidden rounded-[22px] bg-paper text-text shadow-[0_60px_120px_-40px_rgba(0,0,0,.9),0_0_0_1px_rgba(255,255,255,.06)]"
    >
      {/* antet: titlu + progres */}
      <div className="bg-text px-[clamp(20px,3vw,30px)] pt-5 pb-4 text-white">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-content-center overflow-hidden rounded-full bg-[#0b0c0d] ring-2 ring-accent/80">
              <Image src="/img/brand/mt-dark.webp" alt="Monograma Marcelo Tyres" aria-hidden="true" sizes="40px" width={192} height={192} className="size-full object-cover" />
            </span>
            <span className="leading-tight">
              <span className="block text-[15.5px] font-semibold">Cerere de ofertă</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-white/60">
                <span className="size-1.5 rounded-full bg-wa" /> Răspundem de obicei în aceeași zi
              </span>
            </span>
          </div>
          <span className="shrink-0 text-[12.5px] font-semibold text-white/50 tabular-nums">
            <span className="text-accent">{step + 1}</span> / 3
          </span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-1 overflow-hidden rounded-full bg-white/12">
              <motion.span
                className="block h-full origin-left rounded-full bg-accent"
                initial={false}
                animate={{ scaleX: i <= step ? 1 : 0 }}
                transition={{ duration: 0.5, ease }}
              />
            </span>
          ))}
        </div>
      </div>

      <div className="relative min-h-[430px] px-[clamp(20px,3vw,30px)] pt-6 pb-[clamp(20px,3vw,30px)] sm:min-h-[400px]">
        <h3 className="heading text-[22px] sm:text-[24px]" aria-live="polite">{TITLES[step]}</h3>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            variants={slide}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.32, ease }}
            className="mt-5"
          >
            {/* ---------- pasul 1: serviciul ---------- */}
            {step === 0 && (
              <fieldset>
                <legend className="sr-only">Alege serviciul</legend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {SERVICE_OPTIONS.map((o) => {
                    const on = svc === o;
                    return (
                      <label key={o} className="group relative cursor-pointer">
                        <input type="radio" name="svc" value={o} checked={on} onChange={() => pick(o)} className="peer sr-only" />
                        <span className="flex h-full flex-col items-center rounded-2xl bg-white px-2 pt-3 pb-3.5 text-center ring-1 ring-black/[.07] transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_14px_30px_-18px_rgba(0,0,0,.45)] peer-checked:ring-2 peer-checked:ring-text peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
                          <Image src={`/img/brand/${ICONS[o]}.webp`} alt={o} aria-hidden="true" sizes="(min-width: 640px) 57px, 52px" width={240} height={270} className="h-[58px] w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:h-[64px]" />
                          <span className="mt-2 text-[13px] leading-snug font-semibold">{o}</span>
                        </span>
                        <span aria-hidden="true" className={`absolute top-2 right-2 grid size-5 place-content-center rounded-full bg-accent transition ${on ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}>
                          <svg viewBox="0 0 12 12" className="size-3 fill-none stroke-text [stroke-width:2.2]"><path d="M2.5 6.2l2.3 2.3 4.7-5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* ---------- pasul 2: anvelopa ---------- */}
            {step === 1 && (
              <div className="grid gap-5">
                <div>
                  <label htmlFor="of-dim" className={lbl}>Dimensiunea <span className="font-normal text-text/40">(scrisă pe flancul anvelopei)</span></label>
                  <input id="of-dim" value={size} onChange={(e) => setSize(e.target.value)} autoComplete="off" placeholder="ex. 23.5R25" className={input} />
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSize(s)}
                        className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold tabular-nums transition ${size === s ? "bg-text text-white" : "bg-black/[.05] text-text/70 hover:bg-black/10"}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl bg-white px-4 py-3 ring-1 ring-black/[.07]">
                  <span className="text-[14.5px] font-semibold">Câte bucăți?</span>
                  <span className="flex items-center gap-1">
                    <button type="button" aria-label="Mai puține" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-9 place-content-center rounded-lg bg-black/[.05] text-[18px] font-semibold transition hover:bg-black/10">−</button>
                    <span className="w-10 text-center text-[17px] font-bold tabular-nums" aria-live="polite">{qty}</span>
                    <button type="button" aria-label="Mai multe" onClick={() => setQty((q) => Math.min(99, q + 1))} className="grid size-9 place-content-center rounded-lg bg-text text-[18px] font-semibold text-white transition hover:bg-[#262b30]">+</button>
                  </span>
                </div>

                <div>
                  <label htmlFor="of-msg" className={lbl}>Detalii <span className="font-normal text-text/40">(opțional)</span></label>
                  <textarea id="of-msg" value={msg} onChange={(e) => setMsg(e.target.value)} rows={2} placeholder="Ce utilaj, unde livrăm, cât de urgent…" className={`${input} resize-none`} />
                </div>
              </div>
            )}

            {/* ---------- pasul 3: contact + rezumat ---------- */}
            {step === 2 && (
              <div className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="of-nume" className={lbl}>Nume / firmă</label>
                    <input id="of-nume" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={(err && !name.trim()) || undefined} placeholder="Ion Popescu" className={input} />
                  </div>
                  <div>
                    <label htmlFor="of-tel" className={lbl}>Telefon</label>
                    <input id="of-tel" value={tel} onChange={(e) => setTel(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" aria-invalid={(err && !normalizePhone(tel)) || undefined} placeholder="07xx xxx xxx" className={input} />
                  </div>
                </div>

                <div className="rounded-xl bg-white p-4 ring-1 ring-black/[.07]">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold tracking-[.1em] text-text/45 uppercase">Rezumat</span>
                    <button type="button" onClick={() => go(0)} className="text-[12.5px] font-semibold text-text/60 underline-offset-2 hover:text-text hover:underline">Modifică</button>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    {svc && <Image src={`/img/brand/${ICONS[svc]}.webp`} alt={svc} aria-hidden="true" sizes="40px" width={240} height={270} className="h-11 w-auto object-contain" />}
                    <div className="min-w-0 leading-snug">
                      <p className="text-[15px] font-semibold">{svc ?? "Serviciu neales"}</p>
                      <p className="text-[13.5px] text-gray">
                        {size.trim() ? size.trim() : "Dimensiune nespecificată"} · {qty} {qty === 1 ? "bucată" : "bucăți"}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-[12.5px] leading-relaxed text-text/60">
                  Păstrăm cererea ca să te putem contacta pentru ofertă.{" "}
                  <Link href="/confidentialitate" className="underline underline-offset-2 hover:text-text">Cum folosim datele</Link>
                </p>
                <input ref={trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />

                {err && (
                  <p role="alert" className="rounded-lg bg-brand-red/10 px-3.5 py-2.5 text-[13.5px] font-medium text-brand-red">
                    Completează numele și un număr de telefon valid, te rugăm.
                  </p>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* navigare între pași */}
      <div className="flex items-center gap-3 border-t border-black/[.06] bg-paper-2/60 px-[clamp(20px,3vw,30px)] py-4">
        {step > 0 ? (
          <button type="button" onClick={() => go(step - 1)} className="flex h-12 items-center gap-1.5 rounded-xl px-4 text-[14.5px] font-semibold text-text/70 transition hover:bg-black/[.05] hover:text-text">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current [stroke-width:2.2]"><path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Înapoi
          </button>
        ) : (
          <a href={`tel:${PHONE}`} className="flex h-12 items-center gap-2 rounded-xl px-3 text-[14px] font-semibold text-text/70 transition hover:bg-black/[.05] hover:text-text">
            <PhoneIcon className="size-4" /> {PHONE_SHORT}
          </a>
        )}

        {step < 2 ? (
          <button
            type="button"
            onClick={() => go(step + 1)}
            disabled={step === 0 && !svc}
            className="ml-auto flex h-12 items-center gap-2 rounded-xl bg-text px-6 text-[15px] font-semibold text-white transition hover:bg-[#262b30] disabled:cursor-not-allowed disabled:opacity-35"
          >
            Continuă
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current [stroke-width:2.2]"><path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        ) : (
          <button type="submit" className="ml-auto flex h-12 items-center gap-2 rounded-xl bg-wa px-5 text-[15px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(31,174,84,.8)] transition hover:brightness-110 sm:px-6">
            <WaIcon className="size-5" /> <span className="whitespace-nowrap"><span className="sm:hidden">Trimite</span><span className="hidden sm:inline">Trimite pe WhatsApp</span></span>
          </button>
        )}
      </div>
    </form>
  );
}
