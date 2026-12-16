import { createHash, randomBytes } from "node:crypto";
import { OAuth2Client } from "google-auth-library";
import { origin } from "./db";

// Intrarea cu Google: flux standard pe server (authorization code + PKCE + state + nonce).
// Intră doar adresele din ADMIN_GOOGLE_EMAILS, separate prin virgulă. Scoaterea unei adrese
// de acolo (și redeploy) îi invalidează și sesiunile deschise.
const env = () => ({
  id: process.env.GOOGLE_CLIENT_ID || "",
  secret: process.env.GOOGLE_CLIENT_SECRET || "",
  emails: (process.env.ADMIN_GOOGLE_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
});
export function googleReady() {
  const e = env();
  return !!(origin() && e.id && e.secret && e.emails.length);
}
export const googleAllowed = (email: string) =>
  googleReady() && env().emails.includes(email.toLowerCase());
const redirectUri = () => origin() + "/api/admin/google";

export type GoogleState = { state: string; nonce: string; verifier: string };
export function googleStart() {
  const random = () => randomBytes(32).toString("base64url");
  const s: GoogleState = { state: random(), nonce: random(), verifier: random() };
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: env().id,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: "openid email",
    state: s.state,
    nonce: s.nonce,
    code_challenge: createHash("sha256").update(s.verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return { url: url.toString(), state: s };
}

// Întoarce adresa confirmată de Google sau undefined. Nu aruncă detalii spre browser.
export async function googleEmail(code: string, s: GoogleState) {
  const { id, secret } = env();
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: id,
      client_secret: secret,
      redirect_uri: redirectUri(),
      grant_type: "authorization_code",
      code_verifier: s.verifier,
    }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  const { id_token } = await res.json();
  if (!res.ok || typeof id_token !== "string") return;
  // semnătura, emitentul, destinatarul și expirarea sunt verificate de biblioteca Google
  const ticket = await new OAuth2Client().verifyIdToken({ idToken: id_token, audience: id });
  const p = ticket.getPayload();
  if (!p?.email || p.email_verified !== true || p.nonce !== s.nonce) return;
  return p.email.toLowerCase();
}
