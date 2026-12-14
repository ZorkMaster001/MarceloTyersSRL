import { createHmac } from "node:crypto";
import { WA } from "@/lib/site";

// Variabile obligatorii: WA_TOKEN, WA_APP_SECRET, WA_PHONE_ID, WA_WABA_ID.
// Opționale: WA_VERSION (implicit mai jos), WA_VERIFY_TOKEN (altfel derivat din WA_APP_SECRET
// și afișat proprietarului în panou, ca să nu mai fie încă un secret de inventat și copiat).
const env = () => ({
  token: process.env.WA_TOKEN || "",
  phoneId: process.env.WA_PHONE_ID || "",
  wabaId: process.env.WA_WABA_ID || "",
  secret: process.env.WA_APP_SECRET || "",
  version: process.env.WA_VERSION || "v24.0",
});
export function verifyToken() {
  const own = process.env.WA_VERIFY_TOKEN;
  if (own) return own;
  const { secret } = env();
  return secret
    ? "mt-" +
        createHmac("sha256", secret)
          .update("marcelo-webhook-verify")
          .digest("base64url")
          .slice(0, 40)
    : "";
}
export function settings() {
  const e = env();
  return {
    WA_TOKEN: !!e.token,
    WA_APP_SECRET: !!e.secret,
    WA_PHONE_ID: /^\d+$/.test(e.phoneId),
    WA_WABA_ID: /^\d+$/.test(e.wabaId),
    WA_VERSION: /^v\d+\.\d+$/.test(e.version),
  };
}
export function configured() {
  return Object.values(settings()).every(Boolean);
}
async function graph(path: string, body?: object) {
  if (!configured()) throw Error("config");
  const { version, token } = env();
  const res = await fetch("https://graph.facebook.com/" + version + "/" + path, {
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    method: body ? "POST" : "GET",
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    // mesajul Meta e util proprietarului (ex. token expirat); nu conține secrete
    const m = json?.error?.message;
    throw Object.assign(Error("meta"), {
      detail: typeof m === "string" ? m.slice(0, 300) : "HTTP " + res.status,
    });
  }
  return json;
}

// Verificare completă, pas cu pas, pentru ecranul de configurare.
export async function check() {
  const { phoneId, wabaId } = env();
  const steps: { id: string; ok: boolean; detail: string }[] = [];
  try {
    const numbers = await graph(
      wabaId +
        "/phone_numbers?fields=id,display_phone_number,verified_name,quality_rating,code_verification_status,name_status",
    );
    steps.push({ id: "token", ok: true, detail: "Tokenul și contul sunt valide." });
    const n = (numbers.data || []).find(
      (x: { id: string }) => x.id === phoneId,
    );
    const same = n && String(n.display_phone_number).replace(/\D/g, "") === WA;
    steps.push({
      id: "number",
      ok: !!same,
      detail: same
        ? `${n.display_phone_number} · ${n.verified_name || "fără nume verificat"} · calitate ${n.quality_rating || "necunoscută"}`
        : n
          ? "WA_PHONE_ID aparține altui număr: " + n.display_phone_number
          : "WA_PHONE_ID nu există în acest cont WhatsApp Business.",
    });
    if (same) {
      const sub = await graph(wabaId + "/subscribed_apps", {});
      steps.push({
        id: "subscribe",
        ok: sub.success === true,
        detail:
          sub.success === true
            ? "Aplicația primește evenimentele numărului."
            : "Abonarea nu a fost confirmată de Meta.",
      });
    }
  } catch (e) {
    steps.push({
      id: "token",
      ok: false,
      detail:
        (e as { detail?: string }).detail ||
        "Meta nu a răspuns. Verifică tokenul și ID-urile.",
    });
  }
  return { ok: steps.length === 3 && steps.every((s) => s.ok), steps };
}

export async function send(phone: string, body: string): Promise<string> {
  const result = await graph(env().phoneId + "/messages", {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: phone,
    type: "text",
    text: { body, preview_url: false },
  });
  if (!result.messages?.[0]?.id) throw Error("send");
  return result.messages[0].id;
}
