import { googleBegin, googleFinish } from "@/lib/desk/auth";
import { origin } from "@/lib/desk/db";

// Fără parametri: trimite spre Google. Cu ?code&state: întoarcerea de la Google.
export async function GET(req: Request) {
  const site = origin();
  if (!site || req.headers.get("host") !== new URL(site).host)
    return new Response(null, { status: 403 });
  const go = (to: string) =>
    new Response(null, { status: 302, headers: { Location: to, "Cache-Control": "no-store" } });
  const q = new URL(req.url).searchParams;
  try {
    if (!q.has("code") && !q.has("error")) {
      const url = await googleBegin();
      return go(url || site + "/admin?intrare=indisponibil");
    }
    const r = await googleFinish(q.get("code") || "", q.get("state") || "");
    return go(site + "/admin" + (r === "ok" ? "" : "?intrare=" + r));
  } catch {
    return go(site + "/admin?intrare=eroare");
  }
}
