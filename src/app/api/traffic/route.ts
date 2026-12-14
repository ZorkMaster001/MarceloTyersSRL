import { FieldValue } from "@google-cloud/firestore";
import { day, local, raw, db, limited, origin } from "@/lib/desk/db";
import { SLUGS } from "@/lib/pages";
const paths = ["/", ...SLUGS.map((s) => "/" + s)];
export async function POST(req: Request) {
  if (!origin()) return new Response(null, { status: 204 });
  if (!local(req)) return new Response(null, { status: 403 });
  try {
    const { path, event } = JSON.parse((await raw(req, 256)).toString());
    if (!paths.includes(path) || !["view", "whatsapp", "call"].includes(event))
      return new Response(null, { status: 400 });
    if (await limited("traffic", 600, 60000))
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
