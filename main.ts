// Twin Harbors dossier builder: writes dossier.json for the make.fun scorer.
// Run with: node main.ts   (output dir from MAKEFUN_OUTPUT_DIR, else ./output)

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(root, 'output');

// The screenshot manifest names the renders the dossier must carry; fail
// loudly here rather than handing the scorer a short set.
const shotsPath = join(root, 'shots.json');
const shots = JSON.parse(readFileSync(shotsPath, 'utf8')) as {
  screenshots: { file: string; caption: string }[];
};
for (const shot of shots.screenshots) {
  const file = join(root, 'screenshots', shot.file);
  if (!existsSync(file)) throw new Error(`missing screenshot: screenshots/${shot.file}`);
}

const dossier = buildDossier(root, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, 'dossier.json');
writeFileSync(outFile, dossier);
console.log(`Twin Harbors: wrote ${outFile} (${dossier.length} bytes, ${shots.screenshots.length} screenshots)`);
