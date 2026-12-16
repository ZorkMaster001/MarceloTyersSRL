// Cod de activare pentru /admin, fără redeploy în Vercel. Scrie în Firestore (private/setup)
// doar amprenta SHA-256 a codului, valabilă 30 de minute și de unică folosință.
// Merge și pentru recuperare (telefon pierdut): cine poate rula scriptul are oricum acces la proiect.
//   npm run admin:cod
import { randomBytes, createHash } from "node:crypto";
import QRCode from "qrcode";
import { gapi, project } from "./google.mjs";

const minutes = 30;
const code = randomBytes(24).toString("base64url");
const hash = createHash("sha256").update(code).digest("hex");
const expires = Date.now() + minutes * 60000;
await gapi(
  `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/private/setup`,
  {
    method: "PATCH",
    body: {
      fields: {
        hash: { stringValue: hash },
        expires: { integerValue: String(expires) },
      },
    },
  },
);
const link = `https://marcelo-tyres.eu/admin#cod=${code}`;
console.log(`
Cel mai simplu: scanează cu camera telefonului, apasă butonul și pune amprenta.

${await QRCode.toString(link, { type: "terminal", small: true })}
Sau manual. Cod de activare (valabil ${minutes} de minute, o singură folosire):

    ${code}

Deschide https://marcelo-tyres.eu/admin → „Prima activare sau dispozitiv pierdut”,
lipește codul și confirmă cu amprenta / fața / PIN-ul. Nu trimite codul pe chat sau e-mail.
`);
