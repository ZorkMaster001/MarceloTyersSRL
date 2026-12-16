"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatPhone, openStages, stages, type InboxDay, type Traffic } from "@/lib/desk/model";
import type { Store } from "./Desk";
import { api, lei, when } from "./parts";
import { leadWrote } from "./Leads";

// Traficul se citește la deschiderea paginii, cel mult o dată la 5 minute (≤ 30 citiri).
let cache: { at: number; days: number; traffic: Traffic[]; inbox: InboxDay[] } | undefined;
const pageNames: Record<string, string> = { "/": "Prima pagină" };

type Bar = { key: string; label: string; value: number; tip: string };
function Bars({ title, total, bars, color, unit }: { title: string; total: string; bars: Bar[]; color: string; unit: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...bars.map((b) => b.value));
  const step = Math.ceil(bars.length / 6);
  return (
    <section className="mtCard mtChartCard">
      <h3>
        {title} <strong>{total}</strong>
      </h3>
      <div className="mtBars" role="img" aria-label={title + ": " + bars.map((b) => b.label + " " + b.value + " " + unit).join(", ")} onMouseLeave={() => setHover(null)}>
        <span className="mtAxis" aria-hidden>
          {max}
        </span>
        {bars.map((b, i) => (
          <div key={b.key} className="mtBarHit" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={-1}>
            <i className={b.value ? "" : "zero"} style={{ height: (100 * b.value) / max + "%", background: color, opacity: hover === null || hover === i ? 1 : 0.45 }} />
            {i % step === 0 || i === bars.length - 1 ? <small>{b.label}</small> : <small aria-hidden> </small>}
          </div>
        ))}
        {hover !== null && (
          <div className="mtTip" style={{ left: ((hover + 0.5) / bars.length) * 100 + "%" }}>
            <b>
              {bars[hover].value} {unit}
            </b>
            {bars[hover].tip}
          </div>
        )}
      </div>
    </section>
  );
}

export default function Stats({ s }: { s: Store }) {
  const [days, setDays] = useState(30);
  const fresh = (d: number) => (cache && cache.days === d && Date.now() - cache.at < 300000 ? cache : null);
  const [traffic, setTraffic] = useState<Traffic[] | null>(() => fresh(30)?.traffic || null);
  const [inbox, setInbox] = useState<InboxDay[]>(() => fresh(30)?.inbox || []);
  const [error, setError] = useState(false);
  const want = useRef(30);
  const load = useCallback(async (d: number) => {
    want.current = d;
    const r = await api<{ traffic: Traffic[]; inbox: InboxDay[] }>("stats", { days: d }).catch(() => null);
    if (want.current !== d) return;
    if (!r) return setError(true);
    cache = { at: Date.now(), days: d, traffic: r.traffic, inbox: r.inbox };
    setTraffic(r.traffic);
    setInbox(r.inbox);
    setError(false);
  }, []);
  useEffect(() => {
    // încărcare asincronă (stările se schimbă după răspunsul serverului)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!fresh(30)) void load(30);
  }, [load]);
  function pick(d: number) {
    setDays(d);
    const c = fresh(d);
    setTraffic(c?.traffic || null);
    setInbox(c?.inbox || []);
    if (!c) void load(d);
  }

  const dayList = useMemo(() => {
    if (!s.today) return [];
    const base = Date.parse(s.today + "T12:00:00Z");
    return Array.from({ length: days }, (_, i) => new Date(base - (days - 1 - i) * 86400000).toISOString().slice(0, 10));
  }, [s.today, days]);
  const sum = (event: string, filter: (t: Traffic) => boolean = () => true) =>
    (traffic || []).reduce((a, t) => a + (t.event === event && filter(t) ? t.n : 0), 0);
  const series = (event: string): Bar[] =>
    dayList.map((d) => {
      const v = sum(event, (t) => t.day === d);
      const label = d.slice(8) + "." + d.slice(5, 7);
      return { key: d, label, value: v, tip: new Date(d + "T12:00:00Z").toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long" }) };
    });
  // Cine a scris cu adevărat: oameni diferiți în perioadă (din fișele sincronizate) și mesajele lor.
  const writers = s.contacts
    .filter((c) => dayList[0] && c.lastin >= Date.parse(dayList[0] + "T00:00:00+02:00"))
    .sort((a, b) => b.lastin - a.lastin);
  const received = inbox.reduce((a, d) => a + d.messages, 0);
  const live = s.wa.connected || writers.length > 0;
  const writerBars = series("").map((b) => {
    const d = inbox.find((x) => x.day === b.key);
    return { ...b, value: d?.people || 0, tip: b.tip + " · " + (d?.messages || 0) + " mesaje" };
  });
  const views = sum("view"),
    wa = sum("whatsapp"),
    calls = sum("call");
  const pages = [...new Set((traffic || []).map((t) => t.path))]
    .map((p) => ({ p, v: sum("view", (t) => t.path === p), w: sum("whatsapp", (t) => t.path === p), c: sum("call", (t) => t.path === p) }))
    .sort((a, b) => b.v - a.v);

  // CRM, calculat din datele deja sincronizate (zero citiri)
  const byStage = stages.map((st) => ({ st, n: s.orders.filter((o) => o.stage === st).length }));
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.parse((s.today || "2026-01-01") + "T12:00:00Z"));
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - (5 - i));
    return d.toISOString().slice(0, 7);
  });
  const deliveredAt = (o: (typeof s.orders)[number]) =>
    [...(o.history || [])].reverse().find((h) => h.stage === "Livrat")?.at || o.updated;
  const valueBars: Bar[] = months.map((m) => {
    const list = s.orders.filter((o) => o.stage === "Livrat" && new Date(deliveredAt(o)).toISOString().slice(0, 7) === m);
    return {
      key: m,
      label: new Date(m + "-15").toLocaleDateString("ro-RO", { month: "short" }),
      value: list.length,
      tip: new Date(m + "-15").toLocaleDateString("ro-RO", { month: "long", year: "numeric" }) + " · " + (lei(list.reduce((a, o) => a + (o.value || 0), 0)) || "0 lei"),
    };
  });
  const maxStage = Math.max(1, ...byStage.map((x) => x.n));
  const asked = s.leads.filter((l) => l.at > s.now - days * 86400000);

  return (
    <div className="mtPage">
      <div className="mtToolbar">
        <div className="mtSeg" role="group" aria-label="Perioadă">
          {[7, 30, 90].map((d) => (
            <button key={d} aria-pressed={days === d} onClick={() => pick(d)}>
              {d} zile
            </button>
          ))}
        </div>
        {error && <span className="mtMuted">Statisticile nu s-au putut încărca.</span>}
      </div>
      <div className="mtCards">
        <div className="mtStat">
          <strong>{live ? writers.length : "–"}</strong>
          <span>Au scris pe WhatsApp</span>
          <em>{live ? received + (received === 1 ? " mesaj primit" : " mesaje primite") : "după conectarea WhatsApp"}</em>
        </div>
        <div className="mtStat">
          <strong>{traffic ? views : "…"}</strong>
          <span>Afișări de pagină</span>
        </div>
        <div className="mtStat">
          <strong>{traffic ? wa : "…"}</strong>
          <span>Clickuri WhatsApp</span>
          {views > 0 && <em>{((100 * wa) / views).toFixed(1)}% din afișări</em>}
        </div>
        <div className="mtStat">
          <strong>{traffic ? calls : "…"}</strong>
          <span>Clickuri pe telefon</span>
        </div>
        <div className="mtStat">
          <strong>{asked.length}</strong>
          <span>Cereri de ofertă</span>
          {asked.length > 0 && live && <em>{asked.filter((l) => !leadWrote(s, l)).length} fără mesaj</em>}
        </div>
      </div>
      {live && (
        <div className="mtGrid2">
          <Bars title="Oameni care au scris, pe zi" total={String(writers.length)} bars={writerBars} color="#2fbf68" unit="oameni" />
          <section className="mtCard">
            <h3>Cine a scris · {days} zile</h3>
            {writers.slice(0, 8).map((c) => (
              <button key={c.phone} className="mtRow" onClick={() => s.go("mesaje", c.phone)}>
                <span>
                  <b>{c.name}</b>
                  <small>{formatPhone(c.phone)}</small>
                </span>
                <time>{when(c.lastin, s.now)}</time>
              </button>
            ))}
            {!writers.length && <p className="mtMuted">Niciun mesaj primit în această perioadă.</p>}
            {writers.length > 8 && (
              <button className="mtGhost" onClick={() => s.go("mesaje")}>
                Toate conversațiile
              </button>
            )}
          </section>
        </div>
      )}
      {traffic && (
        <div className="mtGrid3">
          <Bars title="Afișări pe zi" total={String(views)} bars={series("view")} color="#f4b400" unit="afișări" />
          <Bars title="Clickuri WhatsApp pe zi" total={String(wa)} bars={series("whatsapp")} color="#2fbf68" unit="clickuri" />
          <Bars title="Clickuri pe telefon pe zi" total={String(calls)} bars={series("call")} color="#6aa9ff" unit="clickuri" />
        </div>
      )}
      <div className="mtGrid2">
        <section className="mtCard">
          <h3>Comenzi după etapă</h3>
          <div className="mtHBars">
            {byStage.map(({ st, n }) => (
              <div key={st} className={openStages.includes(st) ? "" : "dim"}>
                <span>{st}</span>
                <i style={{ width: (100 * n) / maxStage + "%" }} />
                <b>{n}</b>
              </div>
            ))}
          </div>
        </section>
        <Bars title="Comenzi livrate pe lună" total={String(valueBars.reduce((a, b) => a + b.value, 0))} bars={valueBars} color="#f4b400" unit="livrate" />
      </div>
      <section className="mtCard">
        <h3>Pagini · {days} zile</h3>
        <p className="mtMuted">
          Fiecare pagină se numără o dată per vizită. Clickurile arată doar intenția; „Au scris pe WhatsApp” numără mesajele primite cu adevărat. Nu folosim cookie-uri și nu salvăm adrese IP.
        </p>
        <div className="mtTable">
          <table>
            <thead>
              <tr>
                <th>Pagină</th>
                <th>Afișări</th>
                <th>WhatsApp</th>
                <th>Telefon</th>
              </tr>
            </thead>
            <tbody>
              {pages.map(({ p, v, w, c }) => (
                <tr key={p}>
                  <td>
                    {pageNames[p] || p.slice(1).replace(/-/g, " ")}
                    <div style={{ width: (100 * v) / Math.max(1, pages[0]?.v || 1) + "%" }} />
                  </td>
                  <td>{v}</td>
                  <td>{w}</td>
                  <td>{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {traffic && !pages.length && <p className="mtMuted">Încă nu sunt vizite înregistrate. Statisticile pornesc după lansarea pe domeniu.</p>}
        </div>
      </section>
    </div>
  );
}
