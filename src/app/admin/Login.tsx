"use client";
import { useEffect, useState } from "react";
import { ArrowRight, KeyRound, LogIn, ShieldCheck } from "lucide-react";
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

const GOOGLE_ERRORS: Record<string, string> = {
  refuzat: "Contul Google ales nu are acces la panou. Alege contul firmei.",
  indisponibil: "Intrarea cu Google nu este disponibilă acum. Folosește amprenta sau PIN-ul.",
  eroare: "Intrarea cu Google nu s-a încheiat. Încearcă din nou.",
};

export default function Login({ onIn }: { onIn: () => Promise<void> }) {
  const [setup, setSetup] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [scanned, setScanned] = useState(""),
    [noLock, setNoLock] = useState(false);
  // Link de activare scanat cu telefonul: /admin#cod=… Partea de după # nu ajunge la server
  // și o ștergem imediat din bara de adrese.
  useEffect(() => {
    const code = /^#cod=([\w-]{20,64})$/.exec(location.hash)?.[1];
    if (code) {
      history.replaceState(null, "", location.pathname);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setScanned(code);
      setSetup(true);
    }
    const fail = new URLSearchParams(location.search).get("intrare");
    if (fail) {
      history.replaceState(null, "", location.pathname);
      setError(GOOGLE_ERRORS[fail] || GOOGLE_ERRORS.eroare);
    }
    // calculator fără PIN/amprentă configurate: explicăm, altfel confirmarea pare doar că „nu merge”
    window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.()
      .then((ok) => setNoLock(!ok))
      .catch(() => {});
  }, []);
  async function go(code?: string) {
    setBusy(true);
    setError("");
    try {
      const { startRegistration, startAuthentication } = await import("@simplewebauthn/browser");
      const begin = await api<{ register: boolean; empty?: boolean; options: never }>("begin", { code });
      if (begin.empty) {
        setError("Niciun dispozitiv nu are încă amprenta salvată. Intră cu Google, apoi adaugă-l din Setări.");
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
            ? scanned
              ? "Apasă butonul și confirmă cu amprenta, fața sau PIN-ul cu care deblochezi telefonul."
              : "Introdu codul de activare, apoi confirmă cu amprenta, fața sau PIN-ul dispozitivului. Nu ai nevoie de parolă."
            : "Intră cu contul Google al firmei. Merge la fel pe telefon și pe computer."}
        </p>
        {!setup && (
          // navigare completă, nu <Link>: ruta trimite spre Google
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          <a className="gold" href="/api/admin/google">
            <LogIn size={18} /> Intră cu Google <ArrowRight size={18} />
          </a>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const code = String(new FormData(e.currentTarget).get("code") || "").trim();
            void go(setup ? scanned || code : undefined);
          }}
        >
          {setup && !scanned && (
            <input
              name="code"
              type="password"
              autoComplete="one-time-code"
              placeholder="Cod de activare"
              aria-label="Cod de activare"
              required
            />
          )}
          <button className={setup ? "gold" : "mtLink"} disabled={busy}>
            <KeyRound size={18} />
            {busy ? "Se verifică…" : setup ? "Activează pe acest dispozitiv" : "Intră cu amprenta sau PIN-ul"}
            {setup && <ArrowRight size={18} />}
          </button>
        </form>
        {error && <p role="alert">{error}</p>}
        {setup && noLock && (
          <p>
            Acest dispozitiv nu are încă PIN, amprentă sau față configurate. În Windows: Setări → Conturi → Opțiuni de
            conectare → PIN. Pe telefon: activează blocarea ecranului. Apoi reîncarcă pagina.
          </p>
        )}
        <button
          className="mtLink"
          onClick={() => {
            setSetup(!setup);
            setScanned("");
            setError("");
          }}
        >
          {setup ? "Am deja acces · Intră" : "Prima activare sau dispozitiv pierdut"}
        </button>
      </section>
    </main>
  );
}
