import { storeMessage } from "@/lib/desk/messages";
import {
  addDeviceBegin,
  addDeviceFinish,
  devices,
  identify,
  logout,
  logoutEverywhere,
  removeDevice,
  renameDevice,
  session,
} from "@/lib/desk/auth";
import {
  burst,
  credentialMode,
  db,
  day,
  local,
  origin,
  raw,
} from "@/lib/desk/db";
import { aiReady } from "@/lib/desk/ai";
import { check, configured, send, settings, verifyToken } from "@/lib/desk/meta";
import {
  normalizePhone,
  stages,
  statuses,
  type Contact,
  type Lead,
  type Order,
  type Stage,
} from "@/lib/desk/model";

const result = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const text = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/\u0000/g, "").trim().slice(0, max) : "";
const num = (v: unknown, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= max ? Math.round(n * 100) / 100 : undefined;
};

// Starea WhatsApp se citește cel mult o dată la 5 minute per instanță.
let waCache: { at: number; data: Record<string, number | string> } | undefined;
async function waDoc(fresh = false) {
  if (!fresh && waCache && Date.now() - waCache.at < 300000) return waCache.data;
  const data = (await db().doc("private/whatsapp").get()).data() || {};
  waCache = { at: Date.now(), data };
  return data;
}
async function wa(fresh = false) {
  const doc = await waDoc(fresh);
  return {
    ready: configured(),
    connected: configured() && doc.phone === process.env.WA_PHONE_ID,
  };
}

// Cererile de pe site se șterg după 12 luni (promisiunea din pagina Confidențialitate).
const LEAD_DAYS = 365;
async function purgeLeads(now: number) {
  const old = await db()
    .collection("leads")
    .where("at", "<", now - LEAD_DAYS * 86400000)
    .limit(100)
    .get();
  if (old.empty) return;
  const batch = db().batch();
  old.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}
// O comandă confirmată face omul „Client”, dacă nu a ales cineva altceva în panou.
async function becomesClient(phone: string, c: Contact, stage: Stage, now: number) {
  if (!["Confirmat", "În livrare", "Livrat"].includes(stage) || c.statusBy === "om" || c.status === "Client") return;
  await db()
    .collection("contacts")
    .doc(phone)
    .update({ status: "Client", statusBy: "comanda", updated: now });
}
const leadId = (v: unknown) => (typeof v === "string" && /^[a-f0-9]{32}$/.test(v) ? v : "");

export async function POST(req: Request) {
  if (!local(req)) return result({}, 403);
  const data = await raw(req, 16384)
    .then((b) => JSON.parse(b.toString()))
    .catch(() => null);
  if (!data || typeof data.action !== "string") return result({}, 400);
  const { action } = data;
  try {
    if (action === "begin" || action === "finish") {
      const response = await identify(data).catch(() => null);
      return response ? result(response) : result({}, 401);
    }
    const s = await session();
    if (!s) return result({}, 401);
    const now = Date.now();

    switch (action) {
      case "logout":
        await logout();
        return result({ ok: true });
      case "logoutAll":
        await logoutEverywhere();
        return result({ ok: true });

      // Sincronizare: prima dată totul, apoi doar ce s-a schimbat (o citire pe interogare
      // goală). Ștergerile definitive apar la următoarea sincronizare completă.
      case "sync": {
        const since = Number(data.since) || 0;
        const full = since <= 0;
        const after = since - 5000; // marjă pentru ceasurile instanțelor
        const [contacts, orders, leads] = await Promise.all([
          full
            ? db().collection("contacts").get()
            : db().collection("contacts").where("updated", ">", after).get(),
          full
            ? db().collection("orders").where("deleted", "==", false).get()
            : db().collection("orders").where("updated", ">", after).get(),
          db()
            .collection("leads")
            .where("updated", ">", full ? now - LEAD_DAYS * 86400000 : after)
            .get(),
        ]);
        if (full) await purgeLeads(now);
        return result({
          contacts: contacts.docs.map((d) => d.data() as Contact),
          orders: orders.docs.map((d) => ({ ...(d.data() as Order), id: d.id })),
          leads: leads.docs
            .map((d) => ({ ...(d.data() as Lead), id: d.id }))
            .filter((l) => !full || !l.deleted),
          at: now,
          full,
          ai: aiReady(),
          wa: await wa(),
          today: day(now),
        });
      }

      case "thread": {
        const phone = normalizePhone(data.phone);
        if (!phone) return result({}, 400);
        let q = db()
          .collection("contacts")
          .doc(phone)
          .collection("messages")
          .orderBy("at", "desc")
          .limit(60);
        if (Number(data.before) > 0) q = q.where("at", "<", Number(data.before));
        const docs = (await q.get()).docs.map((d) => d.data());
        return result({ messages: docs.reverse(), more: docs.length === 60 });
      }

      case "stats": {
        const days = Math.min(90, Math.max(7, Number(data.days) || 30));
        const traffic = await db()
          .collection("traffic")
          .where("day", ">=", day(now - (days - 1) * 86400000))
          .get();
        return result({
          // mesaje primite cu adevărat pe WhatsApp, nu clickuri
          inbox: traffic.docs.map((d) => ({
            day: d.id,
            messages: Number(d.get("inbox.messages")) || 0,
            people: Number(d.get("inbox.people")) || 0,
          })),
          traffic: traffic.docs.flatMap((d) =>
            Object.entries(
              (d.get("counts") || {}) as Record<string, Record<string, number>>,
            ).flatMap(([path, events]) =>
              Object.entries(events).map(([event, n]) => ({
                day: d.id,
                path,
                event,
                n,
              })),
            ),
          ),
        });
      }

      case "contact.save": {
        const phone = normalizePhone(data.phone);
        if (!phone) return result({ error: "phone" }, 400);
        const ref = db().collection("contacts").doc(phone);
        const fields = {
          name: text(data.name, 80) || "+" + phone,
          company: text(data.company, 80),
          city: text(data.city, 60),
          address: text(data.address, 300),
          note: text(data.note, 3000),
          tags: Array.isArray(data.tags)
            ? [...new Set(data.tags.map((t: unknown) => text(t, 24)).filter(Boolean))].slice(0, 8)
            : [],
          updated: now,
        };
        if (data.create) {
          const created = await db().runTransaction(async (tx) => {
            const old = await tx.get(ref);
            if (old.exists && !old.get("deleted")) return false;
            tx.set(ref, {
              ...fields,
              phone,
              source: "manual",
              created: now,
              lastin: 0,
              last: "",
              waiting: 0,
              deleted: false,
            });
            return true;
          });
          return created ? result({ ok: true, phone }) : result({ error: "exists", phone }, 409);
        }
        await ref.update(fields);
        return result({ ok: true, phone });
      }

      case "contact.status": {
        const phone = normalizePhone(data.phone);
        if (!phone || !statuses.includes(data.status)) return result({}, 400);
        await db()
          .collection("contacts")
          .doc(phone)
          .update({ status: data.status, statusBy: "om", updated: now });
        return result({ ok: true });
      }

      case "contact.done": {
        const phone = normalizePhone(data.phone);
        if (!phone) return result({}, 400);
        await db()
          .collection("contacts")
          .doc(phone)
          .update({ waiting: 0, updated: now });
        return result({ ok: true });
      }

      case "lead.done": {
        const id = leadId(data.id);
        if (!id) return result({}, 400);
        await db().collection("leads").doc(id).update({ done: data.done === true, updated: now });
        return result({ ok: true });
      }
      // Datele personale dispar imediat; rămâne doar marcajul, ca celelalte dispozitive să afle.
      case "lead.delete": {
        const id = leadId(data.id);
        if (!id) return result({}, 400);
        await db().collection("leads").doc(id).set({ deleted: true, at: now, updated: now });
        return result({ ok: true });
      }

      // Ștergere definitivă (dreptul de ștergere): mesaje, comenzi, cereri și fișa clientului.
      case "contact.delete": {
        const phone = normalizePhone(data.phone);
        if (!phone) return result({}, 400);
        const ref = db().collection("contacts").doc(phone);
        await db().recursiveDelete(ref);
        const orders = await db().collection("orders").where("phone", "==", phone).get();
        const leads = await db().collection("leads").where("phone", "==", phone).get();
        const batch = db().batch();
        orders.docs.forEach((d) => batch.delete(d.ref));
        leads.docs.forEach((d) => batch.set(d.ref, { deleted: true, at: now, updated: now }));
        batch.create(db().collection("audit").doc(), { at: now, action: "contact-delete" });
        await batch.commit();
        return result({ ok: true });
      }

      case "order.save": {
        const phone = normalizePhone(data.phone);
        const stage = stages.includes(data.stage) ? (data.stage as Stage) : "Nou";
        const title = text(data.title, 160);
        if (!phone || !title) return result({ error: "fields" }, 400);
        const contact = await db().collection("contacts").doc(phone).get();
        if (!contact.exists || contact.get("deleted")) return result({}, 404);
        const fields = {
          phone,
          title,
          size: text(data.size, 60),
          qty: num(data.qty, 10000) ?? 0,
          value: num(data.value, 10000000) ?? 0,
          stage,
          address: text(data.address, 300),
          due: /^\d{4}-\d{2}-\d{2}$/.test(data.due) ? data.due : "",
          note: text(data.note, 2000),
          updated: now,
          deleted: false,
        };
        const id = text(data.id, 40);
        if (!id) {
          const ref = db().collection("orders").doc();
          await ref.create({ ...fields, created: now, history: [{ at: now, stage }] });
          await becomesClient(phone, contact.data() as Contact, stage, now);
          return result({ ok: true, id: ref.id });
        }
        const ref = db().collection("orders").doc(id);
        await db().runTransaction(async (tx) => {
          const old = (await tx.get(ref)).data() as Order | undefined;
          if (!old || old.deleted) throw Error("404");
          tx.update(ref, {
            ...fields,
            phone: old.phone, // o comandă nu se mută la alt client
            history:
              old.stage === stage
                ? old.history
                : [...(old.history || []), { at: now, stage }].slice(-30),
          });
        });
        await becomesClient(phone, contact.data() as Contact, stage, now);
        return result({ ok: true, id });
      }

      case "order.delete": {
        const id = text(data.id, 40);
        if (!id) return result({}, 400);
        await db().collection("orders").doc(id).update({ deleted: true, updated: now });
        return result({ ok: true });
      }

      case "send": {
        const phone = normalizePhone(data.phone);
        const body = text(data.body, 4096);
        if (!phone || !body) return result({}, 400);
        const contact = (await db().collection("contacts").doc(phone).get()).data();
        if (!contact) return result({}, 404);
        if (now - Number(contact.lastin) >= 86400000) return result({ error: "window" }, 409);
        if (burst("send", 30, 60000)) return result({}, 429);
        const id = await send(phone, body);
        await storeMessage({ id, phone, body, at: now, outgoing: 1, state: "accepted" });
        return result({ ok: true });
      }

      case "wa.status": {
        const doc = await waDoc(true);
        const site = origin()!;
        return result({
          settings: settings(),
          ready: configured(),
          connected: configured() && doc.phone === process.env.WA_PHONE_ID,
          checked: Number(doc.at) || 0,
          webhook: Number(doc.webhook) || 0,
          url: site + "/api/whatsapp",
          verify: configured() || process.env.WA_APP_SECRET ? verifyToken() : "",
          database: credentialMode(),
        });
      }

      case "wa.check": {
        if (!configured()) return result({ ok: false, steps: [] });
        const report = await check();
        if (report.ok)
          await db()
            .doc("private/whatsapp")
            .set({ at: now, phone: process.env.WA_PHONE_ID! }, { merge: true });
        await waDoc(true);
        return result(report);
      }

      case "devices":
        return result({ devices: await devices(s.device) });
      case "device.begin": {
        const r = await addDeviceBegin();
        return r ? result(r) : result({}, 429);
      }
      case "device.finish": {
        const r = await addDeviceFinish(data.response, data.name).catch(() => null);
        return r ? result(r) : result({}, 400);
      }
      case "device.remove":
        await removeDevice(text(data.id, 200));
        return result({ ok: true });
      case "device.rename":
        await renameDevice(text(data.id, 200), data.name);
        return result({ ok: true });
    }
    return result({}, 400);
  } catch (e) {
    if (e instanceof Error && e.message === "404") return result({}, 404);
    return result({}, 503);
  }
}
