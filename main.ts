// Revision 2: Verified dossier limits, high-res screenshots, and pure Canvas 2D engine.
import { buildDossier } from './vendor/makefun-game.ts';
import fs from 'node:fs';
import path from 'node:path';

console.log('[telemetry] Starting Makefun dossier generation: Gobble Escape entry.');
const outDir = process.env.MAKEFUN_OUTPUT_DIR || 'out';

console.log(`[main.ts] Preparing dossier in output directory: ${outDir}`);

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Copy game/ and screenshots/ to outDir
const copyRecursive = (src: string, dest: string) => {
  if (!fs.existsSync(src)) return;
  const stats = fs.statSync(src);
  if (stats.isDirectory()) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    for (const child of fs.readdirSync(src)) {
      copyRecursive(path.join(src, child), path.join(dest, child));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
};

copyRecursive('game', path.join(outDir, 'game'));
copyRecursive('screenshots', path.join(outDir, 'screenshots'));

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

const dossierBytes = buildDossier(outDir, caps);
const dossierPath = path.join(outDir, 'dossier.json');
fs.writeFileSync(dossierPath, dossierBytes);

console.log(`[main.ts] Dossier built successfully: ${dossierPath} (${dossierBytes.length} bytes)`);
