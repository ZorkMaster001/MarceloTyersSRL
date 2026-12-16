// Anunță Bing și celelalte motoare IndexNow că paginile s-au schimbat. Rulează după un deploy cu conținut nou:
//   node scripts/indexnow.mjs
// Cheia e publică prin definiție (fișierul public/<cheie>.txt dovedește că site-ul e al nostru).
const host = "marcelo-tyres.eu", key = "6c5bdc0fa1b6cad4267a3dbdb0be3e0a";
const xml = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
const r = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(r.status, r.statusText, urlList.length + " adrese"); // 200 sau 202 = primit
if (!r.ok) process.exit(1);
