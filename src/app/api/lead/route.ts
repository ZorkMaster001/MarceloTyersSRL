import { burst, day, db, hash, limited, local, origin, raw } from "@/lib/desk/db";
import { normalizePhone } from "@/lib/desk/model";
import { SERVICE_OPTIONS } from "@/lib/site";

// Cererea de ofertă, salvată când omul apasă „Trimite”, ca să nu se piardă dacă nu mai trimite
// și mesajul în WhatsApp. Scrie doar în `leads`, niciodată peste fișa unui client: numărul e
// declarat de vizitator, nu verificat. Aceeași persoană în aceeași zi = o singură cerere.
const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "";

export async function POST(req: Request) {
  if (!origin()) return new Response(null, { status: 204 });
  if (!local(req)) return new Response(null, { status: 403 });
  const d = await raw(req, 4096)
    .then((b) => JSON.parse(b.toString()))
    .catch(() => null);
  if (!d || typeof d !== "object") return new Response(null, { status: 400 });
  if (d.website) return new Response(null, { status: 204 }); // câmp-capcană, invizibil pentru oameni
  const phone = normalizePhone(clean(d.phone, 30));
  const name = clean(d.name, 80);
  if (!phone || !name) return new Response(null, { status: 400 });
  // IP-ul nu se salvează: amprenta lui stă doar în memoria instanței
  const who = hash(req.headers.get("x-forwarded-for") || "local").slice(0, 16);
  if (burst("lead:" + who, 6, 600000)) return new Response(null, { status: 429 });
  try {
    if (await limited("leads", 60, 3600000)) return new Response(null, { status: 429 });
    const now = Date.now();
    const qty = Math.round(Number(d.qty));
    const ref = db().collection("leads").doc(hash(phone + day(now)).slice(0, 32));
    await ref.set({
      phone,
      name,
      service: SERVICE_OPTIONS.includes(d.service) ? d.service : "",
      size: clean(d.size, 40),
      qty: qty >= 1 && qty <= 99 ? qty : 1,
      note: clean(d.note, 600),
      at: now,
      updated: now,
      done: false,
      deleted: false,
    });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
