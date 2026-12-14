import { db, hash } from "./db";
import type { Message } from "./model";
export async function storeMessage(message: Message, name?: string) {
  const { phone, id, at, body, outgoing } = message;
  const contact = db().collection("contacts").doc(phone);
  const ref = contact.collection("messages").doc(hash(id));
  await db().runTransaction(async (tx) => {
    const [old, copy] = await tx.getAll(contact, ref);
    if (copy.exists) return;
    const data = old.data();
    tx.create(ref, message);
    if (!outgoing) tx.create(db().collection("incoming").doc(hash(id)), { at });
    tx.set(
      contact,
      {
        phone,
        updated: Math.max(data?.updated || 0, at),
        ...(!data ? { stage: "Nou", note: "" } : {}),
        ...(!outgoing && at >= (data?.lastin || 0)
          ? {
              name: name || phone,
              lastin: at,
              ...(data?.stage === "Livrat" && at > data.updated
                ? { stage: "Nou" }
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
