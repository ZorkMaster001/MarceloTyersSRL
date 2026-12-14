import { day, local, raw, sql, limited } from "@/lib/desk/db";
import { SLUGS } from "@/lib/pages";
const paths = ["/", ...SLUGS.map((s) => "/" + s)];
export async function POST(req: Request) {
  if (!local(req)) return new Response(null, { status: 403 });
  try {
    const { path, event } = JSON.parse((await raw(req, 256)).toString());
    if (!paths.includes(path) || !["view", "whatsapp", "call"].includes(event))
      return new Response(null, { status: 400 });
    if (await limited("traffic", 600, 60000))
      return new Response(null, { status: 429 });
    await sql(
      "INSERT INTO traffic VALUES(?,?,?,1) ON CONFLICT(day,path,event) DO UPDATE SET n=n+1",
      day(),
      path,
      event,
    );
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 400 });
  }
}
