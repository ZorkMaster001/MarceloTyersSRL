import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { randomBytes, randomUUID, createHash, createHmac } from "node:crypto";
import { unlinkSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { once } from "node:events";
const origin = "http://localhost:38941";
const db = ".next/admin-test-" + randomUUID() + ".db";
const code = randomBytes(32).toString("hex"),
  secret = randomBytes(32).toString("hex");
const env = {
  ...process.env,
  ADMIN_ORIGIN: origin,
  ADMIN_SETUP_HASH: createHash("sha256").update(code).digest("hex"),
  TURSO_DATABASE_URL: "file:" + db,
  TURSO_AUTH_TOKEN: "",
  WA_PHONE_ID: "123",
  WA_WABA_ID: "999",
  WA_APP_SECRET: secret,
  WA_TOKEN: "",
  WA_VERIFY_TOKEN: "",
  WA_VERSION: "",
  NEXT_TELEMETRY_DISABLED: "1",
};
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "38941",
  ],
  { env, stdio: "inherit" },
);
let browser;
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
  assert.equal((await post("admin", { action: "overview" })).status, 401);
  assert.equal(
    (await post("admin", { action: "begin", code: "invalid" })).status,
    401,
  );
  assert.equal(
    (await post("traffic", { path: "/contact", event: "view" })).status,
    204,
  );
  assert.equal(
    (await post("traffic", { path: "/admin", event: "view" })).status,
    400,
  );
  const msg = {
    object: "whatsapp_business_account",
    entry: [
      {
        id: "999",
        changes: [
          {
            field: "messages",
            value: {
              metadata: { phone_number_id: "123" },
              messages: [
                {
                  from: "40700000000",
                  timestamp: String(Math.floor(Date.now() / 1000)),
                  id: "demo",
                  text: { body: "Cerere de test" },
                  type: "text",
                },
              ],
              contacts: [
                { wa_id: "40700000000", profile: { name: "Client Test" } },
              ],
            },
          },
        ],
      },
    ],
  };
  const receive = () =>
    post("whatsapp", msg, {
      "x-hub-signature-256":
        "sha256=" +
        createHmac("sha256", secret).update(JSON.stringify(msg)).digest("hex"),
    });
  assert.equal((await post("whatsapp", msg)).status, 403);
  assert.equal((await receive()).status, 200);
  assert.equal((await receive()).status, 200);
  console.log("OK acces privat, trafic, semnătură");
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
    headless: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1360, height: 840 },
  });
  page.setDefaultTimeout(7500);
  page.on("pageerror", (err) => console.error(err.message));
  const cdp = await page.context().newCDPSession(page);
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
        return [r.status, await r.json()];
      },
      { action, params },
    );
  await page.goto(origin + "/admin");
  await btn("Prima activare").click();
  await page.locator("input").fill(code);
  await btn("Înregistrează cheia").click();
  await page.getByText("Client Test").first().waitFor();
  const [, data] = await api("overview");
  assert.equal(data.contacts.length, 1);
  assert.equal(data.received, 1);
  assert.equal(data.traffic.length, 1);
  const cookie = (await page.context().cookies()).find(
    (c) => c.name === "mt-session",
  );
  assert.ok(cookie?.httpOnly && cookie.sameSite === "Strict");
  if (process.env.ADMIN_SCREENSHOT) {
    await page.locator(".mtBrand img").evaluate((img) => img.decode());
    await page.screenshot({ path: ".next/desk.png" });
  }
  await page.getByText("Client Test").first().click();
  await page.locator(".mtChat").getByText("Cerere de test").waitFor();
  await page.getByLabel("Notițe interne").fill("Test 23.5R25");
  await btn("Marchează livrat").click();
  await page.getByText("Salvat ✓").waitFor();
  await receive();
  assert.equal((await api("overview"))[1].contacts[0].stage, "Livrat");
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await btn("Ieșire").click();
  await btn("Intră cu passkey").waitFor();
  assert.equal(
    (
      await post(
        "admin",
        { action: "overview" },
        { cookie: "mt-session=" + cookie.value },
      )
    ).status,
    401,
  );
  await btn("Intră cu passkey").click();
  await page
    .getByText("Toate conversațiile sunt la zi.")
    .or(btn("Configurare WhatsApp"))
    .first()
    .waitFor();
  assert.equal((await api("overview"))[1].contacts[0].note, "Test 23.5R25");
  console.log(
    "OK passkey, mesaje, deduplicare, livrare, mobil, revocare și reconectare",
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const exit = once(server, "exit");
    server.kill();
    await exit;
  }
  for (const suffix of ["", "-shm", "-wal", "-journal"])
    if (existsSync(db + suffix)) unlinkSync(db + suffix);
}
