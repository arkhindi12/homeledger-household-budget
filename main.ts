// HomeLedger entrypoint, rewritten by hand in this session, 2026-11-28.
// The site itself is the app folder next to this file: plain static
// files that a browser opens at app/index.html (ES modules and CSS,
// no build step). Nothing that runs, styles, or shows the site is
// loaded over the network. This program hands the site over: it copies
// app and screenshots from next to this file into the output folder
// and writes dossier.json, the summary the judges read, using the
// vendored make.fun library. Leave vendor/makefun-frontend.ts alone,
// because the scorer requires dossier.json to be byte-for-byte the
// same as the copy its own code writes.
//
// To run it locally, serve with serve.ts from the kit and open
// localhost on port 8080. Outside the grader container, the
// MAKEFUN_OUTPUT_DIR environment variable replaces the output folder:
// for example, make an out folder and run with that variable pointing
// at out.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });

const localShots = join(here, "screenshots");
if (existsSync(localShots)) {
  cpSync(localShots, join(outDir, "screenshots"), { recursive: true });
}

// Caps taken from the scorer reference: only the text byte limit
// shapes bytes; the rest reject entries the scorer would reject
// (more than 4 screenshots, or one over 256 KiB; more than 993 files
// and directories inside app, or app over 16 MiB).
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

writeFileSync(join(outDir, "dossier.json"), dossier);
console.log("Dossier size: " + dossier.length + " characters");

const copiedEntries = readdirSync(join(outDir, "app"));
console.log(
  "HomeLedger copied " +
    copiedEntries.length +
    " app entries to " +
    outDir +
    " and wrote " +
    join(outDir, "dossier.json")
);
