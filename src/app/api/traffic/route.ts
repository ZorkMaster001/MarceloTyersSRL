import { FieldValue } from "@google-cloud/firestore";
import { burst, day, local, raw, db, origin, hash } from "@/lib/desk/db";
import { SLUGS } from "@/lib/pages";
const paths = ["/", ...SLUGS.map((s) => "/" + s)];

// Statistici anonime: o scriere pe eveniment, zero citiri. IP-ul nu se salvează; o amprentă
// a lui stă doar în memoria instanței, câteva minute, ca un singur vizitator să nu umfle cifrele.
export async function POST(req: Request) {
  if (!origin()) return new Response(null, { status: 204 });
  if (!local(req)) return new Response(null, { status: 403 });
  try {
    const { path, event } = JSON.parse((await raw(req, 256)).toString());
    if (!paths.includes(path) || !["view", "whatsapp", "call"].includes(event))
      return new Response(null, { status: 400 });
    const who = hash(req.headers.get("x-forwarded-for") || "local").slice(0, 16);
    if (burst("t:" + who, 40, 600000) || burst("traffic", 600, 60000))
      return new Response(null, { status: 429 });
    const today = day();
    await db()
      .collection("traffic")
      .doc(today)
      .set(
        {
          day: today,
          counts: { [path]: { [event]: FieldValue.increment(1) } },
        },
        { merge: true },
      );
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 400 });
  }
}
