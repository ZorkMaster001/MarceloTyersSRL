// Generează public/img/og-v2.jpg: imaginea care apare când trimiți linkul pe WhatsApp, Facebook etc.
// La o imagine nouă schimbă și numele fișierului (src/lib/metadata.ts): aplicațiile țin minte varianta veche.
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
const data = (f) => `data:image/webp;base64,${readFileSync(new URL("../public/img/" + f, import.meta.url)).toString("base64")}`;
const html = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..900&display=block">
<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#0c0d0f;color:#fff;font-family:Archivo,sans-serif;position:relative}
.foto{position:absolute;top:0;right:0;width:731px;height:630px;background:url(${data("brand/hero.webp")}) center/cover;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 46%)}
.txt{position:absolute;left:56px;top:0;bottom:0;width:590px;display:flex;flex-direction:column;justify-content:center}
.txt img{width:520px;display:block;margin-left:-10px;filter:drop-shadow(0 14px 30px #000)}
h1{font-size:47px;line-height:1.1;font-weight:800;font-stretch:112%;letter-spacing:-.015em;margin-top:34px;text-shadow:0 2px 16px #000}
p{font-size:29px;font-weight:600;margin-top:24px;color:#ffb800;text-shadow:0 2px 12px #000}</style>
<div class="foto"></div><div class="txt"><img src="${data("logo-lg.webp")}"><h1>Anvelope OTR, agricole și reșapare camion</h1><p>Livrare și montaj în toată țara</p></div>`;
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "msedge" });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(html, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: "public/img/og-v2.jpg", type: "jpeg", quality: 86 });
await b.close();
