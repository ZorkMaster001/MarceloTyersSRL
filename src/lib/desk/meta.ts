import { WA } from "@/lib/site";
const {
  WA_TOKEN,
  WA_PHONE_ID,
  WA_VERSION,
  WA_WABA_ID,
  WA_APP_SECRET,
  WA_VERIFY_TOKEN,
} = process.env;
export function configured() {
  return Boolean(
    WA_TOKEN &&
    WA_APP_SECRET &&
    WA_VERIFY_TOKEN &&
    /^\d+$/.test(WA_PHONE_ID || "") &&
    /^\d+$/.test(WA_WABA_ID || "") &&
    /^v\d+\.\d+$/.test(WA_VERSION || ""),
  );
}
async function graph(path: string, body?: object) {
  if (!configured()) throw Error();
  const res = await fetch(
    "https://graph.facebook.com/" + WA_VERSION + "/" + path,
    {
      headers: {
        Authorization: "Bearer " + WA_TOKEN,
        "Content-Type": "application/json",
      },
      method: body ? "POST" : "GET",
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    },
  );
  if (!res.ok) throw Error();
  return res.json();
}
export async function connect() {
  const numbers = await graph(
    WA_WABA_ID + "/phone_numbers?fields=id,display_phone_number",
  );
  if (
    !numbers.data.some(
      (n: { id: string; display_phone_number: string }) =>
        n.id === WA_PHONE_ID &&
        n.display_phone_number.replace(/\D/g, "") === WA,
    )
  )
    throw Error();
  const result = await graph(WA_WABA_ID + "/subscribed_apps", {});
  if (result.success !== true) throw Error();
}
export async function send(phone: string, body: string): Promise<string> {
  const result = await graph(WA_PHONE_ID + "/messages", {
    messaging_product: "whatsapp",
    to: phone,
    type: "text",
    text: { body },
  });
  if (!result.messages?.[0]?.id) throw Error();
  return result.messages[0].id;
}
