import { storeMessage } from "@/lib/desk/messages";
import { identify, authorized } from "@/lib/desk/auth";
import { db, day, limited, local, origin, raw } from "@/lib/desk/db";
import { configured, connect, send } from "@/lib/desk/meta";
import { stages } from "@/lib/desk/model";

const result = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(req: Request) {
  if (!local(req)) return result({}, 403);
  const data = await raw(req, 16384)
    .then((b) => JSON.parse(b.toString()))
    .catch(() => null);
  if (!data) return result({}, 400);
  const { action, phone, stage, note, body } = data;
  try {
    if (action === "begin" || action === "finish") {
      const response = await identify(data).catch(() => null);
      return response ? result(response) : result({}, 401);
    }
    if (!(await authorized(action === "logout"))) return result({}, 401);
    if (action === "logout") return result({ ok: true });
    const now = Date.now();
    if (action === "overview") {
      const [contacts, traffic, received, link] = await Promise.all([
        db().collection("contacts").orderBy("updated", "desc").get(),
        db()
          .collection("traffic")
          .where("day", ">=", day(now - 29 * 86400000))
          .get(),
        db()
          .collection("incoming")
          .where("at", ">=", now - 86400000)
          .count()
          .get(),
        db().doc("private/whatsapp").get(),
      ]);
      return result({
        contacts: contacts.docs.map((d) => d.data()),
        traffic: traffic.docs.flatMap((d) =>
          Object.entries(
            d.get("counts") as Record<string, Record<string, number>>,
          ).flatMap(([path, events]) =>
            Object.entries(events).map(([event, n]) => ({
              day: d.id,
              path,
              event,
              n,
            })),
          ),
        ),
        received: received.data().count,
        ready: configured(),
        connected:
          configured() && link.get("phone") === process.env.WA_PHONE_ID,
        today: day(),
        origin: origin(),
      });
    }
    if (action === "connect") {
      await connect();
      await db()
        .doc("private/whatsapp")
        .set({ at: now, phone: process.env.WA_PHONE_ID! });
      return result({ ok: true });
    }
    if (typeof phone !== "string" || !/^\d{6,15}$/.test(phone))
      return result({}, 400);
    const ref = db().collection("contacts").doc(phone);
    const contact = (await ref.get()).data();
    if (!contact) return result({}, 404);
    if (action === "thread")
      return result(
        (
          await ref
            .collection("messages")
            .orderBy("at", "desc")
            .limit(100)
            .get()
        ).docs
          .map((doc) => doc.data())
          .reverse(),
      );
    if (
      action === "save" &&
      stages.includes(stage) &&
      typeof note === "string" &&
      note.length <= 2000
    ) {
      const batch = db().batch();
      batch.update(ref, { stage, note, updated: now });
      batch.create(db().collection("audit").doc(), {
        phone,
        at: now,
        action: stage,
      });
      await batch.commit();
      return result({ ok: true });
    }
    if (
      action === "send" &&
      typeof body === "string" &&
      body.trim() &&
      body.length <= 4096
    ) {
      if (now - Number(contact.lastin) >= 86400000) return result({}, 409);
      if (await limited("send", 30, 60000)) return result({}, 429);
      const id = await send(phone, body.trim());
      await storeMessage({
        id,
        phone,
        body: body.trim(),
        at: now,
        outgoing: 1,
        state: "accepted",
      });
      return result({ ok: true });
    }
    return result({}, 400);
  } catch {
    return result({}, 503);
  }
}
