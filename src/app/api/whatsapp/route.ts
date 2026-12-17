import { createHmac } from "node:crypto";
import { after } from "next/server";
import { readConversation } from "@/lib/desk/ai";
import { heartbeat, storeMessage, updateReceipt } from "@/lib/desk/messages";
import { origin, equal, raw } from "@/lib/desk/db";
import { verifyToken } from "@/lib/desk/meta";

// Verificarea webhook-ului de către Meta (o singură dată, la configurare).
export function GET(req: Request) {
  const query = new URL(req.url).searchParams;
  const challenge = query.get("hub.challenge") || "";
  const token = verifyToken();
  if (
    !origin() ||
    !token ||
    query.get("hub.mode") !== "subscribe" ||
    !equal(query.get("hub.verify_token") || "", token) ||
    !/^\d+$/.test(challenge)
  )
    return new Response(null, { status: 403 });
  return new Response(challenge, { headers: { "Cache-Control": "no-store" } });
}

// Notificări: acceptate doar cu semnătura HMAC a aplicației Meta.
export async function POST(req: Request) {
  const { WA_APP_SECRET, WA_PHONE_ID, WA_WABA_ID } = process.env;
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
    let ours = false;
    const fresh = new Map<string, number>();
    for (const entry of payload.entry || [])
      for (const change of entry.changes || []) {
        const v = change.value;
        if (
          entry.id !== WA_WABA_ID ||
          change.field !== "messages" ||
          v?.metadata?.phone_number_id !== WA_PHONE_ID
        )
          continue;
        ours = true;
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
          const profile = String(
            v.contacts?.find((c: { wa_id: string }) => c.wa_id === m.from)
              ?.profile?.name || "",
          )
            .replace(/[\u0000-\u001f]/g, "")
            .slice(0, 100);
          const media: Record<string, string> = {
            image: "Fotografie",
            video: "Video",
            audio: "Mesaj vocal",
            document: "Document",
            sticker: "Sticker",
            location: "Locație",
            contacts: "Contact",
          };
          const body = String(
            m.text?.body ||
              m.button?.text ||
              m.interactive?.button_reply?.title ||
              m.interactive?.list_reply?.title ||
              (m.location
                ? `[Locație] ${m.location.name || ""} https://maps.google.com/?q=${Number(m.location.latitude)},${Number(m.location.longitude)}`
                : "") ||
              (m[m.type]?.caption ? `[${media[m.type] || m.type}] ${m[m.type].caption}` : "") ||
              "[" + (media[m.type] || "Mesaj " + m.type) + "]",
          ).slice(0, 5000);
          await storeMessage(
            { id: m.id, phone: m.from, body, at, outgoing: 0, state: "Primit" },
            profile,
          );
          fresh.set(m.from, Math.max(at, fresh.get(m.from) || 0));
        }
        for (const s of v.statuses || []) {
          if (["sent", "delivered", "read", "failed"].includes(s.status))
            await updateReceipt(s.recipient_id, s.id, s.status);
        }
      }
    if (ours) await heartbeat().catch(() => {});
    // după răspunsul către Meta, ca sortarea să nu întârzie confirmarea primirii
    if (fresh.size)
      after(async () => {
        for (const [phone, at] of fresh) await readConversation(phone, at).catch(() => {});
      });
    return new Response("OK");
  } catch {
    // 503 = Meta reîncearcă mai târziu; nimic nu se pierde
    return new Response(null, { status: 503 });
  }
}
