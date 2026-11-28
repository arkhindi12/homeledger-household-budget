// HomeLedger entrypoint — written by hand in this session, 28 Nov 2026.
//
// The site itself is the plain static folder app/ next to this file:
// it opens in a browser at app/index.html (ES modules, CSS, no build
// step). Nothing is fetched, styled or shown over the network.
// This program hands the site over: it copies app/ and screenshots/
// from beside this file into the output folder and writes dossier.json,
// the summary the judges read, using the vendored make.fun library.
// Leave vendor/makefun-frontend.ts alone — the scorer requires
// dossier.json to be byte-identical to what its own copy writes.
//
// Run it locally with: serve the app folder (the kit ships serve.ts,
// or any static server on port 8080), then
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

// Scorer caps, from the scorer reference: only the text byte cap shapes
// the bytes; the rest reject entries the scorer would reject anyway
// (more than 4 screenshots or one over 256 KiB; more than 993 files
// and directories in app, or app over 16 MiB).
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2));

// One-line summary so the operator can see the result without opening
// the output folder by hand.
const appFiles = readdirSync(join(outDir, "app")).length;
console.log(
  `HomeLedger dossier written to ${join(outDir, "dossier.json")} (${appFiles} files in app/).`
);
