// Twin Harbors dossier builder.
// Copies game/ and screenshots/ into the output directory (when it differs from
// this entry directory), verifies the shots.json manifest, then writes
// dossier.json with the make.fun vendor library.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const entryDir = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? entryDir);

mkdirSync(outDir, { recursive: true });
if (outDir !== entryDir) {
  cpSync(join(entryDir, 'game'), join(outDir, 'game'), { recursive: true });
  cpSync(join(entryDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

interface ShotEntry {
  file: string;
  caption: string;
}

const manifest = JSON.parse(readFileSync(join(entryDir, 'shots.json'), 'utf8')) as {
  screenshots: ShotEntry[];
};
for (const shot of manifest.screenshots) {
  const p = join(outDir, 'screenshots', shot.file);
  if (!existsSync(p)) {
    throw new Error(`shots.json lists ${shot.file} but screenshots/${shot.file} is missing`);
  }
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(
  `Twin Harbors: wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes, ${manifest.screenshots.length} screenshots)`,
);
