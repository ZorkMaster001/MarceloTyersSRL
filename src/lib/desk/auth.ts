import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { burst, db, hash, equal, origin, limited } from "./db";
import { googleAllowed, googleEmail, googleReady, googleStart, type GoogleState } from "./google";
import type { Device } from "./model";

// Toată starea de acces stă într-un singur document privat, citit cel mult o dată pe minut
// de fiecare instanță: secretul cu care semnăm cookie-urile, „epoca” (crește la „ieși de pe
// toate dispozitivele”) și cheile passkey. Sesiunea nu mai costă o citire la fiecare cerere.
type Key = {
  id: string;
  publickey: string;
  counter: number;
  name: string;
  created: number;
  used?: number;
};
type Keyring = { secret: string; epoch: number; keys: Key[] };
const SESSION_HOURS = 12;
let cache: { at: number; ring: Keyring } | undefined;

const ringRef = () => db().doc("private/keyring");
async function keyring(fresh = false): Promise<Keyring> {
  if (!fresh && cache && Date.now() - cache.at < 60000) return cache.ring;
  const ring = await db().runTransaction(async (tx) => {
    const [doc, old] = await tx.getAll(ringRef(), db().doc("private/owner"));
    if (doc.exists) return doc.data() as Keyring;
    // prima pornire sau migrare de la versiunea cu o singură cheie (private/owner)
    const o = old.data();
    const ring: Keyring = {
      secret: randomBytes(32).toString("base64url"),
      epoch: 1,
      keys: o?.keyid
        ? [
            {
              id: String(o.keyid),
              publickey: String(o.publickey),
              counter: Number(o.counter) || 0,
              name: "Primul dispozitiv",
              created: Date.now(),
            },
          ]
        : [],
    };
    tx.create(ringRef(), ring);
    if (old.exists) tx.delete(old.ref);
    return ring;
  });
  cache = { at: Date.now(), ring };
  return ring;
}
async function saveRing(change: (r: Keyring) => Keyring | void) {
  const ring = await db().runTransaction(async (tx) => {
    const doc = await tx.get(ringRef());
    const r = doc.data() as Keyring;
    const next = change(r) || r;
    tx.set(ringRef(), next);
    return next;
  });
  cache = { at: Date.now(), ring };
  return ring;
}

const https = () => !!origin()?.startsWith("https:");
const cookieName = (n: string) => (https() ? "__Host-mt-" : "mt-") + n;
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
const sign = (secret: string, body: string) =>
  createHmac("sha256", secret).update(body).digest("base64url");

async function setSigned(
  name: string,
  data: object,
  seconds: number,
  sameSite: "strict" | "lax" = "strict",
) {
  const { secret } = await keyring();
  const body = b64({ ...data, k: name, exp: Date.now() + seconds * 1000 });
  (await cookies()).set(cookieName(name), body + "." + sign(secret, body), {
    httpOnly: true,
    secure: https(),
    sameSite,
    path: "/",
    maxAge: seconds,
  });
}
async function getSigned(name: string, consume = false) {
  const jar = await cookies();
  const value = jar.get(cookieName(name))?.value;
  if (consume) jar.delete(cookieName(name));
  if (!value) return;
  const [body, sig] = value.split(".");
  if (!body || !sig) return;
  const ring = await keyring();
  const expected = Buffer.from(sign(ring.secret, body));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given))
    return;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    if (data.k !== name || !(data.exp > Date.now())) return;
    return { data, ring };
  } catch {
    return;
  }
}

const GOOGLE = "google:";

// Sesiune validă = semnătură corectă, neexpirată, aceeași epocă, dispozitivul încă înregistrat.
export async function session() {
  const s = await getSigned("session");
  if (!s) return;
  const { data, ring } = s;
  const dev = String(data.dev);
  const known = dev.startsWith(GOOGLE)
    ? googleAllowed(dev.slice(GOOGLE.length))
    : ring.keys.some((k) => k.id === dev);
  if (data.ep !== ring.epoch || !known) return;
  // prelungire tăcută când a trecut jumătate din durată (fără citiri în plus)
  if (data.exp - Date.now() < (SESSION_HOURS / 2) * 3600000)
    await setSigned(
      "session",
      { ep: ring.epoch, dev: data.dev },
      SESSION_HOURS * 3600,
    );
  return { device: String(data.dev) };
}
export async function logout() {
  (await cookies()).delete(cookieName("session"));
}
export async function logoutEverywhere() {
  await saveRing((r) => ({ ...r, epoch: r.epoch + 1 }));
  await audit("logout-all");
  await logout();
}
async function audit(action: string, detail = "") {
  await db()
    .collection("audit")
    .add({ at: Date.now(), action, ...(detail ? { detail } : {}) });
}

// Cod de activare: din Vercel (ADMIN_SETUP_HASH, doar cât nu există nicio cheie) sau din
// Firestore (private/setup, creat de scripts/activeaza-admin.mjs; expiră, e de unică folosință
// și merge și pentru recuperare, fiindcă doar cine are acces la proiect îl poate crea).
async function setupAllowed(code: string, ring: Keyring) {
  if (!code) return false;
  const env = process.env.ADMIN_SETUP_HASH;
  if (env && !ring.keys.length && equal(hash(code), env)) return "env";
  const doc = (await db().doc("private/setup").get()).data();
  if (doc?.hash && doc.expires > Date.now() && equal(hash(code), doc.hash))
    return "firestore";
  return false;
}

type Response = RegistrationResponseJSON | AuthenticationResponseJSON;
const rp = () => {
  const expectedOrigin = origin()!;
  return { expectedOrigin, rpID: new URL(expectedOrigin).hostname };
};
const deviceName = (n: unknown) =>
  String(n || "")
    .replace(/[^\p{L}\p{N} .,'()-]/gu, "")
    .trim()
    .slice(0, 40) || "Dispozitiv";

async function registration(ring: Keyring, kind: string) {
  const { rpID } = rp();
  const options = await generateRegistrationOptions({
    rpName: "Marcelo Tyres",
    rpID,
    userName: "Administrator Marcelo Tyres",
    userDisplayName: "Administrator",
    excludeCredentials: ring.keys.map((k) => ({ id: k.id })),
    authenticatorSelection: {
      residentKey: "required",
      userVerification: "required",
    },
  });
  await setSigned("challenge", { t: kind, c: options.challenge }, 180);
  return options;
}
async function register(response: Response, name: unknown, current?: string) {
  const { expectedOrigin, rpID } = rp();
  const ch = await getSigned("challenge", true);
  const kind = ch?.data.t;
  if (!ch || (kind !== "register" && kind !== "add")) return;
  if (kind === "add" && !current) return;
  const check = await verifyRegistrationResponse({
    response: response as RegistrationResponseJSON,
    expectedOrigin,
    expectedRPID: rpID,
    expectedChallenge: ch.data.c,
    requireUserVerification: true,
  });
  if (!check.verified) return;
  const c = check.registrationInfo.credential;
  const key: Key = {
    id: c.id,
    publickey: Buffer.from(c.publicKey).toString("base64url"),
    counter: c.counter,
    name: deviceName(name),
    created: Date.now(),
    used: Date.now(),
  };
  const ring = await saveRing((r) => {
    if (r.keys.length >= 10 || r.keys.some((k) => k.id === key.id))
      throw Error("chei");
    return { ...r, keys: [...r.keys, key] };
  });
  if (kind === "register") await db().doc("private/setup").delete();
  await audit(kind === "add" ? "device-add" : "setup", key.name);
  if (kind === "register")
    await setSigned(
      "session",
      { ep: ring.epoch, dev: key.id },
      SESSION_HOURS * 3600,
    );
  return { ok: true };
}

export async function identify(input: {
  action: string;
  code?: string;
  name?: string;
  response?: Response;
}) {
  if (await limited("auth", 150, 60000)) return;
  const ring = await keyring(true);
  if (input.action === "begin") {
    if (input.code) {
      if (!(await setupAllowed(String(input.code), ring))) return;
      return { register: true, options: await registration(ring, "register") };
    }
    if (!ring.keys.length)
      return { register: false, empty: true, google: googleReady() };
    const options = await generateAuthenticationOptions({
      rpID: rp().rpID,
      userVerification: "required",
    });
    await setSigned("challenge", { t: "login", c: options.challenge }, 180);
    return { register: false, options };
  }
  if (input.action !== "finish" || !input.response) return;
  const peek = await getSigned("challenge");
  if (peek?.data.t === "register")
    return register(input.response, input.name);
  const ch = await getSigned("challenge", true);
  if (ch?.data.t !== "login") return;
  const key = ring.keys.find((k) => k.id === input.response!.id);
  if (!key) return;
  const { expectedOrigin, rpID } = rp();
  const check = await verifyAuthenticationResponse({
    response: input.response as AuthenticationResponseJSON,
    expectedOrigin,
    expectedRPID: rpID,
    expectedChallenge: ch.data.c,
    requireUserVerification: true,
    credential: {
      id: key.id,
      publicKey: new Uint8Array(Buffer.from(key.publickey, "base64url")),
      counter: key.counter,
    },
  });
  if (!check.verified) return;
  const updated = await saveRing((r) => {
    const k = r.keys.find((x) => x.id === key.id);
    if (!k) throw Error("cheie");
    // contor anti-clonare: dacă scade sub ultima valoare, refuzăm
    if (k.counter && check.authenticationInfo.newCounter <= k.counter)
      throw Error("contor");
    k.counter = check.authenticationInfo.newCounter;
    k.used = Date.now();
  });
  await setSigned(
    "session",
    { ep: updated.epoch, dev: key.id },
    SESSION_HOURS * 3600,
  );
  return { ok: true };
}

// Intrarea cu Google. Cookie-ul de stare e Lax (nu Strict), fiindcă întoarcerea vine de pe google.com;
// ține 10 minute, e de unică folosință și leagă răspunsul de browserul care a pornit intrarea.
export async function googleBegin() {
  if (!googleReady() || burst("google", 60, 60000)) return;
  const { url, state } = googleStart();
  await setSigned("google", state, 600, "lax");
  return url;
}
export async function googleFinish(code: string, state: string) {
  if (!googleReady()) return "indisponibil";
  const s = (await getSigned("google", true))?.data as GoogleState | undefined;
  if (!s || !code || !equal(state, s.state)) return "eroare";
  if (await limited("auth", 150, 60000)) return "eroare";
  const email = await googleEmail(code, s);
  if (!email) return "eroare";
  if (!googleAllowed(email)) {
    await audit("google-refuzat");
    return "refuzat";
  }
  const { epoch } = await keyring(true);
  await setSigned("session", { ep: epoch, dev: GOOGLE + email }, SESSION_HOURS * 3600);
  await audit("google-intrare");
  return "ok";
}

// Adăugarea unui dispozitiv nou (ex. telefonul) dintr-o sesiune deja deschisă.
export async function addDeviceBegin() {
  if (await limited("auth", 150, 60000)) return;
  return { options: await registration(await keyring(true), "add") };
}
export async function addDeviceFinish(response: Response, name: unknown) {
  const s = await session();
  if (!s) return;
  return register(response, name, s.device);
}
export async function devices(current: string): Promise<Device[]> {
  const ring = await keyring(true);
  return ring.keys.map((k) => ({
    id: k.id,
    name: k.name,
    created: k.created,
    used: k.used,
    current: k.id === current,
  }));
}
export async function removeDevice(id: string) {
  await saveRing((r) => {
    if (r.keys.length <= 1) throw Error("ultima");
    return { ...r, keys: r.keys.filter((k) => k.id !== id) };
  });
  await audit("device-remove");
}
export async function renameDevice(id: string, name: unknown) {
  await saveRing((r) => {
    const k = r.keys.find((x) => x.id === id);
    if (k) k.name = deviceName(name);
  });
}
