// Pregătește „Intră cu Google” pentru /admin: aplicație web Firebase + client OAuth + variabile Vercel.
//   node scripts/configureaza-intrarea-google.mjs firma@gmail.com
// Secretul trece direct din Google în Vercel și nu se afișează. Se poate rula de mai multe ori.
import { spawnSync } from "node:child_process";
import { gapi, project, wait } from "./google.mjs";
const emails = process.argv[2];
if (!/^[^@\s]+@[^@\s]+\.[a-z]+$/i.test(emails || "")) throw Error("Lipsește adresa care are voie în panou");
const FB = "https://firebase.googleapis.com/v1beta1";
const list = async () => (await gapi(`${FB}/projects/${project}/webApps`)).json.apps || [];
let app = (await list())[0];
if (!app) {
  await wait((await gapi(`${FB}/projects/${project}/webApps`, { method: "POST", body: { displayName: "Panou Marcelo Tyres" } })).json, FB);
  app = (await list())[0];
}
console.log("Aplicație web:", app.appId);
const idp = `https://identitytoolkit.googleapis.com/admin/v2/projects/${project}/defaultSupportedIdpConfigs/google.com`;
const read = () => gapi(idp, { ok: [404] }).then((r) => (r.json.clientId ? r.json : null));
let c = await read();
if (!c) {
  const r = spawnSync(process.execPath, ["scripts/firebase.mjs", "deploy", "--only", "auth", "--project", project, "--non-interactive"], { stdio: "inherit" });
  if (r.status) process.exit(r.status);
  c = await read();
}
if (!c?.clientId || !c.clientSecret) throw Error("Clientul OAuth nu a fost creat");
// nimeni nu-și poate face cont în Firebase Auth: folosim doar clientul OAuth
await gapi(`https://identitytoolkit.googleapis.com/admin/v2/projects/${project}/config?updateMask=client.permissions.disabledUserSignup`, {
  method: "PATCH",
  body: { client: { permissions: { disabledUserSignup: true } } },
});
console.log("Client OAuth:", c.clientId, "| înregistrarea publică: oprită");
for (const [k, v, secret] of [["GOOGLE_CLIENT_ID", c.clientId], ["GOOGLE_CLIENT_SECRET", c.clientSecret, true], ["ADMIN_GOOGLE_EMAILS", emails]]) {
  const r = spawnSync(`npx vercel env add ${k} production --force${secret ? " --sensitive" : ""}`, { shell: true, input: v, encoding: "utf8" });
  console.log(k, r.status === 0 ? "setat" : "EROARE " + r.stderr.replaceAll(v, "***").slice(-300));
}
