import { randomBytes, createHash } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
const code = randomBytes(32).toString("base64url");
const setting =
  "ADMIN_SETUP_HASH=" + createHash("sha256").update(code).digest("hex");
if (process.argv.includes("--local")) {
  const file = ".env.local";
  if (existsSync(file) && /^(ADMIN_|FIRESTORE_)/m.test(readFileSync(file, "utf8")))
    throw Error("Există deja o configurare. Verifică .env.local.");
  appendFileSync(
    file,
    "\nADMIN_ORIGIN=http://localhost:3000\nFIRESTORE_EMULATOR_HOST=127.0.0.1:8187\n" +
      setting +
      "\n",
  );
} else console.log(setting);
console.log(
  "Cod privat pentru prima activare la /admin (nu îl trimite nimănui):",
  code,
);
