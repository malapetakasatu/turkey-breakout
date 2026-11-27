import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = join(fileURLToPath(import.meta.url), '..');
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

if (!existsSync(out)) {
  mkdirSync(out, { recursive: true });
}

// Copy game web directory
const gameSrc = join(root, 'game');
const gameDest = join(out, 'game');
if (existsSync(gameSrc)) {
  cpSync(gameSrc, gameDest, { recursive: true });
}

// Copy screenshots directory
const screenshotsSrc = join(root, 'screenshots');
const screenshotsDest = join(out, 'screenshots');
if (existsSync(screenshotsSrc)) {
  cpSync(screenshotsSrc, screenshotsDest, { recursive: true });
}

// Generate the verified make.fun dossier metadata with strict limits
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
});

writeFileSync(join(out, 'dossier.json'), JSON.stringify(dossier, null, 2));
console.log('Successfully bundled game and generated dossier.json in:', out);
