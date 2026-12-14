import { createClient, type Client, type InValue } from "@libsql/client";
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

let connection: Promise<Client> | undefined;
async function open() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (
    !origin() ||
    !(
      (url?.startsWith("libsql://") && authToken) ||
      (!process.env.VERCEL &&
        (url === "file:admin-local.db" ||
          /^file:\.next\/admin-test-[a-f0-9-]+\.db$/.test(url || "")))
    )
  )
    throw Error("config");
  const client = createClient({ url: url!, authToken });
  await client.batch(
    [
      "CREATE TABLE IF NOT EXISTS owner (id INTEGER PRIMARY KEY CHECK(id=1), keyid TEXT UNIQUE, publickey TEXT, counter INTEGER)",
      "CREATE TABLE IF NOT EXISTS tokens (hash TEXT PRIMARY KEY, kind TEXT, value TEXT, expires INTEGER)",
      "CREATE TABLE IF NOT EXISTS limits (bucket TEXT PRIMARY KEY, count INTEGER, expires INTEGER)",
      "CREATE TABLE IF NOT EXISTS traffic (day TEXT, path TEXT, event TEXT, n INTEGER, PRIMARY KEY(day,path,event))",
      "CREATE TABLE IF NOT EXISTS contacts (phone TEXT PRIMARY KEY, name TEXT, lastin INTEGER, stage TEXT DEFAULT 'Nou', note TEXT DEFAULT '', updated INTEGER)",
      "CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, phone TEXT, body TEXT, at INTEGER, outgoing INTEGER, state TEXT)",
      "CREATE INDEX IF NOT EXISTS thread ON messages(phone,at)",
      "CREATE TABLE IF NOT EXISTS audit (at INTEGER, action TEXT, phone TEXT)",
    ],
    "write",
  );
  return client;
}
export function db() {
  return (connection ??= open().catch((e) => {
    connection = undefined;
    throw e;
  }));
}
export async function sql(sql: string, ...args: InValue[]) {
  return (await db()).execute({ sql, args });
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
  const result = await sql(
    "INSERT INTO limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count",
    key + ":" + slot,
    (slot + 1) * period,
  );
  return Number(result.rows[0].count) > max;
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
