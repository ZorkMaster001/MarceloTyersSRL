import { FieldValue } from "@google-cloud/firestore";
import { day, db, hash } from "./db";
import type { Message } from "./model";

// O tranzacție pe mesaj: 2 citiri (clientul + mesajul, pentru deduplicare) și 2 scrieri,
// plus una pentru statistica zilei la mesajele primite (câte mesaje și câți oameni au scris).
export async function storeMessage(message: Message, profile?: string) {
  const { phone, id, at, body, outgoing } = message;
  const contact = db().collection("contacts").doc(phone);
  const ref = contact.collection("messages").doc(hash(id));
  await db().runTransaction(async (tx) => {
    const [old, copy] = await tx.getAll(contact, ref);
    if (copy.exists) return;
    const data = old.data();
    tx.create(ref, message);
    const now = Date.now();
    const incoming = !outgoing && at >= (data?.lastin || 0);
    if (!outgoing) {
      const today = day(at);
      const firstToday = incoming && (!data?.lastin || day(data.lastin) !== today);
      tx.set(
        db().collection("traffic").doc(today),
        {
          day: today,
          inbox: {
            messages: FieldValue.increment(1),
            ...(firstToday ? { people: FieldValue.increment(1) } : {}),
          },
        },
        { merge: true },
      );
    }
    tx.set(
      contact,
      {
        phone,
        updated: Math.max(data?.updated || 0, now),
        ...(!data
          ? {
              name: profile || "+" + phone,
              note: "",
              source: outgoing ? "manual" : "whatsapp",
              created: now,
              lastin: 0,
            }
          : {}),
        ...(data?.deleted ? { deleted: false } : {}),
        ...(incoming
          ? {
              lastin: at,
              ...(profile ? { profile } : {}),
              // numele rămâne cel ales în panou; doar un nume provizoriu (numărul) e înlocuit
              ...(profile && data && (!data.name || data.name === "+" + phone)
                ? { name: profile }
                : {}),
            }
          : {}),
        ...(at >= (data?.lastAt || 0)
          ? { last: body.slice(0, 200), lastAt: at, waiting: 1 - outgoing }
          : {}),
      },
      { merge: true },
    );
  });
}

export async function updateReceipt(phone: string, id: string, state: string) {
  if (!/^\d{6,15}$/.test(phone) || !id) return;
  const ref = db()
    .collection("contacts")
    .doc(phone)
    .collection("messages")
    .doc(hash(id));
  await db().runTransaction(async (tx) => {
    const message = (await tx.get(ref)).data();
    if (
      message?.outgoing &&
      message.state !== "read" &&
      (message.state !== "delivered" || state === "read")
    )
      tx.update(ref, { state });
  });
}

// Panoul arată „ultimul eveniment primit de la Meta”; scriem cel mult o dată la 10 minute.
let lastBeat = 0;
export async function heartbeat() {
  if (Date.now() - lastBeat < 600000) return;
  lastBeat = Date.now();
  await db()
    .doc("private/whatsapp")
    .set({ webhook: lastBeat }, { merge: true });
}
