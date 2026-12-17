import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const origin = "https://marcelo.example";
// /confidentialitate e intenționat noindex și în afara sitemap-ului
const routes = ["/", ...readdirSync("src/app", { withFileTypes: true })
  .filter((entry) => !["admin", "confidentialitate", "[zona]"].includes(entry.name) && entry.isDirectory() && readdirSync("src/app/" + entry.name).includes("page.tsx"))
  .map((entry) => "/" + entry.name),
  // paginile pe orașe (src/lib/zone.ts), servite de ruta [zona]
  ...[...readFileSync("src/lib/zone.ts", "utf8").matchAll(/^  Z\("([a-z-]+)"/gm)].map((m) => "/anvelope-otr-" + m[1])];
const canonical = (path) => path === "/" ? origin : origin + path;
const artifact = (file) => readFileSync(".next/server/app/" + file, "utf8");

for (const enabled of [true, false]) {
  const env = { ...process.env, VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: enabled ? origin : "" };
  const build = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { env, stdio: "inherit" });
  assert.equal(build.status, 0, "Build eșuat");

  const robots = artifact("robots.txt.body");
  const xml = artifact("sitemap.xml.body");
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(urls.sort(), enabled ? routes.map(canonical).sort() : []);
  assert.equal(robots.trim(), enabled
    ? "User-Agent: *\nAllow: /\n\nSitemap: " + origin + "/sitemap.xml"
    : "User-Agent: *\nDisallow: /");
  const titles = new Set();
  const descriptions = new Set();
  for (const route of routes) {
    const html = artifact((route.slice(1) || "index") + ".html");
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(title?.length && title.length < 60 && !titles.has(title), route);
    assert.ok(description?.length >= 140 && description.length <= 160 && !descriptions.has(description), route);
    titles.add(title);
    descriptions.add(description);
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, route);
    assert.ok(html.includes('name="robots" content="' + (enabled ? "index, follow" : "noindex, nofollow") + '"'), route);
    assert.ok(html.includes('property="og:title" content="' + title + '"'), route);
    assert.ok(html.includes('name="twitter:title" content="' + title + '"'), route);
    if (enabled) assert.ok(html.includes('rel="canonical" href="' + canonical(route) + '"'), route);
  }
  console.log((enabled ? "Domeniu configurat" : "Fără domeniu") + ": " + routes.length + " pagini verificate, " + urls.length + " URL-uri în sitemap.");
}
