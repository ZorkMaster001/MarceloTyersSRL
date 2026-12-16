"use client";
import { useState } from "react";
import { Check, ClipboardList, MessageCircle, Phone, RotateCcw, Trash2, UserPlus } from "lucide-react";
import { formatPhone, type Lead } from "@/lib/desk/model";
import type { Store } from "./Desk";
import { Empty, when } from "./parts";

// A scris după cerere? Comparăm cu ultimul mesaj primit de la același număr (marjă de 5 minute).
export const leadWrote = (s: Pick<Store, "byPhone">, l: Lead) =>
  (s.byPhone.get(l.phone)?.lastin || 0) >= l.at - 300000;
export const leadOpen = (s: Pick<Store, "byPhone">, l: Lead) => !l.done && !leadWrote(s, l);

const about = (l: Lead) =>
  [l.service, l.size, l.qty + (l.qty === 1 ? " bucată" : " bucăți")].filter(Boolean).join(" · ");
const draft = (l: Lead) =>
  `https://wa.me/${l.phone}?text=` +
  encodeURIComponent(
    `Bună ziua! Sunt de la Marcelo Tyres. Ați cerut pe site o ofertă${l.service ? " pentru " + l.service.toLowerCase() : ""}${l.size ? ", " + l.size : ""}. Mai aveți nevoie?`,
  );

export default function Leads({ s }: { s: Store }) {
  const [view, setView] = useState<"deschise" | "toate">("deschise");
  const open = s.leads.filter((l) => leadOpen(s, l));
  const list = view === "deschise" ? open : s.leads;
  return (
    <div className="mtPage">
      <div className="mtToolbar">
        <div className="mtSeg" role="group" aria-label="Filtru">
          <button aria-pressed={view === "deschise"} onClick={() => setView("deschise")}>
            De contactat ({open.length})
          </button>
          <button aria-pressed={view === "toate"} onClick={() => setView("toate")}>
            Toate ({s.leads.length})
          </button>
        </div>
      </div>
      <p className="mtMuted">
        Oamenii care au completat cererea de ofertă pe site.
        {!s.wa.connected && " Dacă au trimis și mesajul se vede după conectarea WhatsApp."}
      </p>
      {list.map((l) => {
        const wrote = leadWrote(s, l);
        return (
          <section key={l.id} className="mtCard mtLead">
            <div>
              <h3>
                {l.name}{" "}
                <span className={"mtStatus " + (wrote ? "ok" : l.done ? "" : "warn")}>
                  {wrote ? "A trimis mesajul" : l.done ? "Contactat" : s.wa.connected ? "N-a trimis mesajul" : "De contactat"}
                </span>
              </h3>
              <p>
                {formatPhone(l.phone)} · {when(l.at, s.now)}
              </p>
              <p>{about(l)}</p>
              {l.note && <p className="mtMuted">{l.note}</p>}
            </div>
            <div className="mtBtnRow">
              <a className="gold" href={"tel:+" + l.phone}>
                <Phone size={16} /> Sună
              </a>
              {wrote ? (
                <button className="mtBtn" onClick={() => s.go("mesaje", l.phone)}>
                  <MessageCircle size={16} /> Conversația
                </button>
              ) : (
                <a className="mtBtn" href={draft(l)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={16} /> Scrie-i pe WhatsApp
                </a>
              )}
              {!s.byPhone.has(l.phone) && (
                <button
                  className="mtBtn"
                  onClick={() =>
                    void s.act("contact.save", { phone: l.phone, name: l.name, note: [about(l), l.note].filter(Boolean).join("\n"), create: true }, "Client adăugat")
                  }
                >
                  <UserPlus size={16} /> Adaugă client
                </button>
              )}
              <button className="mtGhost" onClick={() => void s.act("lead.done", { id: l.id, done: !l.done }, l.done ? "Cerere redeschisă" : "Marcat drept contactat")}>
                {l.done ? <RotateCcw size={16} /> : <Check size={16} />} {l.done ? "Redeschide" : "Contactat"}
              </button>
              <button
                className="mtIcon"
                aria-label={"Șterge cererea lui " + l.name}
                onClick={() => {
                  if (confirm("Ștergi definitiv cererea „" + l.name + "”?")) void s.act("lead.delete", { id: l.id }, "Cerere ștearsă");
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </section>
        );
      })}
      {!list.length && <Empty icon={<ClipboardList size={26} />} title={view === "deschise" ? "Nimeni de contactat" : "Încă nu sunt cereri de pe site"} />}
    </div>
  );
}
