// Leagă site-ul de pe Vercel de Firestore FĂRĂ cheie stocată (Workload Identity Federation):
// Vercel dă fiecărei funcții un token OIDC de scurtă durată; Google îl acceptă DOAR pentru
// proiectul Vercel marcelo-tyres, mediul Production, și îl schimbă pe acces temporar la un cont
// de serviciu care are un singur rol: Cloud Datastore User (citire/scriere documente Firestore).
//
//   node scripts/configureaza-google.mjs --echipa <slug-echipa-vercel>            (doar arată pașii)
//   node scripts/configureaza-google.mjs --echipa <slug-echipa-vercel> --aplica   (îi execută)
//
// Toate resursele sunt gratuite. Scriptul poate fi rulat de mai multe ori fără efecte duble.
import { readFileSync } from "node:fs";
import { gapi, wait, project } from "./google.mjs";

const arg = (n) => {
  const i = process.argv.indexOf(n);
  return i > 0 ? process.argv[i + 1] : "";
};
const apply = process.argv.includes("--aplica");
const team = arg("--echipa");
const vercel = JSON.parse(readFileSync(".vercel/project.json", "utf8"));
const vercelProject = vercel.projectId;
if (!/^[a-z0-9-]+$/.test(team || ""))
  throw Error("Dă slug-ul echipei Vercel: --echipa <slug> (din adresa vercel.com/<slug>)");
if (!/^prj_\w+$/.test(vercelProject)) throw Error(".vercel/project.json lipsă sau invalid");

const account = "panou-site";
const email = `${account}@${project}.iam.gserviceaccount.com`;
const pool = "vercel";
const provider = "vercel-oidc";
const issuer = "https://oidc.vercel.com/" + team;
const audience = "https://vercel.com/" + team;
const condition = `assertion.project_id == '${vercelProject}' && assertion.environment == 'production'`;

console.log(`Plan:
  1. activează API-urile IAM, IAM Credentials, STS, Resource Manager (gratuite)
  2. contul de serviciu ${email}, fără nicio cheie
  3. rolul roles/datastore.user pe proiect, doar pentru acest cont
  4. pool-ul „${pool}” cu furnizorul OIDC ${issuer}
     acceptă doar: ${condition}
  5. permisiunea roles/iam.workloadIdentityUser pe cont, doar pentru proiectul Vercel ${vercelProject}
`);
if (!apply) {
  console.log("Nimic nu s-a schimbat. Rulează din nou cu --aplica după ce ești de acord.");
  process.exit(0);
}

const crm = "https://cloudresourcemanager.googleapis.com/v1/projects/" + project;
const iam = "https://iam.googleapis.com/v1";
const { json: info } = await gapi(crm);
const number = info.projectNumber;

const su = "https://serviceusage.googleapis.com/v1";
const { json: enable } = await gapi(`${su}/projects/${project}/services:batchEnable`, {
  method: "POST",
  body: {
    serviceIds: [
      "iam.googleapis.com",
      "iamcredentials.googleapis.com",
      "sts.googleapis.com",
      "cloudresourcemanager.googleapis.com",
      "firestore.googleapis.com",
    ],
  },
});
await wait(enable, su);
console.log("✓ API-uri active");

await gapi(`${iam}/projects/${project}/serviceAccounts`, {
  method: "POST",
  ok: [409],
  body: {
    accountId: account,
    serviceAccount: {
      displayName: "Panou site (Vercel, fără cheie)",
      description: "Folosit doar de funcțiile Vercel ale site-ului prin OIDC. Rol: Cloud Datastore User.",
    },
  },
});
console.log("✓ cont de serviciu", email);

async function bind(getUrl, setUrl, role, member) {
  for (let i = 0; i < 5; i++) {
    const { json: policy } = await gapi(getUrl, {
      method: "POST",
      body: getUrl.includes("cloudresourcemanager") ? { options: { requestedPolicyVersion: 3 } } : {},
    });
    policy.bindings ||= [];
    let b = policy.bindings.find((x) => x.role === role && !x.condition);
    if (b?.members?.includes(member)) return;
    if (!b) policy.bindings.push((b = { role, members: [] }));
    b.members.push(member);
    try {
      await gapi(setUrl, { method: "POST", body: { policy } });
      return;
    } catch (e) {
      if (e.status !== 409 && e.status !== 400) throw e; // politică schimbată între timp sau cont încă nepropagat
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
  throw Error("Nu am putut seta rolul " + role);
}
await bind(crm + ":getIamPolicy", crm + ":setIamPolicy", "roles/datastore.user", "serviceAccount:" + email);
console.log("✓ rol Cloud Datastore User");

const pools = `${iam}/projects/${project}/locations/global/workloadIdentityPools`;
const { status: ps, json: pop } = await gapi(`${pools}?workloadIdentityPoolId=${pool}`, {
  method: "POST",
  ok: [409],
  body: { displayName: "Vercel", description: "Funcțiile Vercel ale site-ului Marcelo Tyres" },
});
if (ps !== 409) await wait(pop, iam);
const providerBody = {
  displayName: "Vercel OIDC",
  attributeMapping: {
    "google.subject": "assertion.sub",
    "attribute.project_id": "assertion.project_id",
    "attribute.environment": "assertion.environment",
  },
  attributeCondition: condition,
  oidc: { issuerUri: issuer, allowedAudiences: [audience] },
};
const { status: vs, json: vop } = await gapi(
  `${pools}/${pool}/providers?workloadIdentityPoolProviderId=${provider}`,
  { method: "POST", ok: [409], body: providerBody },
);
if (vs === 409) {
  const { json: up } = await gapi(
    `${pools}/${pool}/providers/${provider}?updateMask=attributeMapping,attributeCondition,oidc,displayName`,
    { method: "PATCH", body: providerBody },
  );
  await wait(up, iam);
} else await wait(vop, iam);
console.log("✓ pool și furnizor OIDC");

const sa = `${iam}/projects/${project}/serviceAccounts/${email}`;
await bind(
  sa + ":getIamPolicy",
  sa + ":setIamPolicy",
  "roles/iam.workloadIdentityUser",
  `principalSet://iam.googleapis.com/projects/${number}/locations/global/workloadIdentityPools/${pool}/attribute.project_id/${vercelProject}`,
);
console.log("✓ acces permis doar proiectului Vercel", vercelProject);

console.log(`
Gata. Pune în Vercel → marcelo-tyres → Settings → Environment Variables, doar Production
(nu sunt secrete, sunt doar adrese):

  GCP_WORKLOAD_PROVIDER = projects/${number}/locations/global/workloadIdentityPools/${pool}/providers/${provider}
  GCP_SERVICE_ACCOUNT   = ${email}

Verifică și Settings → Security → „Secure backend access with OIDC federation” = Enabled, Issuer Mode = Team.
Apoi Redeploy. Nu mai e nevoie de FIREBASE_SERVICE_ACCOUNT; dacă există, șterge-l.
`);
