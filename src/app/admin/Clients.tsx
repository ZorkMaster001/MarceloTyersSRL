"use client";
import { useMemo, useState } from "react";
import { ChevronLeft, MessageCircle, Phone, Plus, Search, Trash2, UserPlus, Users } from "lucide-react";
import { formatPhone, normalizePhone, openStages, statuses, type Contact, type Status } from "@/lib/desk/model";
import type { Store } from "./Desk";
import { Avatar, Empty, StageBadge, full, lei, matches, when } from "./parts";
import { OrderEditor } from "./Orders";

type Sort = "recent" | "nume" | "valoare";

export default function Clients({ s, phone }: { s: Store; phone: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"toti" | "deschise" | "fara">("toti");
  const [status, setStatus] = useState<Status | "">("");
  const [sort, setSort] = useState<Sort>("recent");
  const stats = useMemo(() => {
    const m = new Map<string, { open: number; count: number; value: number }>();
    for (const o of s.orders) {
      const x = m.get(o.phone) || { open: 0, count: 0, value: 0 };
      if (o.stage !== "Anulat") x.count++;
      if (openStages.includes(o.stage)) x.open++;
      if (o.stage === "Livrat") x.value += o.value || 0;
      m.set(o.phone, x);
    }
    return m;
  }, [s.orders]);
  const tags = useMemo(() => [...new Set(s.contacts.flatMap((c) => c.tags || []))].sort(), [s.contacts]);
  const [tag, setTag] = useState("");
  const list = s.contacts
    .filter((c) => {
      const st = stats.get(c.phone);
      if (filter === "deschise" && !st?.open) return false;
      if (filter === "fara" && st?.count) return false;
      if (status && (c.status || "Nou") !== status) return false;
      if (tag && !(c.tags || []).includes(tag)) return false;
      return matches(query, c.name, c.company, c.city, c.address, c.note, (c.tags || []).join(" "), c.phone);
    })
    .sort((a, b) =>
      sort === "nume"
        ? a.name.localeCompare(b.name, "ro")
        : sort === "valoare"
          ? (stats.get(b.phone)?.value || 0) - (stats.get(a.phone)?.value || 0)
          : (b.lastAt || b.updated) - (a.lastAt || a.updated),
    );
  const current = phone && phone !== "nou" ? s.byPhone.get(phone) : undefined;
  const detail = phone === "nou" || current;

  return (
    <div className={"mtSplit2" + (detail ? " open" : "")}>
      <section className="mtPane mtListPane">
        <div className="mtToolbar">
          <label className="mtSearch">
            <Search size={16} />
            <input
              type="search"
              aria-label="Caută clienți"
              placeholder="Nume, firmă, oraș, telefon"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button className="gold mtIconText" onClick={() => s.go("clienti", "nou")} aria-label="Client nou">
            <UserPlus size={17} /> <span>Client nou</span>
          </button>
        </div>
        <div className="mtChips scroll" role="group" aria-label="Filtru">
          {(
            [
              ["toti", "Toți"],
              ["deschise", "Cu comenzi deschise"],
              ["fara", "Fără comenzi"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
          {tags.map((t) => (
            <button key={t} className="tag" aria-pressed={tag === t} onClick={() => setTag(tag === t ? "" : t)}>
              #{t}
            </button>
          ))}
        </div>
        <div className="mtSortRow">
          <span>{list.length} clienți</span>
          <select aria-label="Filtru statut" value={status} onChange={(e) => setStatus(e.target.value as Status | "")}>
            <option value="">Orice statut</option>
            {statuses.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select aria-label="Sortare" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="recent">Activitate recentă</option>
            <option value="nume">Nume A–Z</option>
            <option value="valoare">Valoare livrată</option>
          </select>
        </div>
        <div className="mtList">
          {list.map((c) => {
            const st = stats.get(c.phone);
            return (
              <button
                key={c.phone}
                className="mtRow"
                aria-current={c.phone === phone ? "true" : undefined}
                onClick={() => s.go("clienti", c.phone)}
              >
                <Avatar c={c} />
                <span>
                  <b>{c.name}</b>
                  <span>{[c.company, c.city].filter(Boolean).join(" · ") || formatPhone(c.phone)}</span>
                </span>
                <span className="mtRight">
                  {c.status && c.status !== "Nou" && <em className="mtPill">{c.status}</em>}
                  {st?.open ? <em className="mtPill">{st.open} deschise</em> : null}
                  {st?.value ? <small>{lei(st.value)}</small> : null}
                </span>
              </button>
            );
          })}
          {!list.length && (
            <Empty icon={<Users size={28} />} title={s.contacts.length ? "Niciun client găsit" : "Niciun client încă"}>
              {s.contacts.length ? undefined : "Clienții apar automat când scriu pe WhatsApp. Îi poți adăuga și manual."}
            </Empty>
          )}
        </div>
      </section>
      {detail ? (
        <Profile key={phone} s={s} c={current} />
      ) : (
        <section className="mtPane mtHideMobile">
          <Empty icon={<Users size={30} />} title="Alege un client">
            Vezi fișa, comenzile, istoricul și notițele.
          </Empty>
        </section>
      )}
    </div>
  );
}

function Profile({ s, c }: { s: Store; c?: Contact }) {
  const [f, setF] = useState({
    phone: c ? formatPhone(c.phone) : "",
    name: c?.name || "",
    company: c?.company || "",
    city: c?.city || "",
    address: c?.address || "",
    tags: (c?.tags || []).join(", "),
    note: c?.note || "",
  });
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => {
    setF({ ...f, [k]: e.target.value });
    setDirty(true);
  };
  const orders = c ? s.orders.filter((o) => o.phone === c.phone) : [];
  const delivered = orders.filter((o) => o.stage === "Livrat");
  const events = orders
    .flatMap((o) => (o.history || []).map((h) => ({ ...h, title: o.title, id: o.id })))
    .sort((a, b) => b.at - a.at)
    .slice(0, 20);
  const valid = !!normalizePhone(f.phone);

  return (
    <section className="mtPane mtProfile">
      <header className="mtThreadHead">
        <button className="mtIcon mtBack" aria-label="Înapoi la clienți" onClick={() => s.go("clienti", "", true)}>
          <ChevronLeft size={20} />
        </button>
        {c ? <Avatar c={c} size={44} /> : <i className="mtAvatar" style={{ width: 44, height: 44 }}><UserPlus size={18} /></i>}
        <div>
          <b>{c ? c.name : "Client nou"}</b>
          <span>{c ? "Client din " + (c.created ? full(c.created).split(",")[0] : "—") + (c.source === "whatsapp" ? " · WhatsApp" : "") : "Completează măcar telefonul"}</span>
        </div>
        {c && (
          <>
            <a className="mtIcon" href={"tel:+" + c.phone} aria-label="Sună">
              <Phone size={18} />
            </a>
            {c.lastAt ? (
              <button className="mtIcon" aria-label="Conversația" onClick={() => s.go("mesaje", c.phone)}>
                <MessageCircle size={18} />
              </button>
            ) : (
              <a className="mtIcon" aria-label="Scrie pe WhatsApp" href={"https://wa.me/" + c.phone} target="_blank" rel="noreferrer">
                <MessageCircle size={18} />
              </a>
            )}
          </>
        )}
      </header>
      {c && (
        <div className="mtKpis">
          <span>
            <b>{orders.filter((o) => openStages.includes(o.stage)).length}</b> deschise
          </span>
          <span>
            <b>{delivered.length}</b> livrate
          </span>
          <span>
            <b>{lei(delivered.reduce((a, o) => a + (o.value || 0), 0)) || "0 lei"}</b> valoare
          </span>
          <span>
            <b>{c.lastin ? when(c.lastin, s.now) : "—"}</b> ultimul mesaj
          </span>
        </div>
      )}
      {c && (
        <div className="mtChips scroll mtStatusPick" role="group" aria-label="Statutul clientului">
          {statuses.map((x) => (
            <button key={x} type="button" aria-pressed={(c.status || "Nou") === x} onClick={() => void s.act("contact.status", { phone: c.phone, status: x }, "Statut: " + x)}>
              {x}
            </button>
          ))}
        </div>
      )}
      <form
        className="mtForm"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const phone = c?.phone || normalizePhone(f.phone);
          const r = await s.act(
            "contact.save",
            { ...f, phone, create: !c, tags: f.tags.split(",").map((t) => t.trim().replace(/^#/, "")) },
            c ? "Fișă salvată" : "Client adăugat",
          );
          setBusy(false);
          if (r) {
            setDirty(false);
            if (!c) s.go("clienti", phone, true);
          }
        }}
      >
        <div className="mtRow2">
          <label>
            Nume
            <input maxLength={80} value={f.name} onChange={set("name")} placeholder="Nume și prenume" />
          </label>
          <label>
            Telefon
            <input
              inputMode="tel"
              required
              readOnly={!!c}
              value={f.phone}
              onChange={set("phone")}
              placeholder="0728 290 270"
              aria-invalid={!c && !!f.phone && !valid}
            />
          </label>
        </div>
        <div className="mtRow2">
          <label>
            Firmă / fermă
            <input maxLength={80} value={f.company} onChange={set("company")} />
          </label>
          <label>
            Localitate
            <input maxLength={60} value={f.city} onChange={set("city")} />
          </label>
        </div>
        <label>
          Adresă
          <input maxLength={300} value={f.address} onChange={set("address")} />
        </label>
        <label>
          Etichete
          <input maxLength={200} value={f.tags} onChange={set("tags")} placeholder="ex. fermier, flotă, revenire" />
        </label>
        <label>
          Notițe interne
          <textarea rows={4} maxLength={3000} value={f.note} onChange={set("note")} placeholder="Utilaje, dimensiuni folosite, preferințe, cum plătește…" />
        </label>
        <footer>
          <button className="gold" disabled={busy || !dirty || (!c && !valid)}>
            {busy ? "Se salvează…" : c ? (dirty ? "Salvează modificările" : "Salvat") : "Adaugă clientul"}
          </button>
        </footer>
      </form>
      {c && (
        <>
          <div className="mtSectionHead">
            <h3>Comenzi · {orders.length}</h3>
            <button className="mtBtn" onClick={() => setOrder(true)}>
              <Plus size={16} /> Comandă nouă
            </button>
          </div>
          <div className="mtStack">
            {orders.map((o) => (
              <button key={o.id} className="mtMini" onClick={() => s.go("comenzi", o.id)}>
                <b>{o.title}</b>
                <span className="mtMeta">
                  {o.value ? <em>{lei(o.value)}</em> : null}
                  <time>{when(o.created, s.now)}</time>
                  <StageBadge stage={o.stage} />
                </span>
              </button>
            ))}
            {!orders.length && <p className="mtMuted">Nicio comandă încă.</p>}
          </div>
          {events.length > 0 && (
            <div className="mtHistory">
              <h3>Istoric</h3>
              <ol>
                {events.map((e) => (
                  <li key={e.id + e.at}>
                    <StageBadge stage={e.stage} /> <span>{e.title}</span> <time>{full(e.at)}</time>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <details className="mtDangerZone">
            <summary>Ștergere definitivă</summary>
            <p>
              Șterge fișa, toate mesajele și toate comenzile acestui client. Folosește la cererea clientului (dreptul de ștergere, GDPR). Nu se poate anula.
            </p>
            <button
              className="mtDanger"
              onClick={async () => {
                const typed = prompt("Scrie ȘTERGE pentru a confirma ștergerea definitivă a lui " + c.name);
                if (typed?.trim().toUpperCase() !== "ȘTERGE" && typed?.trim().toUpperCase() !== "STERGE") return;
                if (await s.act("contact.delete", { phone: c.phone }, "Client șters definitiv")) {
                  s.forget(c.phone);
                  s.go("clienti", "", true);
                }
              }}
            >
              <Trash2 size={16} /> Șterge clientul și datele lui
            </button>
          </details>
        </>
      )}
      {order && c && <OrderEditor s={s} phone={c.phone} onClose={() => setOrder(false)} />}
    </section>
  );
}
