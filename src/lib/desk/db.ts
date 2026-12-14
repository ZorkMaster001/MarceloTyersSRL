import { Firestore } from "@google-cloud/firestore";
import { createHash, timingSafeEqual } from "node:crypto";

export function origin() {
  const url = process.env.ADMIN_ORIGIN;
  if (
    !url ||
    (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")
  )
    return;
  const u = new URL(url);
  if (
    u.origin === url &&
    (u.protocol === "https:" ||
      (!process.env.VERCEL &&
        u.hostname === "localhost" &&
        u.protocol === "http:"))
  )
    return url;
}

let connection: Firestore | undefined;
export const projectId = "marcelo-tyres-srl";

// Trei moduri, în ordinea preferinței:
//  1. emulator local (doar localhost, proiect demo-*);
//  2. Vercel OIDC + Workload Identity Federation: niciun secret permanent stocat. Vercel
//     emite un token scurt per cerere, Google îl schimbă pe acces temporar la un cont de
//     serviciu care are doar rolul Cloud Datastore User;
//  3. FIREBASE_SERVICE_ACCOUNT (JSON cu cheie), ca variantă de rezervă.
export function credentialMode() {
  if (process.env.FIRESTORE_EMULATOR_HOST) return "emulator";
  if (process.env.GCP_WORKLOAD_PROVIDER && process.env.GCP_SERVICE_ACCOUNT)
    return "oidc";
  if (process.env.FIREBASE_SERVICE_ACCOUNT) return "key";
  return "";
}

export function db() {
  if (!origin()) throw Error("ADMIN_ORIGIN");
  if (connection) return connection;
  const mode = credentialMode();
  if (mode === "emulator") {
    const host = process.env.FIRESTORE_EMULATOR_HOST!;
    const demo = process.env.GCLOUD_PROJECT || "demo-marcelo";
    if (
      process.env.VERCEL ||
      !/^127\.0\.0\.1:\d+$/.test(host) ||
      !/^demo-[a-z0-9-]+$/.test(demo) ||
      !origin()?.startsWith("http://localhost:")
    )
      throw Error("Emulator local invalid");
    return (connection = new Firestore({ projectId: demo }));
  }
  if (mode === "oidc") {
    // încărcate doar aici, ca emulatorul și testele să nu depindă de ele
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { ExternalAccountClient } = require("google-auth-library");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getVercelOidcToken } = require("@vercel/oidc");
    const provider = process.env.GCP_WORKLOAD_PROVIDER!;
    const account = process.env.GCP_SERVICE_ACCOUNT!;
    if (
      !/^projects\/\d+\/locations\/global\/workloadIdentityPools\/[\w-]+\/providers\/[\w-]+$/.test(
        provider,
      ) ||
      !account.endsWith("@" + projectId + ".iam.gserviceaccount.com")
    )
      throw Error("Configurare OIDC invalidă");
    const authClient = ExternalAccountClient.fromJSON({
      type: "external_account",
      audience: "//iam.googleapis.com/" + provider,
      subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
      token_url: "https://sts.googleapis.com/v1/token",
      service_account_impersonation_url:
        "https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/" +
        account +
        ":generateAccessToken",
      subject_token_supplier: { getSubjectToken: () => getVercelOidcToken() },
    });
    return (connection = new Firestore({
      projectId,
      authClient,
      preferRest: true,
    }));
  }
  if (mode === "key") {
    const { project_id, client_email, private_key } = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT!,
    );
    if (project_id !== projectId || !client_email || !private_key)
      throw Error("Proiect Firebase invalid");
    return (connection = new Firestore({
      projectId,
      credentials: { client_email, private_key },
      preferRest: true,
    }));
  }
  throw Error("Lipsește configurarea Firebase");
}
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const equal = (a: string, b: string) =>
  timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
export function day(time = Date.now()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Bucharest",
  }).format(time);
}
// Limită partajată între instanțe (1 citire + 1 scriere): doar pentru autentificare.
export async function limited(key: string, max: number, period: number) {
  const slot = Math.floor(Date.now() / period);
  const ref = db().collection("limits").doc(key);
  return db().runTransaction(async (tx) => {
    const data = (await tx.get(ref)).data();
    const count = data?.slot === slot ? Number(data.count) : 0;
    if (count >= max) return true;
    tx.set(ref, { slot, count: count + 1 });
    return false;
  });
}
// Limită în memoria instanței: zero citiri, suficientă pentru trafic și trimiteri.
const buckets = new Map<string, { slot: number; count: number }>();
export function burst(key: string, max: number, period: number) {
  const slot = Math.floor(Date.now() / period);
  const b = buckets.get(key);
  const count = b?.slot === slot ? b.count : 0;
  if (count >= max) return true;
  buckets.set(key, { slot, count: count + 1 });
  if (buckets.size > 5000) buckets.clear();
  return false;
}
export function local(req: Request) {
  const site = origin();
  return (
    site &&
    req.headers.get("origin") === site &&
    req.headers.get("host") === new URL(site).host &&
    req.headers.get("content-type")?.split(";")[0] === "application/json"
  );
}
export async function raw(req: Request, max: number) {
  const stream = req.body?.getReader();
  if (!stream) throw Error();
  const parts: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await stream.read();
    if (done) break;
    if ((size += value.length) > max) {
      await stream.cancel();
      throw Error();
    }
    parts.push(value);
  }
  return Buffer.concat(parts);
}
