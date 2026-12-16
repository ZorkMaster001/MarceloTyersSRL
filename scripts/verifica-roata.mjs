// Verifică roata din hero în situațiile întâlnite pe PC-urile vizitatorilor.
//   node scripts/verifica-roata.mjs [adresa] [folder capturi]
import { chromium } from "playwright-core";
import { join } from "node:path";

const url = process.argv[2] || "http://localhost:3000/";
const out = process.argv[3];
const cases = [
  { name: "normal" },
  { name: "fara-webgl", args: ["--disable-gpu", "--disable-3d-apis"] },
  { name: "randare-software", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
  { name: "animatii-oprite", reducedMotion: "reduce" },
  { name: "context-pierdut", lose: true },
  { name: "chunk-3d-blocat", block: true },
];
let bad = 0;
for (const c of cases) {
  const browser = await chromium.launch({ channel: "msedge", args: c.args });
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 }, reducedMotion: c.reducedMotion || "no-preference" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
  if (c.block)
    await page.route(/\.js(\?|$)/, async (r) => {
      const res = await r.fetch();
      const body = await res.text();
      // bucata cu three.js
      if (body.includes("WebGLRenderer") ) return r.abort();
      return r.fulfill({ response: res, body });
    });
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__mtLoaded, null, { timeout: 40000 }).catch(() => errors.push("preloader blocat"));
  const loaded = Date.now() - t0;
  await page.waitForTimeout(2800);
  if (c.lose) {
    await page.evaluate(() => {
      for (const el of document.querySelectorAll("canvas"))
        el.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    });
    await page.waitForTimeout(1500);
  }
  const wheel = await page.evaluate(() => {
    const seen = (el) => el && el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && el.getBoundingClientRect().width > 40;
    const gl = [...document.querySelectorAll("canvas")].find((el) => el.getContext("webgl2"));
    if (seen(gl) && !gl.getContext("webgl2").isContextLost()) return "3D";
    const img = [...document.querySelectorAll("#acasa img")].find((i) => /wheel/.test(i.src) && i.naturalWidth);
    return seen(img) ? "imagine" : "LIPSEȘTE";
  });
  if (out) await page.screenshot({ path: join(out, c.name + ".png") });
  if (wheel === "LIPSEȘTE" || errors.includes("preloader blocat")) bad++;
  console.log(c.name.padEnd(18), wheel.padEnd(9), loaded + " ms", errors.join(" | "));
  await browser.close();
}
process.exit(bad ? 1 : 0);
