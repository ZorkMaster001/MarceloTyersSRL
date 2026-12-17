"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const KEY = "mt-cookie-ok";

/* Nota despre cookie-uri: apare la prima vizită, după intro, și dispare definitiv la „Accept”.
   Site-ul nu pune cookie-uri; în browser se reține doar că nota a fost închisă. */
export default function CookieNote() {
  const path = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    try { if (localStorage.getItem(KEY)) return; } catch { return; }
    const on = () => setShow(document.documentElement.dataset.intro === "done");
    const mo = new MutationObserver(on);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-intro"] });
    on();
    return () => mo.disconnect();
  }, []);

  if (!show || path === "/admin") return null;

  const close = () => {
    try { localStorage.setItem(KEY, "1"); } catch {}
    setShow(false);
  };

  return (
    <aside
      aria-label="Cookie-uri"
      data-nosnippet
      className="cookie-note fixed inset-x-3 bottom-[calc(88px+env(safe-area-inset-bottom))] z-[94] flex items-center gap-3.5 rounded-2xl bg-ink-2/95 p-3.5 text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,.85)] ring-1 ring-white/10 backdrop-blur-md sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[430px] sm:gap-4 sm:p-4"
    >
      <Image src="/img/brand/cookie.webp" alt="" sizes="84px" width={599} height={640} className="h-auto w-[64px] shrink-0 drop-shadow-[0_10px_18px_rgba(0,0,0,.6)] sm:w-[84px]" />
      <div className="min-w-0">
        <p className="text-[15px] font-semibold">Fără cookie-uri de urmărire</p>
        <p className="mt-1 text-[13.5px] leading-snug text-white/70">
          Nu folosim cookie-uri de reclamă și nu te urmărim. Numărăm doar vizitele, anonim.
        </p>
        <div className="mt-3 flex items-center gap-4">
          <button type="button" onClick={close} className="rounded-lg bg-accent px-4 py-2 text-[13.5px] font-bold text-text transition-colors hover:bg-accent-2">
            Accept
          </button>
          <Link href="/confidentialitate" className="text-[13.5px] text-white/70 underline underline-offset-4 hover:text-white">
            Detalii
          </Link>
        </div>
      </div>
    </aside>
  );
}
