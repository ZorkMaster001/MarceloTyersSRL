// Acces la API-urile Google cu contul cu care te-ai autentificat în Firebase CLI-ul local
// (npm run firebase:login). Tokenul e temporar (1 h) și nu se salvează nicăieri de noi.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { existsSync } from "node:fs";

export const project = "marcelo-tyres-srl";
process.env.XDG_CONFIG_HOME = resolve(".firebase/config");
const lib = ".firebase/cli/node_modules/firebase-tools/lib/";
if (!existsSync(lib + "auth.js"))
  throw Error("Lipsește Firebase CLI local. Rulează o dată: npm run test:admin (îl instalează).");
const require = createRequire(resolve(lib) + "/");
const auth = require("./auth.js");
const scopes = require("./scopes.js");

let token;
export async function accessToken() {
  if (token) return token;
  const account = auth.getGlobalDefaultAccount();
  if (!account?.tokens?.refresh_token)
    throw Error("Nu ești autentificat. Rulează: npm run firebase:login");
  const t = await auth.getAccessToken(account.tokens.refresh_token, [
    scopes.CLOUD_PLATFORM,
    scopes.FIREBASE_PLATFORM,
  ]);
  token = t.access_token;
  console.log("Cont Google:", account.user.email);
  return token;
}

export async function gapi(url, { method = "GET", body, ok = [] } = {}) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: "Bearer " + (await accessToken()),
      "Content-Type": "application/json",
      "x-goog-user-project": project,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok && !ok.includes(res.status)) {
    const e = Error(method + " " + url.replace(/\?.*/, "") + " → " + res.status + " " + (json.error?.message || ""));
    e.status = res.status;
    throw e;
  }
  return { status: res.status, json };
}

// așteaptă o operațiune lungă (activare API, creare pool)
export async function wait(op, base) {
  for (let i = 0; i < 60 && op && !op.done && op.name; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    op = (await gapi(base + "/" + op.name)).json;
  }
  if (op?.error) throw Error(op.error.message);
  return op;
}
