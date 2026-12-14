"use client";
import { useState } from "react";
import { ArrowRight, KeyRound, ShieldCheck } from "lucide-react";
import { api, ApiError, Brand } from "./parts";

export function guessDevice() {
  if (typeof navigator === "undefined") return "Dispozitiv";
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return "Telefon Android";
  if (/Mac/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Computer Windows";
  return "Dispozitiv";
}
export function passkeyError(e: unknown) {
  const name = e instanceof Error ? e.name : "";
  if (name === "NotAllowedError" || name === "AbortError")
    return "Confirmarea a fost anulată sau a expirat. Încearcă din nou.";
  if (name === "InvalidStateError") return "Acest dispozitiv are deja o cheie salvată pentru panou.";
  if (e instanceof ApiError && e.status === 403)
    return "Panoul nu este activat pe această adresă. Deschide-l pe domeniul firmei.";
  if (e instanceof ApiError && e.status === 503)
    return "Serverul nu poate accesa baza de date. Reîncearcă în câteva minute.";
  return "";
}

export default function Login({ onIn }: { onIn: () => Promise<void> }) {
  const [setup, setSetup] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function go(code?: string) {
    setBusy(true);
    setError("");
    try {
      const { startRegistration, startAuthentication } = await import("@simplewebauthn/browser");
      const begin = await api<{ register: boolean; empty?: boolean; options: never }>("begin", { code });
      if (begin.empty) {
        setSetup(true);
        setError("Panoul nu are încă nicio cheie. Introdu codul de activare primit.");
        return;
      }
      const response = begin.register
        ? await startRegistration({ optionsJSON: begin.options })
        : await startAuthentication({ optionsJSON: begin.options });
      await api("finish", { response, name: guessDevice() });
      await onIn();
    } catch (e) {
      setError(
        passkeyError(e) ||
          (setup
            ? "Codul nu este valid sau a expirat. Cere un cod nou."
            : "Cheia nu a fost recunoscută. Folosește dispozitivul pe care ai activat panoul."),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mtLogin" id="continut">
      <section>
        <Brand />
        <small>
          <ShieldCheck size={16} /> Acces privat
        </small>
        <h1>{setup ? "Activează panoul" : "Bun venit"}</h1>
        <p>
          {setup
            ? "Introdu codul de activare, apoi confirmă cu amprenta, fața sau PIN-ul dispozitivului. Nu ai nevoie de parolă."
            : "Intră cu amprenta, fața sau PIN-ul telefonului ori al computerului."}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const code = String(new FormData(e.currentTarget).get("code") || "").trim();
            void go(setup ? code : undefined);
          }}
        >
          {setup && (
            <input
              name="code"
              type="password"
              autoComplete="one-time-code"
              placeholder="Cod de activare"
              aria-label="Cod de activare"
              required
            />
          )}
          <button className="gold" disabled={busy}>
            <KeyRound size={18} />
            {busy ? "Se verifică…" : setup ? "Activează pe acest dispozitiv" : "Intră în panou"}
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
          {setup ? "Am deja acces · Intră" : "Prima activare sau dispozitiv pierdut"}
        </button>
      </section>
    </main>
  );
}
