// Test complet al panoului pe emulatorul Firestore (rulează cu: npm run build && npm run test:admin).
// Acoperă: acces privat, semnătura Meta, webhook, passkey virtual, CRM (clienți, comenzi multiple,
// etape, căutare), sincronizare incrementală, statistici, setări, telefon, deconectare peste tot.
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { randomBytes, randomUUID, createHash, createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdirSync } from "node:fs";

const origin = "http://localhost:38941";
if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8187")
  throw Error("Rulează npm run test:admin");
const shots = process.env.ADMIN_SCREENSHOT ? ".next/qa" : "";
if (shots) mkdirSync(shots, { recursive: true });
const code = randomBytes(32).toString("hex"),
  secret = randomBytes(32).toString("hex");
const env = {
  ...process.env,
  ADMIN_ORIGIN: origin,
  ADMIN_SETUP_HASH: createHash("sha256").update(code).digest("hex"),
  GCLOUD_PROJECT: "demo-mt-" + randomUUID().slice(0, 8),
  FIREBASE_SERVICE_ACCOUNT: "",
  WA_PHONE_ID: "123",
  WA_WABA_ID: "999",
  WA_APP_SECRET: secret,
  WA_TOKEN: "",
  WA_VERIFY_TOKEN: "",
  WA_VERSION: "",
  GOOGLE_CLIENT_ID: "proba.apps.googleusercontent.com",
  GOOGLE_CLIENT_SECRET: "proba",
  ADMIN_GOOGLE_EMAILS: "firma@example.com",
  NEXT_TELEMETRY_DISABLED: "1",
};
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "38941"],
  { env, stdio: "inherit" },
);
let browser;
const ok = (m) => console.log("OK " + m);
try {
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) throw Error("Server oprit");
    try {
      await fetch(origin + "/admin");
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  const post = (route, data, headers = {}) =>
    fetch(origin + "/api/" + route, {
      method: "POST",
      headers: { origin, "Content-Type": "application/json", ...headers },
      body: JSON.stringify(data),
    });

  // --- acces fără sesiune ---
  assert.equal((await post("admin", { action: "sync" })).status, 401);
  assert.equal((await post("admin", { action: "begin", code: "invalid" })).status, 401);
  assert.equal((await post("admin", { action: "sync" }, { origin: "https://atacator.ro" })).status, 403);
  const first = await (await post("admin", { action: "begin" })).json();
  assert.equal(first.empty, true, "fără chei, login-ul cere activare");
  ok("acces privat, CSRF prin Origin");

  // --- trafic ---
  assert.equal((await post("traffic", { path: "/contact", event: "view" })).status, 204);
  assert.equal((await post("traffic", { path: "/admin", event: "view" })).status, 400);

  // --- webhook Meta ---
  const message = (id, body, name = "Client Test", from = "40700000000", at = Date.now()) => ({
    object: "whatsapp_business_account",
    entry: [
      {
        id: "999",
        changes: [
          {
            field: "messages",
            value: {
              metadata: { phone_number_id: "123" },
              messages: [{ from, timestamp: String(Math.floor(at / 1000)), id, text: { body }, type: "text" }],
              contacts: [{ wa_id: from, profile: { name } }],
            },
          },
        ],
      },
    ],
  });
  const receive = (msg) =>
    post("whatsapp", msg, {
      "x-hub-signature-256": "sha256=" + createHmac("sha256", secret).update(JSON.stringify(msg)).digest("hex"),
    });
  const m1 = message("demo-1", "Cerere de test 23.5R25");
  assert.equal((await post("whatsapp", m1)).status, 403, "fără semnătură");
  assert.equal((await receive(m1)).status, 200);
  assert.equal((await receive(m1)).status, 200, "duplicat acceptat, dar ignorat");
  const verify = createHmac("sha256", secret).update("marcelo-webhook-verify").digest("base64url").slice(0, 40);
  const hub = (t) =>
    fetch(origin + "/api/whatsapp?hub.mode=subscribe&hub.verify_token=" + t + "&hub.challenge=4242");
  assert.equal((await hub("gresit")).status, 403);
  assert.equal(await (await hub("mt-" + verify)).text(), "4242");
  ok("webhook: semnătură HMAC, deduplicare, token de verificare derivat");

  // --- browser cu passkey virtual ---
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "msedge", headless: true });
  const context = await browser.newContext({ viewport: { width: 1360, height: 860 } });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const api = (action, params = {}) =>
    page.evaluate(
      async ({ action, params }) => {
        const r = await fetch("/api/admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, ...params }),
        });
        return [r.status, await r.json().catch(() => ({}))];
      },
      { action, params },
    );
  const shot = async (name) => shots && page.screenshot({ path: `${shots}/${name}.png`, fullPage: false });

  await page.goto(origin + "/admin");
  await btn("Prima activare sau dispozitiv pierdut").click();
  await page.getByLabel("Cod de activare").fill(code);
  await btn("Activează pe acest dispozitiv").click();
  await page.getByRole("heading", { name: "Acasă" }).waitFor();
  const cookie = (await context.cookies()).find((c) => c.name === "mt-session");
  assert.ok(cookie?.httpOnly && cookie.sameSite === "Strict", "cookie de sesiune securizat");
  assert.equal((await post("admin", { action: "begin", code })).status, 401, "codul din Vercel nu mai merge după prima cheie");
  ok("activare cu passkey, cookie HttpOnly + SameSite=Strict");
  await page.getByText("De răspuns").first().waitFor();
  await page.getByRole("button", { name: /Client Test/ }).first().waitFor();
  await shot("1-acasa");

  // --- sincronizare incrementală ---
  const [, full] = await api("sync", { since: 0 });
  assert.equal(full.full, true);
  assert.equal(full.contacts.length, 1);
  const [, delta] = await api("sync", { since: full.at + 10000 });
  assert.equal(delta.full, false);
  assert.equal(delta.contacts.length + delta.orders.length, 0, "nimic nou = nimic trimis");
  ok("sincronizare completă și incrementală");

  // --- conversație ---
  await page.getByRole("button", { name: /Client Test/ }).first().click();
  await page.locator(".mtChat").getByText("Cerere de test 23.5R25").waitFor();
  assert.equal(await page.locator(".mtChat .mtMsg").count(), 1, "mesajul duplicat apare o singură dată");
  await page.getByText("WhatsApp nu este conectat la panou încă.").waitFor();
  await shot("2-conversatie");

  // --- fișa clientului: nume propriu, păstrat la mesaje noi ---
  await page.getByRole("button", { name: "Fișa clientului" }).click();
  await page.getByLabel("Nume", { exact: true }).fill("Ion Popescu");
  await page.getByLabel("Localitate").fill("Abrud");
  await page.getByLabel("Etichete").fill("fermier, revenire");
  await btn("Salvează modificările").click();
  await page.getByText("Fișă salvată").waitFor();
  assert.equal((await receive(message("demo-2", "Mai aveți pe stoc?", "Alt Nume Profil"))).status, 200);
  const [, after] = await api("sync", { since: 0 });
  const ion = after.contacts.find((c) => c.phone === "40700000000");
  assert.equal(ion.name, "Ion Popescu", "numele ales în panou rămâne");
  assert.equal(ion.profile, "Alt Nume Profil");
  assert.equal(ion.waiting, 1);
  ok("fișă client: nume propriu păstrat, profil WhatsApp separat");

  // --- două comenzi pentru același client ---
  for (const title of ["2 × 23.5R25 L3 second hand", "Reșapare 315/80R22.5"]) {
    await btn("Comandă nouă").click();
    await page.getByLabel("Ce comandă").fill(title);
    await page.getByLabel("Bucăți").fill("2");
    await page.getByLabel("Valoare (lei)").fill(title.startsWith("2") ? "9800" : "1400");
    await btn("Salvează").click();
    await page.getByText("Comandă creată").first().waitFor();
    await page.locator(".mtSheet").waitFor({ state: "detached" });
  }
  await page.getByText("Comenzi · 2").waitFor();
  ok("comenzi multiple pe același client");

  // --- client adăugat manual + căutare după 07… ---
  await page.goto(origin + "/admin#clienti/nou");
  await page.getByLabel("Nume", { exact: true }).fill("Ferma Dobrogea SRL");
  await page.getByLabel("Telefon").fill("0722 111 222");
  await btn("Adaugă clientul").click();
  await page.getByText("Client adăugat").waitFor();
  await page.goto(origin + "/admin#clienti");
  await page.getByLabel("Caută clienți").fill("0722111");
  await page.getByRole("button", { name: /Ferma Dobrogea/ }).waitFor();
  assert.equal(await page.locator(".mtList .mtRow").count(), 1);
  await page.getByLabel("Caută clienți").fill("abrud");
  await page.getByRole("button", { name: /Ion Popescu/ }).waitFor();
  const [dup] = await api("contact.save", { phone: "40722111222", name: "x", create: true });
  assert.equal(dup, 409, "număr deja existent");
  ok("client manual, normalizare 07… → 407…, căutare fără diacritice");

  // --- tablă comenzi, avansare etape, istoric ---
  await page.goto(origin + "/admin#comenzi");
  await page.locator(".mtCol").first().getByText("2 × 23.5R25 L3 second hand").waitFor();
  const card = page.locator(".mtOrder", { hasText: "2 × 23.5R25" });
  await card.getByRole("button", { name: /Ofertat/ }).click();
  await page.getByText("Etapă actualizată").waitFor();
  await page.locator(".mtCol").nth(1).getByText("2 × 23.5R25").waitFor();
  await shot("3-comenzi");
  await card.locator(".mtOrderMain").click();
  await page.getByRole("dialog", { name: "Comandă" }).getByText("Istoric").waitFor();
  await page.getByRole("dialog").getByRole("button", { name: "Livrat", exact: true }).click();
  await btn("Salvează").click();
  await page.getByText("Comandă salvată").waitFor();
  const [, orders] = await api("sync", { since: 0 });
  const done = orders.orders.find((o) => o.title.startsWith("2 ×"));
  assert.equal(done.stage, "Livrat");
  assert.deepEqual(done.history.map((h) => h.stage), ["Nou", "Ofertat", "Livrat"]);
  ok("tablă pe etape, avansare rapidă, istoric");

  // --- statistici și setări ---
  await page.goto(origin + "/admin#statistici");
  await page.getByText("Afișări pe zi").waitFor();
  const [, st] = await api("stats", { days: 30 });
  const [, all] = await api("sync", { since: 0 });
  const wrote = all.contacts.filter((c) => c.lastin > 0);
  assert.ok(wrote.length > 0);
  assert.equal(st.inbox.reduce((a, d) => a + d.people, 0), wrote.length, "oameni care au scris, fără dublări");
  assert.ok(st.inbox.reduce((a, d) => a + d.messages, 0) >= wrote.length);
  await page.getByText("Cine a scris").waitFor();
  assert.equal(await page.locator(".mtStat", { hasText: "Au scris pe WhatsApp" }).locator("strong").innerText(), String(wrote.length));
  ok("statistici: câți oameni au scris cu adevărat, separat de clickuri");
  await page.getByText("Comenzi după etapă").waitFor();
  await shot("4-statistici");
  await page.goto(origin + "/admin#setari");
  await page.getByText("Webhook-ul în Meta").waitFor();
  await page.getByText(origin + "/api/whatsapp").waitFor();
  await page.locator(".mtDevices li").first().waitFor();
  await shot("5-setari");
  const [, devs] = await api("devices");
  assert.equal(devs.devices.length, 1);
  assert.equal(devs.devices[0].current, true);
  ok("statistici, ghid WhatsApp, dispozitive");

  // --- cereri de pe site: formular real, cine a scris și cine nu ---
  const lead = (d, h) => post("lead", { name: "Vasile Cerere", phone: "0733 444 555", qty: 4, size: "23.5R25", ...d }, h);
  assert.equal((await lead({}, { origin: "https://atacator.ro" })).status, 403);
  assert.equal((await lead({ phone: "abc" })).status, 400);
  assert.equal((await lead({ website: "spam" })).status, 204);
  assert.equal((await lead({ phone: "40700000000", name: "Alt nume" })).status, 204);
  const pub = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 900 } });
  const site = await pub.newPage();
  await pub.route(/wa\.me|whatsapp\.com/, (r) => r.abort());
  await site.goto(origin + "/");
  const form = site.locator("form", { hasText: "Cerere de ofertă" });
  await form.getByText("Anvelope camion", { exact: true }).click();
  await form.getByLabel(/Dimensiunea/).fill("315/80 R22.5");
  await form.getByRole("button", { name: "Continuă" }).click();
  await form.getByLabel("Nume / firmă").fill("<b>Maria</b> Formular");
  await form.getByLabel("Telefon", { exact: true }).fill("0744 555 666");
  const saved = site.waitForResponse(/api\/lead/);
  await form.getByRole("button", { name: /Trimite/ }).click();
  assert.equal((await saved).status(), 204);
  await pub.close();
  const [, ls] = await api("sync", { since: 0 });
  assert.equal(ls.leads.length, 2, "capcana și numerele greșite nu se salvează");
  assert.equal(ls.contacts.find((c) => c.phone === "40700000000").name, "Ion Popescu", "formularul nu modifică fișa clientului");
  await page.goto(origin + "/admin#acasa");
  await page.reload();
  await page.goto(origin + "/admin#cereri");
  await page.getByText("<b>Maria</b> Formular").waitFor();
  assert.equal(await page.locator(".mtLead").count(), 1, "cine a scris deja nu e de contactat");
  assert.match(await page.locator(".mtLead a", { hasText: "Scrie-i" }).getAttribute("href"), /wa\.me\/40744555666/);
  await shot("7-cereri");
  await page.locator(".mtLead").getByRole("button", { name: "Contactat" }).click();
  await page.getByText("Nimeni de contactat").waitFor();
  const mine = ls.leads.find((l) => l.phone === "40744555666");
  assert.equal((await post("admin", { action: "lead.delete", id: mine.id })).status, 401);
  assert.equal((await api("lead.delete", { id: mine.id }))[0], 200);
  const [, cleaned] = await api("sync", { since: 0 });
  assert.ok(!cleaned.leads.some((l) => l.phone === "40744555666"));
  ok("cereri de pe site: formular, cine n-a trimis mesajul, contactat, ștergere");

  // --- telefon: fără scroll orizontal, meniu jos, panouri pe rând ---
  await page.setViewportSize({ width: 390, height: 844 });
  for (const view of ["acasa", "cereri", "mesaje", "clienti", "comenzi", "statistici", "setari", "mesaje/40700000000", "clienti/40700000000"]) {
    await page.goto(origin + "/admin#" + view);
    await page.locator(".mtSide nav").waitFor();
    await page.waitForTimeout(250);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(wide <= 0, "scroll orizontal pe telefon în " + view + ": " + wide + "px");
    if (view === "mesaje/40700000000") await shot("6-telefon-conversatie");
    if (view === "acasa") await shot("6-telefon-acasa");
    if (view === "comenzi") await shot("6-telefon-comenzi");
  }
  assert.ok(await page.locator(".mtSide").evaluate((n) => getComputedStyle(n).position === "fixed"));
  ok("telefon: meniu jos, fără depășiri pe 8 ecrane");
  await page.setViewportSize({ width: 1360, height: 860 });

  // --- ștergere definitivă ---
  const [del] = await api("contact.delete", { phone: "40722111222" });
  assert.equal(del, 200);
  const [, gone] = await api("sync", { since: 0 });
  assert.ok(!gone.contacts.some((c) => c.phone === "40722111222"));
  ok("ștergere definitivă client");

  // --- ieșire și reconectare; apoi ieșire de pe toate dispozitivele ---
  await page.goto(origin + "/admin#setari");
  await page.getByRole("button", { name: "Ieșire de pe acest dispozitiv" }).click();
  await btn("Intră cu amprenta sau PIN-ul").waitFor();
  await btn("Intră cu amprenta sau PIN-ul").click();
  await page.getByRole("heading", { name: "Setări" }).waitFor();
  const old = (await context.cookies()).find((c) => c.name === "mt-session");
  assert.equal((await api("logoutAll"))[0], 200);
  assert.equal(
    (await post("admin", { action: "sync" }, { cookie: "mt-session=" + old.value })).status,
    401,
    "sesiunea veche e revocată",
  );
  ok("ieșire, reconectare cu passkey, revocare globală");
  // --- intrarea cu Google: parametrii cererii și respingerea întoarcerilor falsificate ---
  const gget = (q = "", cookie = "") =>
    fetch(origin + "/api/admin/google" + q, { redirect: "manual", headers: cookie ? { cookie } : {} });
  const start = await gget();
  const to = new URL(start.headers.get("location"));
  assert.equal(to.origin, "https://accounts.google.com");
  assert.equal(to.searchParams.get("redirect_uri"), origin + "/api/admin/google");
  assert.equal(to.searchParams.get("code_challenge_method"), "S256");
  const set = start.headers.get("set-cookie");
  assert.match(set, /HttpOnly/i);
  assert.match(set, /SameSite=lax/i);
  const gc = set.split(";")[0];
  for (const [q, c] of [
    ["?code=x&state=x", ""],
    ["?code=x&state=fals", gc],
    ["?code=x&state=" + to.searchParams.get("state"), gc], // cod inventat: refuzat de Google
    ["?error=access_denied&state=" + to.searchParams.get("state"), gc],
  ]) {
    const r = await gget(q, c);
    assert.match(r.headers.get("location"), /\/admin\?intrare=eroare$/);
    assert.doesNotMatch(r.headers.get("set-cookie") || "", /mt-session=[^;]/);
  }
  // cookie-ul de stare nu poate fi folosit drept sesiune
  assert.equal((await post("admin", { action: "sync" }, { cookie: gc.replace("mt-google=", "mt-session=") })).status, 401);
  ok("intrare cu Google: PKCE, stare legată de browser, întoarceri false respinse");
  // --- cod de recuperare din Firestore (scripts/activeaza-admin.mjs) ---
  const setup = (c, expires) =>
    fetch(
      `http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/${env.GCLOUD_PROJECT}/databases/(default)/documents/private/setup`,
      {
        method: "PATCH",
        headers: { Authorization: "Bearer owner", "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: {
            hash: { stringValue: createHash("sha256").update(c).digest("hex") },
            expires: { integerValue: String(expires) },
          },
        }),
      },
    );
  const rescue = randomBytes(24).toString("base64url");
  assert.ok((await setup(rescue, Date.now() - 1000)).ok);
  assert.equal((await post("admin", { action: "begin", code: rescue })).status, 401, "cod expirat");
  assert.ok((await setup(rescue, Date.now() + 600000)).ok);
  const r = await (await post("admin", { action: "begin", code: rescue })).json();
  assert.equal(r.register, true, "codul din Firestore permite o cheie nouă și când există chei");
  ok("cod de recuperare din Firestore: expirare și acceptare");
  assert.deepEqual(errors, [], "erori JavaScript în pagină");
  console.log("TOATE VERIFICĂRILE AU TRECUT");
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const exit = once(server, "exit");
    server.kill();
    await exit;
  }
}
