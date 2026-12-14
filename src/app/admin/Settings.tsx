"use client";
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  CircleDashed,
  Copy,
  ExternalLink,
  KeyRound,
  LogOut,
  MessagesSquare,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  XCircle,
} from "lucide-react";
import type { Device } from "@/lib/desk/model";
import type { Store } from "./Desk";
import { api, full, when } from "./parts";
import { guessDevice, passkeyError } from "./Login";

type WaStatus = {
  settings: Record<string, boolean>;
  ready: boolean;
  connected: boolean;
  checked: number;
  webhook: number;
  url: string;
  verify: string;
  database: string;
};
type Step = { id: string; ok: boolean; detail: string };
const stepName: Record<string, string> = {
  token: "Token și cont WhatsApp Business",
  number: "Numărul firmei 0728 290 270",
  subscribe: "Primirea mesajelor (webhook)",
};
const varHelp: Record<string, string> = {
  WA_TOKEN: "Token permanent (System User) cu permisiunile whatsapp_business_messaging și whatsapp_business_management",
  WA_APP_SECRET: "App Secret din aplicația Meta (Setări aplicație → De bază)",
  WA_PHONE_ID: "Phone number ID (WhatsApp → Configurare API)",
  WA_WABA_ID: "WhatsApp Business Account ID (același ecran)",
  WA_VERSION: "Opțional, implicit v24.0",
};

function Copyable({ label, value, secret }: { label: string; value: string; secret?: boolean }) {
  const [shown, setShown] = useState(!secret);
  const [done, setDone] = useState(false);
  return (
    <div className="mtCopy">
      <small>{label}</small>
      <div>
        <code>{shown ? value : "•".repeat(Math.min(24, value.length))}</code>
        {secret && (
          <button type="button" className="mtGhost" onClick={() => setShown(!shown)}>
            {shown ? "Ascunde" : "Arată"}
          </button>
        )}
        <button
          type="button"
          className="mtIcon"
          aria-label={"Copiază " + label}
          onClick={async () => {
            await navigator.clipboard.writeText(value).catch(() => {});
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          }}
        >
          {done ? <CheckCircle2 size={16} /> : <Copy size={16} />}
        </button>
      </div>
    </div>
  );
}

export default function Settings({ s }: { s: Store }) {
  const [wa, setWa] = useState<WaStatus | null>(null);
  const [steps, setSteps] = useState<Step[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [list, setList] = useState<Device[]>([]);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const [w, d] = await Promise.all([
      api<WaStatus>("wa.status").catch(() => null),
      api<{ devices: Device[] }>("devices").catch(() => null),
    ]);
    if (w) setWa(w);
    if (d) setList(d.devices);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function addDevice() {
    setBusy(true);
    try {
      const { startRegistration } = await import("@simplewebauthn/browser");
      const { options } = await api<{ options: never }>("device.begin");
      const response = await startRegistration({ optionsJSON: options });
      const name = prompt("Cum numim acest dispozitiv?", guessDevice()) || guessDevice();
      await api("device.finish", { response, name });
      s.toast("Dispozitiv adăugat");
      await load();
    } catch (e) {
      s.toast(passkeyError(e) || "Dispozitivul nu a fost adăugat.", true);
    } finally {
      setBusy(false);
    }
  }

  const missing = wa ? Object.entries(wa.settings).filter(([k, ok]) => !ok && k !== "WA_VERSION") : [];
  return (
    <div className="mtPage mtSettings">
      <section className="mtCard">
        <h2>
          <MessagesSquare size={20} /> WhatsApp Business
          {wa && (
            <span className={"mtStatus " + (wa.connected ? "ok" : wa.ready ? "warn" : "")}>
              {wa.connected ? "Conectat" : wa.ready ? "De verificat" : "Neconfigurat"}
            </span>
          )}
        </h2>
        {!wa ? (
          <p className="mtMuted">Se încarcă…</p>
        ) : (
          <ol className="mtSteps">
            <li className={missing.length ? "" : "done"}>
              <b>Datele de la Meta, pe server</b>
              {missing.length ? (
                <>
                  <p>
                    Creează aplicația în{" "}
                    <a href="https://developers.facebook.com/apps" target="_blank" rel="noreferrer">
                      Meta for Developers <ExternalLink size={13} />
                    </a>{" "}
                    (tip Business, produsul WhatsApp) și adaugă numărul firmei. Apoi pune în Vercel → Settings → Environment Variables (doar Production), ca „Sensitive”:
                  </p>
                  <ul className="mtVars">
                    {Object.entries(wa.settings).map(([k, ok]) => (
                      <li key={k} className={ok ? "ok" : ""}>
                        {ok ? <CheckCircle2 size={15} /> : <CircleDashed size={15} />}
                        <code>{k}</code>
                        <span>{varHelp[k]}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mtMuted">După salvare apasă Redeploy în Vercel, apoi revino aici.</p>
                </>
              ) : (
                <p className="mtMuted">Toate datele sunt pe server. Valorile nu se afișează niciodată.</p>
              )}
            </li>
            <li className={wa.webhook ? "done" : ""}>
              <b>Webhook-ul în Meta</b>
              <p>
                În aplicația Meta → WhatsApp → Configurare → Webhook, apasă Editează și lipește:
              </p>
              <Copyable label="Callback URL" value={wa.url} />
              {wa.verify ? (
                <Copyable label="Verify token" value={wa.verify} secret />
              ) : (
                <p className="mtMuted">Tokenul de verificare apare după ce adaugi WA_APP_SECRET.</p>
              )}
              <p>
                Apasă „Verifică și salvează”, apoi la câmpuri abonează <code>messages</code>.
              </p>
              <p className="mtMuted">
                {wa.webhook ? "Ultimul eveniment primit de la Meta: " + full(wa.webhook) : "Încă nu a sosit niciun eveniment de la Meta."}
              </p>
            </li>
            <li className={wa.connected ? "done" : ""}>
              <b>Verificare și conectare</b>
              <p>Verific tokenul, că numărul este 0728 290 270 și abonez aplicația la mesajele lui.</p>
              <button
                className="gold"
                disabled={!wa.ready || checking}
                onClick={async () => {
                  setChecking(true);
                  const r = await api<{ ok: boolean; steps: Step[] }>("wa.check").catch(() => null);
                  setSteps(r?.steps || [{ id: "token", ok: false, detail: "Serverul nu a răspuns." }]);
                  if (r?.ok) s.toast("WhatsApp conectat");
                  setChecking(false);
                  await load();
                  void s.refresh();
                }}
              >
                <RefreshCw size={17} className={checking ? "spin" : ""} />
                {checking ? "Se verifică…" : wa.connected ? "Verifică din nou" : "Verifică și conectează"}
              </button>
              {steps && (
                <ul className="mtCheck">
                  {steps.map((st) => (
                    <li key={st.id} className={st.ok ? "ok" : "bad"}>
                      {st.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                      <span>
                        <b>{stepName[st.id]}</b>
                        {st.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {wa.checked > 0 && <p className="mtMuted">Ultima verificare reușită: {full(wa.checked)}</p>}
            </li>
            <li className={wa.webhook && wa.connected ? "done" : ""}>
              <b>Proba finală</b>
              <p>
                De pe alt telefon, trimite un mesaj pe WhatsApp la 0728 290 270. În câteva secunde apare în Conversații. Răspunde din panou și verifică pe telefon că a sosit.
              </p>
            </li>
          </ol>
        )}
        <details className="mtMore">
          <summary>Bine de știut</summary>
          <ul>
            <li>Meta permite răspunsuri libere din panou doar în 24 h de la ultimul mesaj al clientului. După aceea scrii din aplicația WhatsApp.</li>
            <li>Numărul folosit cu platforma Meta trebuie verificat dacă poate rămâne și în aplicația WhatsApp Business de pe telefon (modul „coexistence”). Nu șterge contul de pe telefon ca să faci probe.</li>
            <li>Conversațiile vechi nu se importă. Apar mesajele primite după conectare.</li>
            <li>Mesajele inițiate de firmă (șabloane) pot fi taxate de Meta. Panoul nu le trimite.</li>
          </ul>
        </details>
      </section>

      <section className="mtCard">
        <h2>
          <KeyRound size={20} /> Dispozitive cu acces
        </h2>
        <p className="mtMuted">
          Fiecare dispozitiv intră cu amprenta, fața sau PIN-ul lui. Adaugă telefonul de pe care lucrezi, ca să ai acces și dacă pierzi computerul.
        </p>
        <ul className="mtDevices">
          {list.map((d) => (
            <li key={d.id}>
              {/telefon|iphone|android/i.test(d.name) ? <Smartphone size={18} /> : <Monitor size={18} />}
              <span>
                <b>
                  {d.name}
                  {d.current && <em> · acesta</em>}
                </b>
                <small>
                  Adăugat {when(d.created, s.now)}
                  {d.used ? " · folosit " + when(d.used, s.now) : ""}
                </small>
              </span>
              <button
                className="mtGhost"
                onClick={async () => {
                  const name = prompt("Nume nou", d.name);
                  if (name && (await s.act("device.rename", { id: d.id, name }))) await load();
                }}
              >
                Redenumește
              </button>
              {list.length > 1 && (
                <button
                  className="mtIcon"
                  aria-label={"Elimină " + d.name}
                  onClick={async () => {
                    if (!confirm("Elimini accesul pentru „" + d.name + "”?")) return;
                    if (await s.act("device.remove", { id: d.id }, "Dispozitiv eliminat")) await load();
                  }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
        <div className="mtBtnRow">
          <button className="mtBtn" disabled={busy} onClick={addDevice}>
            <KeyRound size={16} /> {busy ? "Se adaugă…" : "Adaugă un dispozitiv"}
          </button>
          <button
            className="mtGhost"
            onClick={async () => {
              if (!confirm("Închizi sesiunile de pe toate dispozitivele, inclusiv aceasta?")) return;
              if (await s.act("logoutAll")) location.reload();
            }}
          >
            <LogOut size={16} /> Ieși de pe toate dispozitivele
          </button>
        </div>
        <p className="mtMuted">
          Telefonul se adaugă de pe computer: apasă „Adaugă un dispozitiv”, alege în fereastra care apare „Folosește un telefon sau o tabletă” și scanează codul QR cu telefonul. Cheia rămâne pe telefon.
        </p>
      </section>

      <section className="mtCard">
        <h2>
          <ShieldCheck size={20} /> Securitate și date
        </h2>
        <ul className="mtFacts">
          <li>
            <b>Baza de date</b>
            {wa?.database === "oidc"
              ? "Firestore, Frankfurt · acces temporar prin Vercel OIDC, fără cheie stocată"
              : wa?.database === "key"
                ? "Firestore, Frankfurt · cheie de cont de serviciu în Vercel (recomandat: treci pe OIDC)"
                : wa?.database === "emulator"
                  ? "Emulator local (date de probă)"
                  : "—"}
          </li>
          <li>
            <b>Acces direct din browser</b>Blocat complet de regulile Firestore. Doar serverul citește și scrie.
          </li>
          <li>
            <b>Sesiune</b>12 ore, cookie securizat, prelungită cât lucrezi. Fără parole.
          </li>
          <li>
            <b>Consum</b>Panoul citește doar schimbările, la 15 secunde, și numai cât e deschis pe ecran. Încape în planul gratuit.
          </li>
        </ul>
        <button
          className="mtBtn"
          style={{ justifySelf: "start" }}
          onClick={async () => {
            await api("logout").catch(() => {});
            location.reload();
          }}
        >
          <LogOut size={16} /> Ieșire de pe acest dispozitiv
        </button>
      </section>
    </div>
  );
}
