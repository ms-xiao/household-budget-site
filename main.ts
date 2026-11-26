// Hearth & Ledger — the hand-in program for the household budget site.
// Node 22, standard library only. It takes the site in app/ and the
// screenshots in screenshots/ from beside this file, copies them to
// /output, and writes /output/dossier.json with the make.fun library
// (vendor/makefun-frontend.ts, the kit's copy, unchanged). The scorer
// requires dossier.json to be byte for byte what that library writes,
// so this program adds nothing of its own to the dossier.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The site itself must be there, or there is nothing to hand in.
const indexPath = join(here, "app", "index.html");
if (!existsSync(indexPath) || !statSync(indexPath).isFile()) {
  throw new Error("app/index.html is missing — the site is not built");
}

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });

const shotsDir = join(here, "screenshots");
const shots = existsSync(shotsDir) ? readdirSync(shotsDir).filter((f) => statSync(join(shotsDir, f)).isFile()) : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shots.length}`);
}
mkdirSync(join(outDir, "screenshots"), { recursive: true });
cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });

// Same caps the scorer enforces: 3–4 screenshots at most 256 KiB each,
// app/ at most 993 files and 16 MiB, dossier text at most 160 KiB.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Read the dossier back and report what was handed in, so a bad build
// is visible at once instead of surfacing later at the gate.
function countFiles(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countFiles(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}
const appCount = countFiles(join(outDir, "app"));
const dossierBytes = statSync(join(outDir, "dossier.json")).size;
if (dossierBytes === 0) throw new Error("dossier.json came out empty");
console.log(
  `Handed in: ${appCount.files} app files (${appCount.bytes} bytes), ${shots.length} screenshots, dossier ${dossierBytes} bytes.`,
);
