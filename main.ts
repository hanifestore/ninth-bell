// The Ninth Bell — every card you ring in rising pitch feeds the peal
// chain: 288 chime-card forms (48 cards × upgrades × pitch attunements),
// 14 drowned keepers, 12 bell charms, 9 flooded floors, 3 endings.
// Hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html plus ES modules,
// no build step, no network). This program is how it is handed in: it copies
// game/ and screenshots/ beside this file into the output directory and
// writes dossier.json there with the vendored make.fun library, under the
// same caps the grader enforces (4 screenshots of at most 256 KiB, dossier
// text capped at 160 KiB, game/ at most 993 entries and 48 MiB).
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

copyTree(join(here, 'game'), join(out, 'game'));
if (existsSync(join(here, 'screenshots'))) {
  copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
} else {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
}

// Fail loudly here, where the maker can read it, rather than at the gate:
// the entry needs 3–4 screenshots, each at most 256 KiB.
const shotFiles = readdirSync(join(out, 'screenshots'))
  .filter((name) => !name.startsWith('.')).sort();
if (shotFiles.length < 3 || shotFiles.length > 4) {
  console.error(`screenshots: expected 3 or 4 images, found ${shotFiles.length}`);
  process.exit(1);
}
for (const name of shotFiles) {
  const bytes = statSync(join(out, 'screenshots', name)).size;
  if (bytes > caps.screenshots.max_bytes) {
    console.error(`screenshots/${name}: ${bytes} bytes, over the 256 KiB cap`);
    process.exit(1);
  }
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  // Summarize what was handed in: game file count and total bytes beside the
  // dossier size, so a bloated or empty game/ is obvious in the run log.
  let gameFiles = 0;
  let gameBytes = 0;
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else { gameFiles += 1; gameBytes += statSync(path).size; }
    }
  };
  walk(join(out, 'game'));
  console.log(`The Ninth Bell handed in: dossier.json ${statSync(join(out, 'dossier.json')).size} bytes, `
    + `${shotFiles.length} screenshots (${shotFiles.join(', ')}), `
    + `game/ ${gameFiles} files, ${gameBytes} bytes.`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
