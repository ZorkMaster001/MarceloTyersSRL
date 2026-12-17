"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  ChevronLeft,
  CircleAlert,
  MessageCircle,
  MessagesSquare,
  Phone,
  Plus,
  Search,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react";
import { formatPhone, statuses, type Message, type Status } from "@/lib/desk/model";
import type { Store } from "./Desk";
import { api, Avatar, Empty, StageBadge, full, matches, openOrders, when } from "./parts";
import { OrderEditor } from "./Orders";

const quick = [
  "Bună ziua! Mulțumim pentru mesaj. Ne puteți trimite dimensiunea anvelopei (scrisă pe flanc) și cantitatea?",
  "Avem pe stoc. Vă trimitem oferta în câteva minute.",
  "Comanda dumneavoastră a plecat spre livrare. Vă sunăm înainte de sosire.",
  "Mulțumim! O zi bună!",
];
const tick: Record<string, React.ReactNode> = {
  accepted: <Check size={13} />,
  sent: <Check size={13} />,
  delivered: <CheckCheck size={13} />,
  read: <CheckCheck size={13} className="read" />,
  failed: <CircleAlert size={13} className="bad" />,
};
const dayOf = (at: number) =>
  new Date(at).toLocaleDateString("ro-RO", { timeZone: "Europe/Bucharest", day: "numeric", month: "long" });
const tickLabel: Record<string, string> = {
  accepted: "Trimis",
  sent: "Trimis",
  delivered: "Livrat pe telefon",
  read: "Citit",
  failed: "Netrimis",
};

export default function Inbox({ s, phone }: { s: Store; phone: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"toate" | "raspuns" | "comenzi">("toate");
  const [status, setStatus] = useState<Status | "">("");
  const withOrders = useMemo(() => new Set(openOrders(s.orders).map((o) => o.phone)), [s.orders]);
  const list = s.contacts.filter((c) => {
    if (!c.lastAt) return false;
    if (filter === "raspuns" && !c.waiting) return false;
    if (filter === "comenzi" && !withOrders.has(c.phone)) return false;
    if (status && (c.status || "Nou") !== status) return false;
    return matches(query, c.name, c.company, c.last, c.phone);
  });
  const current = phone ? s.byPhone.get(phone) : undefined;
  return (
    <div className={"mtSplit3" + (current ? " open" : "")}>
      <section className="mtPane mtListPane">
        <label className="mtSearch">
          <Search size={16} />
          <input
            type="search"
            aria-label="Caută în conversații"
            placeholder="Caută nume, telefon, mesaj"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="mtChips" role="group" aria-label="Filtru">
          {(
            [
              ["toate", "Toate"],
              ["raspuns", "De răspuns"],
              ["comenzi", "Cu comenzi"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>
        <label className="mtSortRow">
          <span>Statut</span>
          <select aria-label="Filtru statut" value={status} onChange={(e) => setStatus(e.target.value as Status | "")}>
            <option value="">Toate</option>
            {statuses.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <div className="mtList">
          {list.map((c) => (
            <button
              key={c.phone}
              className={"mtRow" + (c.waiting ? " unread" : "")}
              aria-current={c.phone === phone ? "true" : undefined}
              onClick={() => s.go("mesaje", c.phone)}
            >
              <Avatar c={c} />
              <span>
                <b>{c.name}</b>
                <span>{c.last}</span>
                {c.status && c.status !== "Nou" && <em className="mtPill fit">{c.status}</em>}
              </span>
              <time>{when(c.lastAt || 0, s.now)}</time>
              {c.waiting ? <i className="dot" aria-label="De răspuns" /> : null}
            </button>
          ))}
          {!list.length && (
            <Empty icon={<MessagesSquare size={26} />} title={query || filter !== "toate" ? "Nimic găsit" : "Nicio conversație încă"}>
              {!s.wa.connected && !query && filter === "toate"
                ? "După conectarea WhatsApp, mesajele primite apar aici."
                : undefined}
            </Empty>
          )}
        </div>
      </section>
      {current ? (
        <Thread key={current.phone} s={s} phone={current.phone} />
      ) : (
        <section className="mtPane mtHideMobile">
          <Empty icon={<MessageCircle size={30} />} title="Alege o conversație">
            Mesajele, comenzile și notițele clientului apar împreună.
          </Empty>
        </section>
      )}
    </div>
  );
}

function Thread({ s, phone }: { s: Store; phone: string }) {
  const c = s.byPhone.get(phone)!;
  const [messages, setMessages] = useState<Message[]>([]);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const first = useRef(true);

  // firul se recitește doar când sincronizarea arată ceva nou la acest client
  const stamp = (c.lastAt || 0) + ":" + c.updated;
  useEffect(() => {
    let live = true;
    api<{ messages: Message[]; more: boolean }>("thread", { phone })
      .then((r) => {
        if (!live) return;
        setMessages((old) => {
          const older = old.filter((m) => m.at < (r.messages[0]?.at ?? Infinity));
          return [...older, ...r.messages];
        });
        if (first.current) setMore(r.more);
        first.current = false;
      })
      .catch(() => {})
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [phone, stamp]);
  useEffect(() => {
    if (box.current && stick.current) box.current.scrollTop = box.current.scrollHeight;
  }, [messages]);

  async function older() {
    const r = await api<{ messages: Message[]; more: boolean }>("thread", { phone, before: messages[0]?.at }).catch(() => null);
    if (!r) return;
    stick.current = false;
    setMessages((m) => [...r.messages, ...m]);
    setMore(r.more);
  }
  const allowed = s.wa.ready && s.now - c.lastin < 86400000;
  const left = c.lastin ? Math.max(0, 86400000 - (s.now - c.lastin)) : 0;
  const open = openOrders(s.orders, phone);

  return (
    <>
      <section className="mtPane mtThread">
        <header className="mtThreadHead">
          <button className="mtIcon mtBack" aria-label="Înapoi la conversații" onClick={() => s.go("mesaje", "", true)}>
            <ChevronLeft size={20} />
          </button>
          <Avatar c={c} size={38} />
          <div>
            <b>{c.name}</b>
            <span>
              {formatPhone(c.phone)}
              {c.profile && c.profile !== c.name ? " · „" + c.profile + "”" : ""}
            </span>
          </div>
          <a className="mtIcon" href={"tel:+" + c.phone} aria-label="Sună clientul">
            <Phone size={18} />
          </a>
          <button className="mtIcon" aria-label="Fișa clientului" onClick={() => s.go("clienti", c.phone)}>
            <UserRound size={18} />
          </button>
        </header>
        <div className="mtStatusBar">
          <div className="mtChips scroll" role="group" aria-label="Statutul clientului">
            {statuses.map((x) => (
              <button
                key={x}
                aria-pressed={(c.status || "Nou") === x}
                onClick={() => void s.act("contact.status", { phone, status: x }, "Statut: " + x)}
              >
                {x}
              </button>
            ))}
          </div>
          {c.ai?.summary && c.ai.at === c.lastin && (
            <p className="mtAi">
              <Sparkles size={15} />
              <span>
                {c.ai.summary}
                {c.statusBy === "ai" && <small> · statut ales de AI, îl poți schimba</small>}
              </span>
              {allowed && c.ai.reply && c.waiting ? (
                <button className="mtGhost" onClick={() => setDraft(c.ai!.reply)}>
                  Folosește răspunsul propus
                </button>
              ) : null}
            </p>
          )}
        </div>
        <div
          ref={box}
          className="mtChat"
          onScroll={(e) => {
            const el = e.currentTarget;
            stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          }}
        >
          {more && (
            <button className="mtGhost center" onClick={older}>
              Mesaje mai vechi
            </button>
          )}
          {loading && !messages.length && <p className="mtMuted center">Se încarcă…</p>}
          {messages.map((m, i) => {
            const d = dayOf(m.at);
            const sep = !i || d !== dayOf(messages[i - 1].at);
            return (
              <div key={m.id} className="mtMsgWrap">
                {sep && <span className="mtDay">{d}</span>}
                <div className={"mtMsg" + (m.outgoing ? " out" : "")} title={full(m.at)}>
                  <p>{m.body}</p>
                  <span>
                    {new Date(m.at).toLocaleTimeString("ro-RO", { timeZone: "Europe/Bucharest", hour: "2-digit", minute: "2-digit" })}
                    {m.outgoing ? <i aria-label={tickLabel[m.state] || m.state}>{tick[m.state]}</i> : null}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        {allowed ? (
          <form
            className="mtComposer"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!draft.trim() || busy) return;
              setBusy(true);
              stick.current = true;
              if (await s.act("send", { phone, body: draft })) setDraft("");
              setBusy(false);
            }}
          >
            <div className="mtQuick" role="group" aria-label="Răspunsuri rapide">
              {quick.map((q) => (
                <button type="button" key={q} onClick={() => setDraft(q)}>
                  {q.split(/[.!?]/)[0]}
                </button>
              ))}
            </div>
            <div className="mtSendRow">
              <textarea
                rows={1}
                maxLength={4096}
                aria-label="Răspuns"
                placeholder="Scrie un mesaj…"
                value={draft}
                disabled={busy}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && matchMedia("(pointer:fine)").matches) {
                    e.preventDefault();
                    e.currentTarget.form?.requestSubmit();
                  }
                }}
              />
              <button className="gold mtSend" disabled={busy || !draft.trim()} aria-label="Trimite">
                <Send size={18} />
              </button>
            </div>
            <small className="mtMuted">
              Poți răspunde din panou încă {Math.floor(left / 3600000)} h {Math.floor((left % 3600000) / 60000)} min.
            </small>
          </form>
        ) : (
          <div className="mtClosed">
            <p>
              {!s.wa.ready
                ? "WhatsApp nu este conectat la panou încă."
                : c.lastin
                  ? "Au trecut 24 h de la ultimul mesaj al clientului. Meta permite din panou doar răspunsuri în acest interval."
                  : "Clientul nu a scris încă pe WhatsApp."}
            </p>
            <a className="mtBtn" href={"https://wa.me/" + c.phone} target="_blank" rel="noreferrer">
              <MessageCircle size={17} /> Scrie din WhatsApp
            </a>
          </div>
        )}
      </section>
      <aside className="mtPane mtAside">
        <h3>Comenzi deschise</h3>
        {open.map((o) => (
          <button key={o.id} className="mtMini" onClick={() => s.go("comenzi", o.id)}>
            <b>{o.title}</b>
            <StageBadge stage={o.stage} />
          </button>
        ))}
        {!open.length && <p className="mtMuted">Nicio comandă deschisă.</p>}
        <button className="mtBtn" onClick={() => setOrder(true)}>
          <Plus size={16} /> Comandă nouă
        </button>
        {c.note && (
          <>
            <h3>Notițe</h3>
            <p className="mtNote">{c.note}</p>
          </>
        )}
        {c.waiting ? (
          <button className="mtGhost" onClick={() => s.act("contact.done", { phone }, "Marcată ca rezolvată")}>
            <Check size={16} /> Marchează rezolvată
          </button>
        ) : null}
      </aside>
      {order && <OrderEditor s={s} phone={phone} onClose={() => setOrder(false)} />}
    </>
  );
}
