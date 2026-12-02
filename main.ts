// Petal Patch — the hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/ (open game/index.html in a
// browser and play; no build step, no network). This program delivers it:
// it copies game/ and screenshots/ into the output directory and writes
// dossier.json there with the vendored make.fun library, which is how the
// judges receive the entry.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// MAKEFUN_OUTPUT_DIR stands in for /output outside the grader. The output
// directory itself is never deleted — only its previous contents are
// cleared — and two runs write exactly the same bytes.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Clear the output directory's contents (never the directory itself: in
// the grader it is a mount the process cannot remove).
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) {
  rmSync(join(out, name), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the scorer enforces; buildDossier refuses anything over them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: wrote dossier.json (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written — buildDossier refused this entry: ${err.message}`);
    console.error('main.ts: fix the file it names (over a cap, or not a plain file) and run again.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
