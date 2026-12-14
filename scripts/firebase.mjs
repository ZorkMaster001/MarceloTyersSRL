// Rulează Firebase CLI-ul local al proiectului cu configurarea lui (.firebase/config),
// fără să atingă un Firebase CLI instalat global. Ex.: npm run firebase -- login
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
const cli = ".firebase/cli/node_modules/firebase-tools/lib/bin/firebase.js";
process.exitCode =
  spawnSync(process.execPath, [cli, ...process.argv.slice(2)], {
    stdio: "inherit",
    env: {
      ...process.env,
      XDG_CONFIG_HOME: resolve(".firebase/config"),
      FIREBASE_CLI_DISABLE_UPDATE_CHECK: "true",
    },
  }).status ?? 1;
