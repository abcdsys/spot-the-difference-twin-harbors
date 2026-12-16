// Twin Harbors — make.fun hand-in program.
//
// The playable game is the static site under game/ (no build step, no
// network). This program is what the grader runs: it stages game/ and
// screenshots/ into the output directory, then asks the vendored kit
// library to summarise the staged tree into dossier.json, the document
// the judge reads alongside the screenshots.
//
// Run it locally the same way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Copy one repository directory into the output tree, creating it first. */
function stageDirectory(name: string): number {
  const source = join(repoRoot, name);
  const target = join(outputDir, name);
  mkdirSync(target, { recursive: true });
  if (!existsSync(source)) return 0;
  cpSync(source, target, { recursive: true });
  return countFiles(target);
}

/** Count regular files below a directory, for the run summary. */
function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) total += countFiles(path);
    else if (statSync(path).isFile()) total += 1;
  }
  return total;
}

// The gate caps this bounty grades under: a 160 KiB dossier text, at most
// four screenshots of 256 KiB each, and game/ inside the platform limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
const gameFiles = stageDirectory('game');
const shotFiles = stageDirectory('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Twin Harbors staged: ${gameFiles} game files, ${shotFiles} screenshots`);
  console.log(`dossier.json written (${Buffer.byteLength(dossier)} bytes)`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`Twin Harbors hand-in refused: ${error.message}`);
  process.exitCode = 1;
}
