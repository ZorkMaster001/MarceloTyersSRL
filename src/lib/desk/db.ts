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
export function db() {
  if (!origin()) throw Error("ADMIN_ORIGIN");
  if (connection) return connection;
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  if (host) {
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
  const secret = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!secret) throw Error("Lipsește configurarea Firebase");
  const { project_id, client_email, private_key } = JSON.parse(secret);
  if (project_id !== projectId || !client_email || !private_key)
    throw Error("Proiect Firebase invalid");
  return (connection = new Firestore({
    projectId,
    credentials: { client_email, private_key },
    preferRest: true,
  }));
}
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const equal = (a: string, b: string) =>
  timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
export function day(time = Date.now()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Bucharest",
  }).format(time);
}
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
