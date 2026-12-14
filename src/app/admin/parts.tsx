"use client";
import Image from "next/image";
import type { ReactNode } from "react";
import type { Contact, Order, Stage } from "@/lib/desk/model";

export class ApiError extends Error {
  constructor(
    public status: number,
    public data: Record<string, unknown> = {},
  ) {
    super(String(status));
  }
}
export async function api<T = Record<string, unknown>>(
  action: string,
  params: object = {},
): Promise<T> {
  const response = await fetch("/api/admin", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...params }),
    signal: AbortSignal.timeout(20000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(response.status, data);
  return data as T;
}

const tz = "Europe/Bucharest";
export const when = (at: number, now = Date.now()) => {
  if (!at) return "";
  const d = new Date(at);
  const same = (o: Intl.DateTimeFormatOptions) =>
    d.toLocaleDateString("ro-RO", { timeZone: tz, ...o }) ===
    new Date(now).toLocaleDateString("ro-RO", { timeZone: tz, ...o });
  if (same({ day: "numeric", month: "numeric", year: "numeric" }))
    return d.toLocaleTimeString("ro-RO", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
  if (now - at < 6 * 86400000)
    return d.toLocaleDateString("ro-RO", { timeZone: tz, weekday: "short" });
  return d.toLocaleDateString("ro-RO", {
    timeZone: tz,
    day: "numeric",
    month: "short",
    ...(same({ year: "numeric" }) ? {} : { year: "2-digit" }),
  });
};
export const full = (at: number) =>
  new Date(at).toLocaleString("ro-RO", {
    timeZone: tz,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
export const lei = (n?: number) =>
  n ? n.toLocaleString("ro-RO", { maximumFractionDigits: 0 }) + " lei" : "";

export function Brand({ small }: { small?: boolean }) {
  return (
    <div className="mtBrand">
      <Image
        src="/img/logo.webp"
        unoptimized
        loading="eager"
        alt="Marcelo Tyres"
        width={720}
        height={262}
        sizes={small ? "110px" : "146px"}
      />
    </div>
  );
}

const hues = [38, 200, 150, 280, 12, 330, 100, 260];
export function Avatar({ c, size = 40 }: { c: Pick<Contact, "name" | "phone">; size?: number }) {
  const words = (c.name || "").replace(/^\+/, "").split(/\s+/).filter(Boolean);
  const initials = /^\d/.test(words[0] || "")
    ? "#"
    : (words[0]?.[0] || "") + (words[1]?.[0] || "");
  const hue = hues[Number(c.phone.slice(-2)) % hues.length];
  return (
    <i
      className="mtAvatar"
      aria-hidden
      style={{ width: size, height: size, ["--h" as string]: hue }}
    >
      {initials.toUpperCase() || "?"}
    </i>
  );
}

export const stageTone: Record<Stage, string> = {
  Nou: "new",
  Ofertat: "offer",
  Confirmat: "ok",
  "În livrare": "ship",
  Livrat: "done",
  Anulat: "off",
};
export function StageBadge({ stage }: { stage: Stage }) {
  return <span className={"mtStage " + stageTone[stage]}>{stage}</span>;
}

export function Empty({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="mtEmpty">
      {icon}
      <b>{title}</b>
      {children && <p>{children}</p>}
    </div>
  );
}

export function Sheet({
  title,
  onClose,
  children,
  wide,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className="mtSheetBack"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div className={"mtSheet" + (wide ? " wide" : "")} role="dialog" aria-modal="true" aria-label={title}>
        <header>
          <h2>{title}</h2>
          <button type="button" className="mtIcon" aria-label="Închide" onClick={onClose}>
            ✕
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

// caută fără diacritice; cifrele se potrivesc și cu „0728…” pentru numerele salvate ca „40728…”
const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export function matches(query: string, ...fields: (string | undefined)[]) {
  const q = fold(query.trim());
  if (!q) return true;
  if (fold(fields.filter(Boolean).join(" ")).includes(q)) return true;
  const digits = q.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length >= 3 && fields.some((f) => f && /^\d+$/.test(f) && f.includes(digits));
}

export const openOrders =(orders: Order[], phone?: string) =>
  orders.filter(
    (o) => !o.deleted && (!phone || o.phone === phone) && o.stage !== "Livrat" && o.stage !== "Anulat",
  );
