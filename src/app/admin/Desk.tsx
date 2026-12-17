"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChartColumn,
  ClipboardList,
  Inbox as InboxIcon,
  LayoutDashboard,
  LogOut,
  MessagesSquare,
  PackageCheck,
  Settings2,
  Truck,
  Users,
  WifiOff,
} from "lucide-react";
import type { Contact, Lead, Order, Sync } from "@/lib/desk/model";
import { api, ApiError, Avatar, Brand, Empty, StageBadge, lei, openOrders, when } from "./parts";
import Login from "./Login";
import Inbox from "./Inbox";
import Clients from "./Clients";
import Leads, { leadOpen } from "./Leads";
import Orders from "./Orders";
import Stats from "./Stats";
import Settings from "./Settings";

export type View = "acasa" | "cereri" | "mesaje" | "clienti" | "comenzi" | "statistici" | "setari";
const nav: { id: View; label: string; Icon: typeof LayoutDashboard; mobile?: boolean }[] = [
  { id: "acasa", label: "Acasă", Icon: LayoutDashboard, mobile: true },
  { id: "cereri", label: "Cereri", Icon: ClipboardList, mobile: true },
  { id: "mesaje", label: "Conversații", Icon: MessagesSquare, mobile: true },
  { id: "clienti", label: "Clienți", Icon: Users, mobile: true },
  { id: "comenzi", label: "Comenzi", Icon: Truck, mobile: true },
  { id: "statistici", label: "Statistici", Icon: ChartColumn },
  { id: "setari", label: "Setări", Icon: Settings2, mobile: true },
];
const views = nav.map((n) => n.id);

export type Store = {
  contacts: Contact[];
  orders: Order[];
  leads: Lead[];
  byPhone: Map<string, Contact>;
  wa: Sync["wa"];
  ai: boolean;
  today: string;
  now: number;
  go: (view: View, id?: string, replace?: boolean) => void;
  refresh: () => Promise<void>;
  act: <T = Record<string, unknown>>(action: string, params?: object, ok?: string) => Promise<T | null>;
  toast: (text: string, bad?: boolean) => void;
  forget: (phone: string) => void;
};

function readHash(): { view: View; id: string } {
  const [v, id = ""] = decodeURIComponent(location.hash.slice(1)).split("/");
  return { view: views.includes(v as View) ? (v as View) : "acasa", id };
}

export default function Desk() {
  const [signed, setSigned] = useState<boolean | null>(null);
  const [contacts, setContacts] = useState<Map<string, Contact>>(new Map());
  const [orders, setOrders] = useState<Map<string, Order>>(new Map());
  const [leads, setLeads] = useState<Map<string, Lead>>(new Map());
  const [wa, setWa] = useState<Sync["wa"]>({ ready: false, connected: false });
  const [ai, setAi] = useState(false);
  const [today, setToday] = useState("");
  const [route, setRoute] = useState<{ view: View; id: string }>({ view: "acasa", id: "" });
  const [offline, setOffline] = useState(false);
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null);
  const since = useRef(0),
    lastFull = useRef(0),
    running = useRef<Promise<void> | null>(null);

  const toast = useCallback((text: string, bad?: boolean) => {
    setNote({ text, bad });
    setTimeout(() => setNote((n) => (n?.text === text ? null : n)), bad ? 6000 : 2600);
  }, []);
  const signOut = useCallback(() => {
    since.current = 0;
    setContacts(new Map());
    setOrders(new Map());
    setLeads(new Map());
    setSigned(false);
  }, []);

  const sync = useCallback(async () => {
    if (running.current) return running.current;
    const run = (async () => {
      const fullSync = !since.current || Date.now() - lastFull.current > 30 * 60000;
      try {
        const r = await api<Sync>("sync", { since: fullSync ? 0 : since.current });
        setContacts((old) => {
          const next = r.full ? new Map<string, Contact>() : new Map(old);
          for (const c of r.contacts) {
            if (c.deleted) next.delete(c.phone);
            else next.set(c.phone, c);
          }
          return next;
        });
        setOrders((old) => {
          const next = r.full ? new Map<string, Order>() : new Map(old);
          for (const o of r.orders) {
            if (o.deleted) next.delete(o.id);
            else next.set(o.id, o);
          }
          return next;
        });
        setLeads((old) => {
          const next = r.full ? new Map<string, Lead>() : new Map(old);
          for (const l of r.leads) {
            if (l.deleted) next.delete(l.id);
            else next.set(l.id, l);
          }
          return next;
        });
        setWa(r.wa);
        setAi(r.ai);
        setToday(r.today);
        since.current = r.at;
        if (r.full) lastFull.current = Date.now();
        setSigned(true);
        setOffline(false);
      } catch (e) {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) signOut();
        else setOffline(true);
      }
    })();
    running.current = run;
    try {
      await run;
    } finally {
      running.current = null;
    }
  }, [signOut]);

  // pornire + actualizare la 15 s doar cât fila e vizibilă (fără citiri în fundal)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (signed === false) return;
    const tick = async () => {
      clearTimeout(timer);
      if (document.visibilityState === "visible") await sync();
      timer = setTimeout(tick, 15000);
    };
    const t0 = setTimeout(tick, 0);
    const wake = () => document.visibilityState === "visible" && void tick();
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => {
      clearTimeout(t0);
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sync, signed === false]);

  useEffect(() => {
    const read = () => setRoute(readHash());
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const go = useCallback((view: View, id = "", replace = false) => {
    const hash = "#" + view + (id ? "/" + id : "");
    if (location.hash !== hash) history[replace ? "replaceState" : "pushState"](null, "", hash);
    setRoute({ view, id });
    window.scrollTo({ top: 0 });
  }, []);

  const act = useCallback(
    async <T,>(action: string, params: object = {}, ok?: string): Promise<T | null> => {
      try {
        const r = await api<T>(action, params);
        if (ok) toast(ok);
        void sync();
        return r;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          signOut();
          return null;
        }
        const status = e instanceof ApiError ? e.status : 0;
        toast(
          status === 409 && action === "send"
            ? "Au trecut 24 h de la ultimul mesaj al clientului. Scrie-i din WhatsApp pe telefon."
            : status === 409
              ? "Există deja un client cu acest număr."
              : status === 429
                ? "Prea multe operații într-un minut. Așteaptă puțin."
                : action === "send"
                  ? "Mesajul nu a fost confirmat. Verifică istoricul înainte să retrimiți."
                  : "Nu s-a salvat. Verifică conexiunea și încearcă din nou.",
          true,
        );
        return null;
      }
    },
    [sync, toast, signOut],
  );
  const forget = useCallback((phone: string) => {
    setContacts((m) => {
      const n = new Map(m);
      n.delete(phone);
      return n;
    });
    setOrders((m) => new Map([...m].filter(([, o]) => o.phone !== phone)));
    setLeads((m) => new Map([...m].filter(([, l]) => l.phone !== phone)));
  }, []);

  const list = useMemo(
    () =>
      [...contacts.values()].sort(
        (a, b) => (b.lastAt || b.updated || 0) - (a.lastAt || a.updated || 0),
      ),
    [contacts],
  );
  const orderList = useMemo(
    () => [...orders.values()].sort((a, b) => b.updated - a.updated),
    [orders],
  );
  const leadList = useMemo(() => [...leads.values()].sort((a, b) => b.at - a.at), [leads]);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const t = () => setNow(Date.now());
    t();
    const i = setInterval(t, 30000);
    return () => clearInterval(i);
  }, []);

  if (signed === null)
    return (
      <main className="mtLoading" id="continut" aria-busy="true">
        <Brand />
      </main>
    );
  if (!signed) return <Login onIn={sync} />;

  const store: Store = {
    contacts: list,
    orders: orderList,
    leads: leadList,
    byPhone: contacts,
    wa,
    ai,
    today,
    now,
    go,
    refresh: sync,
    act,
    toast,
    forget,
  };
  const waiting = list.filter((c) => c.waiting).length;
  const toCall = leadList.filter((l) => leadOpen({ byPhone: contacts }, l)).length;
  const active = nav.find((n) => n.id === route.view)!;

  return (
    <main id="continut" className={"mtDesk view-" + route.view + (route.id ? " has-detail" : "")}>
      <aside className="mtSide">
        <Brand small />
        <nav aria-label="Secțiuni">
          {nav.map(({ id, label, Icon, mobile }) => (
            <button
              key={id}
              className={mobile ? "m" : ""}
              aria-current={route.view === id ? "page" : undefined}
              onClick={() => go(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {id === "mesaje" && waiting > 0 && <b aria-label={waiting + " de răspuns"}>{waiting}</b>}
              {id === "cereri" && toCall > 0 && <b aria-label={toCall + " de contactat"}>{toCall}</b>}
            </button>
          ))}
        </nav>
        <button
          className="mtOut"
          onClick={async () => {
            await api("logout").catch(() => {});
            signOut();
          }}
        >
          <LogOut size={18} />
          <span>Ieșire</span>
        </button>
      </aside>
      <div className="mtMain">
        <header className="mtTop">
          <div>
            <small>Marcelo Tyres · Administrare</small>
            <h1>{active.label}</h1>
          </div>
          {offline && (
            <span className="mtOffline" role="status">
              <WifiOff size={15} /> Fără conexiune · reîncerc
            </span>
          )}
        </header>
        {route.view === "acasa" && <Home s={store} />}
        {route.view === "cereri" && <Leads s={store} />}
        {route.view === "mesaje" && <Inbox s={store} phone={route.id} />}
        {route.view === "clienti" && <Clients s={store} phone={route.id} />}
        {route.view === "comenzi" && <Orders s={store} id={route.id} />}
        {route.view === "statistici" && <Stats s={store} />}
        {route.view === "setari" && <Settings s={store} />}
      </div>
      {note && (
        <div className={"mtToast" + (note.bad ? " bad" : "")} role={note.bad ? "alert" : "status"}>
          {note.text}
        </div>
      )}
    </main>
  );
}

function Home({ s }: { s: Store }) {
  const waiting = s.contacts.filter((c) => c.waiting);
  const open = openOrders(s.orders);
  const shipping = open.filter((o) => o.stage === "În livrare" || o.stage === "Confirmat");
  const month = s.today.slice(0, 7);
  const delivered = s.orders.filter(
    (o) => o.stage === "Livrat" && new Date(o.history.at(-1)?.at || o.updated).toISOString().slice(0, 7) === month,
  );
  const cards = [
    { label: "Cereri de contactat", value: s.leads.filter((l) => leadOpen(s, l)).length, Icon: ClipboardList, to: "cereri" as View },
    { label: "De răspuns", value: waiting.length, Icon: InboxIcon, to: "mesaje" as View },
    { label: "Comenzi deschise", value: open.length, Icon: Truck, to: "comenzi" as View },
    { label: "Livrate luna aceasta", value: delivered.length, Icon: PackageCheck, to: "comenzi" as View, sub: lei(delivered.reduce((a, o) => a + (o.value || 0), 0)) },
  ];
  return (
    <div className="mtPage">
      {!s.wa.connected && (
        <button className="mtBanner" onClick={() => s.go("setari")}>
          <MessagesSquare size={20} />
          <span>
            <b>Conectează WhatsApp-ul firmei</b>
            Mesajele clienților vor apărea aici și le poți răspunde din panou.
          </span>
          <ArrowRight size={18} />
        </button>
      )}
      <div className="mtCards">
        {cards.map(({ label, value, Icon, to, sub }) => (
          <button key={label} onClick={() => s.go(to)}>
            <Icon size={20} />
            <strong>{value}</strong>
            <span>{label}</span>
            {sub && <em>{sub}</em>}
          </button>
        ))}
      </div>
      <div className="mtGrid2">
        <section className="mtCard">
          <h2>
            De răspuns <em>{waiting.length}</em>
          </h2>
          {waiting.slice(0, 6).map((c) => (
            <button key={c.phone} className="mtRow" onClick={() => s.go("mesaje", c.phone)}>
              <Avatar c={c} />
              <span>
                <b>{c.name}</b>
                <span>{c.last}</span>
              </span>
              <time>{when(c.lastAt || c.updated, s.now)}</time>
            </button>
          ))}
          {!waiting.length && (
            <Empty icon={<InboxIcon size={26} />} title="Toate conversațiile sunt la zi" />
          )}
        </section>
        <section className="mtCard">
          <h2>
            De livrat <em>{shipping.length}</em>
          </h2>
          {shipping.slice(0, 6).map((o) => {
            const c = s.byPhone.get(o.phone);
            return (
              <button key={o.id} className="mtRow" onClick={() => s.go("comenzi", o.id)}>
                {c ? <Avatar c={c} /> : <i className="mtAvatar" />}
                <span>
                  <b>{o.title}</b>
                  <span>
                    {c?.name || "+" + o.phone}
                    {o.due ? " · " + o.due.split("-").reverse().join(".") : ""}
                  </span>
                </span>
                <StageBadge stage={o.stage} />
              </button>
            );
          })}
          {!shipping.length && <Empty icon={<Truck size={26} />} title="Nicio livrare în așteptare" />}
          <button className="mtGhost" onClick={() => s.go("comenzi")}>
            Toate comenzile <ArrowRight size={16} />
          </button>
        </section>
      </div>
      <button className="mtBtn" style={{ justifySelf: "start" }} onClick={() => s.go("statistici")}>
        <ChartColumn size={17} /> Statistici: vizite, clickuri, comenzi <ArrowRight size={16} />
      </button>
    </div>
  );
}
