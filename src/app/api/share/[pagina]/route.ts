import { HOME_SEO, PAGES, type Slug } from "@/lib/pages";
import { SITE_NAME, abs } from "@/lib/site";
import { SHARE_IMAGE } from "@/lib/metadata";
import { ZONE_PAGES } from "@/lib/zone";

// Varianta de câțiva KB a paginilor, doar cu titlu, descriere și imagine, pentru aplicațiile
// care fac previzualizarea unui link (WhatsApp, Facebook, Telegram…). Pagina întreagă are ~270 KB
// și unele aplicații renunțau înainte s-o citească. next.config.ts trimite aici doar acele aplicații;
// vizitatorii și motoarele de căutare primesc mereu pagina reală, cu același titlu și descriere.
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export async function GET(_: Request, { params }: RouteContext<"/api/share/[pagina]">) {
  const { pagina } = await params;
  const slug = pagina === "acasa" ? "" : pagina;
  const page = slug ? (Object.hasOwn(PAGES, slug) ? PAGES[slug as Slug] : Object.hasOwn(ZONE_PAGES, slug) ? ZONE_PAGES[slug] : null) : HOME_SEO;
  if (!page) return new Response(null, { status: 404 });
  const url = abs(slug ? "/" + slug : "/");
  const og: [string, string][] = [
    ["og:type", "website"],
    ["og:site_name", SITE_NAME],
    ["og:locale", "ro_RO"],
    ["og:url", url],
    ["og:title", page.title],
    ["og:description", page.description],
    ["og:image", abs(SHARE_IMAGE.path)],
    ["og:image:secure_url", abs(SHARE_IMAGE.path)],
    ["og:image:type", "image/jpeg"],
    ["og:image:width", String(SHARE_IMAGE.width)],
    ["og:image:height", String(SHARE_IMAGE.height)],
    ["og:image:alt", SHARE_IMAGE.alt],
  ];
  const html = `<!DOCTYPE html><html lang="ro" prefix="og: https://ogp.me/ns#"><head><meta charset="utf-8"><title>${esc(page.title)}</title><meta name="description" content="${esc(page.description)}">${og
    .map(([p, c]) => `<meta property="${p}" content="${esc(c)}">`)
    .join("")}<meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${url}"></head><body><h1>${esc(page.title)}</h1><p>${esc(page.description)}</p><a href="${url}">${esc(SITE_NAME)}</a></body></html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      Vary: "User-Agent",
    },
  });
}
