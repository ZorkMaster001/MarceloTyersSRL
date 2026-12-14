"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import Image from "next/image";
import {
  LayoutDashboard,
  MessagesSquare,
  Truck,
  ChartColumn,
  Settings2,
  LogOut,
  KeyRound,
  Phone,
  Send,
  Check,
  ArrowRight,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  MousePointerClick,
  PackageCheck,
  ChevronLeft,
} from "lucide-react";
import {
  stages,
  type Snapshot,
  type Contact,
  type Message,
} from "@/lib/desk/model";
import { PHONE_SHORT } from "@/lib/site";

const tabs = ["Prezentare", "Conversații", "Livrări", "Trafic", "WhatsApp"];
const icons = [LayoutDashboard, MessagesSquare, Truck, ChartColumn, Settings2];
const labels: Record<string, string> = {
  accepted: "Acceptat",
  sent: "Trimis",
  delivered: "Livrat pe telefon",
  read: "Citit",
  failed: "Eșuat",
};
const date = (at: number) =>
  new Date(at).toLocaleString("ro-RO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Bucharest",
  });
async function api(action: string, params: object = {}) {
  const response = await fetch("/api/admin", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...params }),
    signal: AbortSignal.timeout(16000),
  });
  if (!response.ok) throw Error(String(response.status));
  return response.json();
}
function Brand() {
  return (
    <div className="mtBrand">
      <Image
        src="/img/logo.webp"
        unoptimized
        loading="eager"
        alt="Marcelo Tyres"
        width={720}
        height={262}
        sizes="146px"
      />
    </div>
  );
}
function Login({ reload }: { reload: () => Promise<void> }) {
  const [setup, setSetup] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <main className="mtLogin" id="continut">
      <section>
        <Brand />
        <small>
          <ShieldCheck size={17} /> Acces privat
        </small>
        <h1>{setup ? "Activează accesul" : "Bun venit"}</h1>
        <p>
          {setup
            ? "Introdu codul generat de proprietar, apoi salvează cheia pe dispozitiv."
            : "Folosește cheia de acces salvată pe telefon sau pe computer."}
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            try {
              const code = new FormData(e.currentTarget).get("code");
              const { startRegistration, startAuthentication } =
                await import("@simplewebauthn/browser");
              const { register, options } = await api("begin", { code });
              const response = register
                ? await startRegistration({ optionsJSON: options })
                : await startAuthentication({ optionsJSON: options });
              await api("finish", { response });
              await reload();
            } catch (e) {
              setError(
                e instanceof Error && e.message === "403"
                  ? "Administrarea nu este activată pe această adresă. Verifică ADMIN_ORIGIN."
                  : "Acces nereușit. Verifică dispozitivul sau codul de activare.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          {setup && (
            <input
              name="code"
              type="password"
              autoComplete="off"
              placeholder="Cod privat de activare"
              required
            />
          )}
          <button className="gold" disabled={busy}>
            <KeyRound size={18} />
            {busy
              ? "Se verifică…"
              : setup
                ? "Înregistrează cheia"
                : "Intră cu passkey"}
            <ArrowRight size={18} />
          </button>
        </form>
        {error && <p role="alert">{error}</p>}
        <button
          className="mtLink"
          onClick={() => {
            setSetup(!setup);
            setError("");
          }}
        >
          {setup ? "Înapoi la autentificare" : "Prima activare"}
        </button>
      </section>
    </main>
  );
}

export default function Desk() {
  const [snap, setSnap] = useState<Snapshot | null>(null),
    [tab, setTab] = useState(0),
    [phone, setPhone] = useState(""),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const generation = useRef(0);
  const reset = useCallback(() => {
    generation.current++;
    setSnap(null);
    setMessages([]);
    setPhone("");
    setQuery("");
    setFilter("");
    setTab(0);
    setError("");
  }, []);
  const reload = useCallback(async () => {
    const n = ++generation.current;
    try {
      const [data, thread] = await Promise.all([
        api("overview"),
        phone ? api("thread", { phone }) : Promise.resolve([]),
      ]);
      if (n === generation.current) {
        setSnap(data);
        setMessages(thread);
      }
    } catch (e) {
      if (n === generation.current) {
        if (e instanceof Error && ["401", "403"].includes(e.message)) reset();
        else setError("Actualizarea a eșuat. Verifică conexiunea.");
      }
    }
  }, [phone, reset]);
  const active = !!snap;
  useEffect(() => {
    const run = () => {
      void reload();
    };
    const initial = setTimeout(run, 0);
    const timer = active ? setInterval(run, 20000) : undefined;
    window.addEventListener("pageshow", run);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
      window.removeEventListener("pageshow", run);
    };
  }, [reload, active]);
  async function act(action: string, params: object = {}) {
    setBusy(true);
    setError("");
    try {
      await api(action, params);
      await reload();
      return true;
    } catch (e) {
      if (e instanceof Error && e.message === "401") reset();
      else
        setError(
          action === "send"
            ? "Trimitere neconfirmată. Verifică istoricul înainte de a reîncerca."
            : action === "connect"
              ? "Conectare nereușită. Verifică numărul, permisiunile și configurarea Meta."
              : "Modificarea nu a fost salvată.",
        );
      return false;
    } finally {
      setBusy(false);
    }
  }
  if (!snap) return <Login reload={reload} />;
  function go(i: number, id = "") {
    setTab(i);
    setPhone(id);
    setMessages([]);
    setQuery("");
    setFilter("");
    setError("");
  }
  const current = snap.contacts.find((c) => c.phone === phone);
  const waiting = snap.contacts.filter(
    (c) => c.waiting && c.stage !== "Livrat",
  );
  const match = snap.contacts.filter(
    (c) =>
      (!filter || c.stage === filter) &&
      (c.name + " " + c.phone + " " + c.note)
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const count = (event: string, path?: string) =>
    snap.traffic.reduce(
      (s, t) => s + (t.event === event && (!path || path === t.path) ? t.n : 0),
      0,
    );
  const paths = [...new Set(snap.traffic.map((t) => t.path))].sort(
    (a, b) => count("view", b) - count("view", a),
  );
  const cards = [
    {
      label: "Afișări în 30 zile",
      value: count("view"),
      Icon: ChartColumn,
      to: 3,
    },
    {
      label: "Clickuri WhatsApp · 30 zile",
      value: count("whatsapp"),
      Icon: MousePointerClick,
      to: 3,
    },
    {
      label: "Mesaje primite · 24 h",
      value: snap.received,
      Icon: MessagesSquare,
      to: 1,
    },
    {
      label: "Livrări finalizate",
      value: snap.contacts.filter((c) => c.stage === "Livrat").length,
      Icon: PackageCheck,
      to: 2,
    },
  ];
  return (
    <main id="continut" className="mtDesk">
      <aside>
        <Brand />
        <nav>
          {tabs.map((t, i) => {
            const Icon = icons[i];
            return (
              <button
                key={t}
                aria-current={tab === i ? "page" : undefined}
                onClick={() => go(i)}
              >
                <Icon size={18} />
                {t}
                {i === 1 && waiting.length > 0 && <b>{waiting.length}</b>}
              </button>
            );
          })}
        </nav>
        <button
          onClick={async () => {
            try {
              await api("logout");
              reset();
            } catch {
              setError("Ieșire nereușită. Reîncearcă.");
            }
          }}
        >
          <LogOut size={18} />
          Ieșire
        </button>
      </aside>
      <div className="mtWork">
        <header>
          <div>
            <small>Marcelo Tyres / Administrare</small>
            <h1>{tabs[tab]}</h1>
          </div>
          <button
            onClick={() => {
              setError("");
              void reload();
            }}
            aria-label="Actualizează"
          >
            <RefreshCw size={17} />
          </button>
        </header>
        {error && <p role="alert">{error}</p>}
        {(tab === 0 || tab === 3) && (
          <div className="mtCards">
            {cards.map(({ label, value, Icon, to }) => (
              <button key={label} onClick={() => go(to)}>
                <Icon size={21} />
                <strong>{value}</strong>
                {label}
              </button>
            ))}
          </div>
        )}
        {tab === 0 && (
          <div className="mtSplit">
            <section>
              <h2>
                De răspuns <em>{waiting.length}</em>
              </h2>
              {waiting.slice(0, 6).map((c) => (
                <Row key={c.phone} c={c} open={() => go(1, c.phone)} />
              ))}
              {!waiting.length && (
                <p>
                  {snap.connected
                    ? "Toate conversațiile sunt la zi."
                    : "Conectează numărul firmei ca să primești mesajele aici."}
                </p>
              )}
              <button
                className="gold"
                onClick={() => go(snap.connected ? 1 : 4)}
              >
                {snap.connected
                  ? "Toate conversațiile"
                  : "Configurare WhatsApp"}
                <ArrowRight size={16} />
              </button>
            </section>
            <section>
              <h2>Clienți după etapă</h2>
              {stages.map((s) => (
                <button
                  className="mtStage"
                  key={s}
                  onClick={() => {
                    go(2);
                    setFilter(s);
                  }}
                >
                  {s}
                  <b>{snap.contacts.filter((c) => c.stage === s).length}</b>
                </button>
              ))}
            </section>
          </div>
        )}
        {(tab === 1 || tab === 2) && (
          <div className={"mtSplit inbox " + (current ? "selected" : "")}>
            <section>
              <h2>
                <Users size={20} />
                {tab === 1 ? "Clienți" : "Urmărire comenzi"}{" "}
                <em>{match.length}</em>
              </h2>
              <label className="mtSearch">
                <Search size={16} />
                <input
                  aria-label="Caută client"
                  placeholder="Nume, telefon sau notițe"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <select
                aria-label="Filtrează după etapă"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">Toate etapele</option>
                {stages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <div className="mtList">
                {match.map((c) => (
                  <Row
                    key={c.phone}
                    c={c}
                    selected={c === current}
                    open={() => {
                      setMessages([]);
                      if (c.phone === phone) void reload();
                      setPhone(c.phone);
                      setError("");
                    }}
                  />
                ))}
              </div>
              {!match.length && (
                <p>Nu există clienți pentru selecția curentă.</p>
              )}
            </section>
            {current ? (
              <Thread
                key={current.phone}
                c={current}
                messages={messages.filter((m) => m.phone === phone)}
                busy={busy}
                ready={snap.ready}
                back={() => go(tab)}
                act={act}
              />
            ) : (
              <section>
                <h2>{tab === 1 ? "Mesaje WhatsApp" : "Fișa clientului"}</h2>
                <p>
                  Selectează un client pentru a vedea istoricul și a gestiona
                  livrarea.
                </p>
              </section>
            )}
          </div>
        )}
        {(tab === 0 || tab === 3) && <TrafficChart snap={snap} />}
        {tab === 3 && (
          <section>
            <h2>Activitate pe pagini · 30 zile</h2>
            <p>
              Afișări și apăsări pe butoane. Un vizitator poate deschide mai
              multe pagini. Clickurile nu confirmă trimiterea unui mesaj sau
              efectuarea unui apel.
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
                  {paths.map((p) => (
                    <tr key={p}>
                      <td>
                        {p}
                        <div
                          style={{
                            width:
                              (100 * count("view", p)) /
                                Math.max(1, count("view", paths[0])) +
                              "%",
                          }}
                        />
                      </td>
                      <td>{count("view", p)}</td>
                      <td>{count("whatsapp", p)}</td>
                      <td>{count("call", p)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!paths.length && <p>Încă nu sunt înregistrate vizite.</p>}
          </section>
        )}
        {tab === 4 && (
          <section>
            <h2>WhatsApp Business · {PHONE_SHORT}</h2>
            <p>
              {snap.connected
                ? "Abonare confirmată anterior. Trimite un mesaj de test din alt cont pentru a verifica recepția."
                : snap.ready
                  ? "Configurarea serverului este completă. Verifică numărul și activează abonarea la evenimente."
                  : "Lipsesc setările Meta de pe server. Urmează pașii din ADMIN.md."}
            </p>
            <small>Adresă webhook pentru Meta</small>
            <code>{snap.origin}/api/whatsapp</code>
            <p>
              Vei vedea mesajele primite după conectare. Poți răspunde cu text
              timp de 24 de ore de la ultimul mesaj al clientului.
            </p>
            <button
              className="gold"
              disabled={!snap.ready || busy}
              onClick={() => act("connect")}
            >
              <MessagesSquare size={18} />
              {busy
                ? "Se verifică…"
                : snap.connected
                  ? "Reverifică și reabonează"
                  : "Conectează numărul"}
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
function Row({
  c,
  open,
  selected,
}: {
  c: Contact;
  open: () => void;
  selected?: boolean;
}) {
  return (
    <button className="mtRow" aria-pressed={selected} onClick={open}>
      <i>{c.name.slice(0, 2).toUpperCase()}</i>
      <span>
        <b>{c.name}</b>
        <span>{c.last}</span>
      </span>
      <em>{c.stage}</em>
    </button>
  );
}
function Thread({
  c,
  messages,
  busy,
  ready,
  back,
  act,
}: {
  c: Contact;
  messages: Message[];
  busy: boolean;
  ready: boolean;
  back: () => void;
  act: (action: string, params: object) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState(""),
    [stage, setStage] = useState(c.stage),
    [note, setNote] = useState(c.note);
  const [previousStage, setPreviousStage] = useState(c.stage);
  if (previousStage !== c.stage) {
    setPreviousStage(c.stage);
    setStage(c.stage);
  }
  const [saved, setSaved] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const latest = messages.at(-1)?.id;
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [latest]);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(t);
  }, []);
  const allowed = ready && now - c.lastin < 86400000;
  return (
    <section>
      <h2>
        <button aria-label="Înapoi" onClick={back}>
          <ChevronLeft size={18} />
        </button>
        {c.name}
      </h2>
      <a href={"tel:+" + c.phone}>
        <Phone size={15} /> +{c.phone}
      </a>
      <div ref={box} className="mtChat">
        {messages.map((m) => (
          <div key={m.id} className={m.outgoing ? "out" : ""}>
            {m.body}
            <span>
              {date(m.at)} · {labels[m.state] || m.state}
            </span>
          </div>
        ))}
      </div>
      {allowed ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (await act("send", { phone: c.phone, body: draft }))
              setDraft("");
          }}
        >
          <textarea
            required
            disabled={busy}
            maxLength={4096}
            aria-label="Răspuns"
            value={draft}
            placeholder="Scrie un răspuns…"
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="gold" disabled={busy || !draft.trim()}>
            <Send size={17} />
            Trimite
          </button>
        </form>
      ) : (
        <p>
          {ready
            ? "Fereastra de 24 h s-a închis. Așteaptă un mesaj nou."
            : "WhatsApp nu este configurat."}
        </p>
      )}
      <h3>Comandă curentă</h3>
      <select
        aria-label="Etapa comenzii"
        disabled={busy}
        value={stage}
        onChange={(e) => {
          setStage(e.target.value);
          setSaved(false);
        }}
      >
        {stages.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <textarea
        disabled={busy}
        value={note}
        aria-label="Notițe interne"
        placeholder="Notițe interne · dimensiuni, cantitate, adresă…"
        maxLength={2000}
        onChange={(e) => {
          setNote(e.target.value);
          setSaved(false);
        }}
      />
      <footer>
        <button
          disabled={busy}
          onClick={async () =>
            setSaved(await act("save", { phone: c.phone, note, stage }))
          }
        >
          {saved ? "Salvat ✓" : "Salvează"}
        </button>
        <button
          className="gold"
          disabled={busy || c.stage === "Livrat"}
          onClick={async () => {
            if (await act("save", { phone: c.phone, note, stage: "Livrat" })) {
              setStage("Livrat");
              setSaved(true);
            }
          }}
        >
          <Check size={16} />
          Marchează livrat
        </button>
      </footer>
    </section>
  );
}

function TrafficChart({ snap }: { snap: Snapshot }) {
  const days = Array.from({ length: 14 }, (_, i) => {
    const iso = new Date(Date.parse(snap.today) - (13 - i) * 86400000)
      .toISOString()
      .slice(0, 10);
    const total = (key: string) =>
      snap.traffic
        .filter((t) => t.day === iso && t.event === key)
        .reduce((a, t) => a + t.n, 0);
    return {
      label: iso.slice(8) + "." + iso.slice(5, 7),
      views: total("view"),
      clicks: total("whatsapp"),
    };
  });
  const max = Math.max(1, ...days.flatMap((d) => [d.views, d.clicks]));
  return (
    <section className="mtReport">
      <h2>Ultimele 14 zile</h2>
      <div className="mtLegend">
        <span>Afișări</span>
        <span>Clickuri WhatsApp</span>
      </div>
      <div className="mtChart">
        {days.map((d) => (
          <div
            key={d.label}
            title={
              d.label +
              " · " +
              d.views +
              " afișări · " +
              d.clicks +
              " clickuri WhatsApp"
            }
          >
            <div>
              <i style={{ height: (100 * d.views) / max + "%" }} />
              <i style={{ height: (100 * d.clicks) / max + "%" }} />
            </div>
            <span>{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
