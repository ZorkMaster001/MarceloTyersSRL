import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { resolve, delimiter, join } from "node:path";
import { homedir } from "node:os";
const dev = process.argv[2] === "dev";
const cli = ".firebase/cli/node_modules/firebase-tools/lib/bin/firebase.js";
const env = {
  ...process.env,
  FIREBASE_EMULATORS_PATH: resolve(".firebase/emulators"),
  XDG_CONFIG_HOME: resolve(".firebase/config"),
  FIREBASE_CLI_DISABLE_UPDATE_CHECK: "true",
  NEXT_TELEMETRY_DISABLED: "1",
};
if(process.platform==="win32"){env.PATH=process.env.PATH; delete env.Path;}
const jdks = join(homedir(), ".jdks");
if (process.platform === "win32" && existsSync(jdks)) {
  const jdk = readdirSync(jdks)
    .sort()
    .reverse()
    .find((d) => existsSync(join(jdks, d, "bin/java.exe")));
  if (jdk) env.PATH = join(jdks, jdk, "bin") + delimiter + env.PATH;
}
if (!existsSync(cli)) {
  const install = spawnSync(
    "npm",
    [
      "install",
      "--prefix",
      ".firebase/cli",
      "firebase-tools@15.39.0",
      "--no-audit",
      "--no-fund",
    ],
    { env, stdio: "inherit", shell: process.platform === "win32" },
  );
  if (install.status !== 0) process.exit(1);
}
if (dev && !existsSync(".env.local")) {
  const setup = spawnSync(
    process.execPath,
    ["scripts/admin-setup.mjs", "--local"],
    { env, stdio: "inherit" },
  );
  if (setup.status !== 0) process.exit(1);
}
const args = [
  "emulators:exec",
  "--only",
  "firestore",
  "--project",
  "demo-marcelo",
];
if (dev) {
  args.push("--export-on-exit=.firebase/local");
  if (existsSync(".firebase/local/firebase-export-metadata.json"))
    args.push("--import=.firebase/local");
}
args.push(dev ? "npm run dev" : "node scripts/verifica-admin.mjs");
process.exitCode =
  spawnSync(process.execPath, [cli, ...args], { env, stdio: "inherit" })
    .status ?? 1;
