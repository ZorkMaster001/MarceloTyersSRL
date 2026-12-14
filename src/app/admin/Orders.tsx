"use client";
import { useMemo, useState } from "react";
import { ArrowRight, Columns3, List, Plus, Search, Trash2, Truck } from "lucide-react";
import { formatPhone, openStages, stages, type Order, type Stage } from "@/lib/desk/model";
import type { Store } from "./Desk";
import { Avatar, Empty, Sheet, StageBadge, full, lei, matches, when } from "./parts";

const next: Partial<Record<Stage, Stage>> = {
  Nou: "Ofertat",
  Ofertat: "Confirmat",
  Confirmat: "În livrare",
  "În livrare": "Livrat",
};
const nextLabel: Partial<Record<Stage, string>> = {
  Nou: "Ofertat",
  Ofertat: "Confirmă",
  Confirmat: "Pleacă la livrare",
  "În livrare": "Livrat",
};
const dmy = (d?: string) => (d ? d.split("-").reverse().join(".") : "");

export default function Orders({ s, id }: { s: Store; id: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"deschise" | "toate" | Stage>("deschise");
  const [board, setBoard] = useState(true);
  const [create, setCreate] = useState(false);
  const list = useMemo(
    () =>
      s.orders.filter((o) => {
        if (filter === "deschise" && !openStages.includes(o.stage)) return false;
        if (filter !== "deschise" && filter !== "toate" && o.stage !== filter) return false;
        const c = s.byPhone.get(o.phone);
        return matches(query, o.title, o.size, o.note, o.address, c?.name, c?.company, c?.city, o.phone);
      }),
    [s.orders, s.byPhone, filter, query],
  );
  const editing = id ? s.orders.find((o) => o.id === id) : undefined;
  const totals = useMemo(() => {
    const t: Record<string, number> = {};
    for (const o of s.orders) t[o.stage] = (t[o.stage] || 0) + 1;
    return t;
  }, [s.orders]);
  const advance = (o: Order) =>
    next[o.stage] &&
    s.act("order.save", { ...o, stage: next[o.stage] }, o.stage === "În livrare" ? "Comandă livrată" : "Etapă actualizată");

  return (
    <div className="mtPage">
      <div className="mtToolbar">
        <label className="mtSearch">
          <Search size={16} />
          <input
            type="search"
            aria-label="Caută comenzi"
            placeholder="Caută client, dimensiune, adresă"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="mtSeg mtHideMobile" role="group" aria-label="Afișare">
          <button aria-pressed={board} onClick={() => setBoard(true)} aria-label="Tablă pe etape">
            <Columns3 size={17} />
          </button>
          <button aria-pressed={!board} onClick={() => setBoard(false)} aria-label="Listă">
            <List size={17} />
          </button>
        </div>
        <button className="gold" onClick={() => setCreate(true)}>
          <Plus size={17} /> Comandă nouă
        </button>
      </div>
      <div className="mtChips scroll" role="group" aria-label="Etapă">
        {(["deschise", "toate", ...stages] as const).map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === "deschise" ? "Deschise" : f === "toate" ? "Toate" : f}
            {f !== "deschise" && f !== "toate" && totals[f] ? <em>{totals[f]}</em> : null}
          </button>
        ))}
      </div>
      {board && filter === "deschise" ? (
        <div className="mtBoard">
          {openStages.map((st) => {
            const col = list.filter((o) => o.stage === st);
            return (
              <section key={st} className={"mtCol" + (col.length ? "" : " empty")}>
                <h3>
                  <StageBadge stage={st} /> <em>{col.length}</em>
                </h3>
                {col.map((o) => (
                  <OrderCard key={o.id} s={s} o={o} advance={advance} />
                ))}
                {!col.length && <p className="mtMuted">—</p>}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mtStack">
          {list.map((o) => (
            <OrderCard key={o.id} s={s} o={o} advance={advance} wide />
          ))}
          {!list.length && (
            <Empty icon={<Truck size={28} />} title="Nicio comandă aici">
              Creează o comandă din conversație, din fișa clientului sau cu „Comandă nouă”.
            </Empty>
          )}
        </div>
      )}
      {create && <OrderEditor s={s} onClose={() => setCreate(false)} />}
      {editing && <OrderEditor s={s} order={editing} onClose={() => s.go("comenzi", "", true)} />}
      {id && !editing && s.orders.length > 0 && (
        <Sheet title="Comandă" onClose={() => s.go("comenzi")}>
          <p className="mtMuted">Comanda nu mai există sau a fost ștearsă.</p>
        </Sheet>
      )}
    </div>
  );
}

function OrderCard({ s, o, advance, wide }: { s: Store; o: Order; advance: (o: Order) => void; wide?: boolean }) {
  const c = s.byPhone.get(o.phone);
  const late = o.due && o.due < s.today && openStages.includes(o.stage);
  return (
    <article className={"mtOrder" + (wide ? " wide" : "")}>
      <button className="mtOrderMain" onClick={() => s.go("comenzi", o.id)}>
        <b>{o.title}</b>
        <span>
          {c ? c.name : formatPhone(o.phone)}
          {c?.city ? " · " + c.city : ""}
        </span>
        <span className="mtMeta">
          {wide && <StageBadge stage={o.stage} />}
          {o.qty ? <em>{o.qty} buc</em> : null}
          {o.value ? <em>{lei(o.value)}</em> : null}
          {o.due ? <em className={late ? "late" : ""}>{late ? "Întârziat · " : ""}{dmy(o.due)}</em> : null}
          <time>{when(o.updated, s.now)}</time>
        </span>
      </button>
      {next[o.stage] && (
        <button className="mtNext" onClick={() => advance(o)}>
          {nextLabel[o.stage]} <ArrowRight size={14} />
        </button>
      )}
    </article>
  );
}

export function OrderEditor({
  s,
  order,
  phone: initialPhone,
  onClose,
}: {
  s: Store;
  order?: Order;
  phone?: string;
  onClose: () => void;
}) {
  const [phone, setPhone] = useState(order?.phone || initialPhone || "");
  const [pick, setPick] = useState("");
  const [f, setF] = useState({
    title: order?.title || "",
    size: order?.size || "",
    qty: order?.qty ? String(order.qty) : "",
    value: order?.value ? String(order.value) : "",
    stage: (order?.stage || "Nou") as Stage,
    address: order?.address || s.byPhone.get(order?.phone || initialPhone || "")?.address || "",
    due: order?.due || "",
    note: order?.note || "",
  });
  const [busy, setBusy] = useState(false);
  const c = phone ? s.byPhone.get(phone) : undefined;
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const candidates = pick ? s.contacts.filter((x) => matches(pick, x.name, x.company, x.city, x.phone)).slice(0, 6) : [];

  return (
    <Sheet title={order ? "Comandă" : "Comandă nouă"} onClose={onClose}>
      <form
        className="mtForm"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!phone) return;
          setBusy(true);
          const r = await s.act("order.save", { id: order?.id, phone, ...f }, order ? "Comandă salvată" : "Comandă creată");
          setBusy(false);
          if (r) onClose();
        }}
      >
        {c ? (
          <div className="mtWho">
            <Avatar c={c} size={34} />
            <span>
              <b>{c.name}</b>
              <span>{formatPhone(c.phone)}</span>
            </span>
            {!order && !initialPhone && (
              <button type="button" className="mtGhost" onClick={() => setPhone("")}>
                Schimbă
              </button>
            )}
          </div>
        ) : (
          <label>
            Client
            <input
              autoFocus
              placeholder="Caută după nume sau telefon"
              value={pick}
              onChange={(e) => setPick(e.target.value)}
            />
            <div className="mtPick">
              {candidates.map((x) => (
                <button type="button" key={x.phone} onClick={() => setPhone(x.phone)}>
                  <Avatar c={x} size={28} /> {x.name} <span>{formatPhone(x.phone)}</span>
                </button>
              ))}
              {pick && !candidates.length && (
                <button type="button" onClick={() => s.go("clienti", "nou")}>
                  <Plus size={15} /> Adaugă un client nou
                </button>
              )}
            </div>
          </label>
        )}
        <label>
          Ce comandă
          <input required maxLength={160} placeholder="ex. 2 anvelope 23.5R25 L3, second hand" value={f.title} onChange={set("title")} />
        </label>
        <div className="mtRow3">
          <label>
            Dimensiune
            <input maxLength={60} placeholder="23.5R25" value={f.size} onChange={set("size")} />
          </label>
          <label>
            Bucăți
            <input inputMode="numeric" pattern="[0-9]*" maxLength={5} value={f.qty} onChange={set("qty")} />
          </label>
          <label>
            Valoare (lei)
            <input inputMode="decimal" maxLength={10} value={f.value} onChange={set("value")} />
          </label>
        </div>
        <fieldset>
          <legend>Etapă</legend>
          <div className="mtChips wrap">
            {stages.map((st) => (
              <button type="button" key={st} aria-pressed={f.stage === st} onClick={() => setF({ ...f, stage: st })}>
                {st}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mtRow2">
          <label>
            Adresă de livrare
            <input maxLength={300} value={f.address} onChange={set("address")} />
          </label>
          <label>
            Data livrării
            <input type="date" value={f.due} onChange={set("due")} />
          </label>
        </div>
        <label>
          Notițe interne
          <textarea maxLength={2000} rows={3} value={f.note} onChange={set("note")} />
        </label>
        {order && order.history?.length > 0 && (
          <div className="mtHistory">
            <h3>Istoric</h3>
            <ol>
              {[...order.history].reverse().map((h) => (
                <li key={h.at + h.stage}>
                  <StageBadge stage={h.stage} /> <time>{full(h.at)}</time>
                </li>
              ))}
            </ol>
          </div>
        )}
        <footer>
          {order && (
            <button
              type="button"
              className="mtDanger"
              disabled={busy}
              onClick={async () => {
                if (!confirm("Ștergi comanda „" + order.title + "”?")) return;
                if (await s.act("order.delete", { id: order.id }, "Comandă ștearsă")) onClose();
              }}
            >
              <Trash2 size={16} /> Șterge
            </button>
          )}
          {c && (
            <button type="button" className="mtGhost" onClick={() => s.go("clienti", c.phone)}>
              Fișa clientului
            </button>
          )}
          <button className="gold" disabled={busy || !phone || !f.title.trim()}>
            {busy ? "Se salvează…" : "Salvează"}
          </button>
        </footer>
      </form>
    </Sheet>
  );
}
