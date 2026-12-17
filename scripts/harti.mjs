// Generează hărțile statice din secțiunea Locații (public/img/harta-*.webp), în culorile site-ului.
// Sunt imagini proprii: vizitatorul nu contactează niciun serviciu de hărți când le vede.
// Date: © OpenStreetMap contributors (atribuirea e afișată pe hartă). Rulează: node scripts/harti.mjs
import sharp from "sharp";

const PLACES = [
  { name: "constanta", lat: 44.0551258, lon: 28.5869459 }, // Str. Avram Iancu, Techirghiol
  { name: "alba", lat: 46.2601961, lon: 23.0900184 },      // Str. Decebal, Abrud
];
const Z = 16, W = 640, H = 460, T = 256;

for (const p of PLACES) {
  const n = 2 ** Z;
  const x = ((p.lon + 180) / 360) * n;
  const y = ((1 - Math.asinh(Math.tan((p.lat * Math.PI) / 180)) / Math.PI) / 2) * n;
  const x0 = Math.floor(x - W / 2 / T), x1 = Math.floor(x + W / 2 / T), y0 = Math.floor(y - H / 2 / T), y1 = Math.floor(y + H / 2 / T);
  const tiles = [];
  for (let tx = x0; tx <= x1; tx++) for (let ty = y0; ty <= y1; ty++) {
    const r = await fetch(`https://tile.openstreetmap.org/${Z}/${tx}/${ty}.png`, { headers: { "User-Agent": "site-static-map-build/1.0" } });
    if (!r.ok) throw new Error("tile " + r.status);
    tiles.push({ input: Buffer.from(await r.arrayBuffer()), left: (tx - x0) * T, top: (ty - y0) * T });
  }
  const full = await sharp({ create: { width: (x1 - x0 + 1) * T, height: (y1 - y0 + 1) * T, channels: 3, background: "#000" } }).composite(tiles).png().toBuffer();
  const left = Math.round((x - x0) * T - W / 2), top = Math.round((y - y0) * T - H / 2);
  // tema: alb-negru, inversat (fundal închis, străzi deschise), apoi o tentă caldă ca a site-ului
  // tema o calculăm pixel cu pixel: luminozitatea inversată, apoi o rampă de la fundalul site-ului la un bej cald
  const { data, info } = await sharp(full).extract({ left, top, width: W, height: H }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(W * H * 3), A = [22, 25, 28], B = [255, 236, 196], ROAD = [92, 74, 30];
  for (let i = 0, o = 0; i < data.length; i += info.channels, o += 3) {
    const l = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    // străzile (albe pe harta originală) devin aurii stinse; restul: inversat, cu contrast
    const road = Math.min(1, Math.max(0, (l - 0.955) / 0.035));
    let t = Math.pow(Math.min(1, Math.max(0, (1 - l - 0.05) * 1.5)), 1.1);
    for (let c = 0; c < 3; c++) {
      const base = A[c] + (B[c] - A[c]) * t;
      out[o + c] = Math.round(base + (ROAD[c] - base) * road);
    }
  }
  await sharp(out, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 80 }).toFile(`public/img/harta-${p.name}.webp`);
  console.log("harta-" + p.name + ".webp");
}
