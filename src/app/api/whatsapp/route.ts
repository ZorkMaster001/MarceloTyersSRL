import { createHmac } from "node:crypto";
import { db, sql, origin, equal, raw } from "@/lib/desk/db";
const { WA_APP_SECRET, WA_VERIFY_TOKEN, WA_PHONE_ID, WA_WABA_ID } = process.env;
export function GET(req: Request) {
  const query = new URL(req.url).searchParams;
  const challenge = query.get("hub.challenge") || "";
  if (
    !origin() ||
    !WA_VERIFY_TOKEN ||
    query.get("hub.mode") !== "subscribe" ||
    !equal(query.get("hub.verify_token") || "", WA_VERIFY_TOKEN) ||
    !/^\d+$/.test(challenge)
  )
    return new Response(null, { status: 403 });
  return new Response(challenge, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(req: Request) {
  if (!origin() || !WA_APP_SECRET || !WA_PHONE_ID || !WA_WABA_ID)
    return new Response(null, { status: 403 });
  const bytes = await raw(req, 1048576).catch(() => null);
  if (
    !bytes ||
    !equal(
      req.headers.get("x-hub-signature-256") || "",
      "sha256=" +
        createHmac("sha256", WA_APP_SECRET).update(bytes).digest("hex"),
    )
  )
    return new Response(null, { status: 403 });
  try {
    const payload = JSON.parse(bytes.toString());
    if (payload.object !== "whatsapp_business_account")
      return new Response(null, { status: 400 });
    for (const entry of payload.entry || [])
      for (const change of entry.changes || []) {
        const v = change.value;
        if (
          entry.id !== WA_WABA_ID ||
          change.field !== "messages" ||
          v?.metadata?.phone_number_id !== WA_PHONE_ID
        )
          continue;
        for (const m of v.messages || []) {
          const at = Number(m.timestamp) * 1000;
          if (
            !m.id ||
            !/^\d{6,15}$/.test(m.from) ||
            !Number.isSafeInteger(at) ||
            at > Date.now() + 60000 ||
            at < Date.now() - 90 * 86400000
          )
            continue;
          const name = String(
            v.contacts?.find((c: { wa_id: string }) => c.wa_id === m.from)
              ?.profile?.name || m.from,
          ).slice(0, 100);
          const body = String(
            m.text?.body ||
              m.button?.text ||
              m.interactive?.button_reply?.title ||
              m.interactive?.list_reply?.title ||
              "[Mesaj " + m.type + "]",
          ).slice(0, 5000);
          await (
            await db()
          ).batch(
            [
              {
                sql: "INSERT OR IGNORE INTO messages VALUES(?,?,?,?,0,'Primit')",
                args: [m.id, m.from, body, at],
              },
              {
                sql: "INSERT INTO contacts(phone,name,lastin,updated) SELECT ?,?,?,? WHERE changes()=1 ON CONFLICT(phone) DO UPDATE SET lastin=excluded.lastin,name=excluded.name,updated=max(updated,excluded.updated),stage=CASE WHEN stage='Livrat' THEN 'Nou' ELSE stage END WHERE excluded.lastin>lastin",
                args: [m.from, name, at, at],
              },
            ],
            "write",
          );
        }
        for (const s of v.statuses || []) {
          if (["sent", "delivered", "read", "failed"].includes(s.status))
            await sql(
              "UPDATE messages SET state=? WHERE outgoing=1 AND id=? AND phone=? AND state!='read' AND (state!='delivered' OR ?='read')",
              s.status,
              s.id,
              s.recipient_id,
              s.status,
            );
        }
      }
    return new Response("OK");
  } catch {
    return new Response(null, { status: 503 });
  }
}
