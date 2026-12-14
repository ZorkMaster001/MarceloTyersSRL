import { identify, authorized } from "@/lib/desk/auth";
import { db, day, limited, local, origin, raw, sql } from "@/lib/desk/db";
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
      const [contacts, traffic, stats] = await (
        await db()
      ).batch(
        [
          "SELECT c.*,(SELECT body FROM messages WHERE phone=c.phone ORDER BY at DESC LIMIT 1) last,(SELECT 1-outgoing FROM messages WHERE phone=c.phone ORDER BY at DESC LIMIT 1) waiting FROM contacts c ORDER BY updated DESC",
          {
            sql: "SELECT * FROM traffic WHERE day>=?",
            args: [day(now - 29 * 86400000)],
          },
          {
            sql: "SELECT (SELECT COUNT(*) FROM messages WHERE outgoing=0 AND at>=?) received,(SELECT COUNT(*) FROM audit WHERE action='connect' AND phone=?) linked",
            args: [now - 86400000, process.env.WA_PHONE_ID || ""],
          },
        ],
        "read",
      );
      return result({
        contacts: contacts.rows,
        traffic: traffic.rows,
        received: stats.rows[0].received,
        ready: configured(),
        connected: configured() && !!stats.rows[0].linked,
        today: day(),
        origin: origin(),
      });
    }
    if (action === "connect") {
      await connect();
      await sql(
        "INSERT INTO audit VALUES(?,'connect',?)",
        now,
        process.env.WA_PHONE_ID!,
      );
      return result({ ok: true });
    }
    if (typeof phone !== "string" || !/^\d{6,15}$/.test(phone))
      return result({}, 400);
    const contact = (await sql("SELECT * FROM contacts WHERE phone=?", phone))
      .rows[0];
    if (!contact) return result({}, 404);
    if (action === "thread")
      return result(
        (
          await sql(
            "SELECT * FROM messages WHERE phone=? ORDER BY at DESC LIMIT 100",
            phone,
          )
        ).rows.reverse(),
      );
    if (
      action === "save" &&
      stages.includes(stage) &&
      typeof note === "string" &&
      note.length <= 2000
    ) {
      await (
        await db()
      ).batch(
        [
          {
            sql: "UPDATE contacts SET stage=?,note=?,updated=? WHERE phone=?",
            args: [stage, note, now, phone],
          },
          { sql: "INSERT INTO audit VALUES(?,?,?)", args: [now, stage, phone] },
        ],
        "write",
      );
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
      await (
        await db()
      ).batch(
        [
          {
            sql: "INSERT INTO messages VALUES(?,?,?,?,1,'accepted')",
            args: [id, phone, body.trim(), now],
          },
          {
            sql: "UPDATE contacts SET updated=max(updated,?) WHERE phone=?",
            args: [now, phone],
          },
        ],
        "write",
      );
      return result({ ok: true });
    }
    return result({}, 400);
  } catch {
    return result({}, 503);
  }
}
