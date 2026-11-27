import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 8098;
const BASE_URL = `http://localhost:${PORT}/index.html`;
const SHOTS_FILE = path.resolve('shots.json');
const SCREENSHOTS_DIR = path.resolve('screenshots');

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

const shots = JSON.parse(fs.readFileSync(SHOTS_FILE, 'utf-8'));

console.log(`[capture_screenshots] Starting game server on port ${PORT}...`);
const server = spawn('node', ['--experimental-strip-types', 'serve.ts', '--port', String(PORT)], {
  stdio: 'inherit',
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  await sleep(1200);

  try {
    for (const shot of shots) {
      const targetUrl = `${BASE_URL}${shot.query}`;
      const rawPng = `/tmp/raw_${shot.name}.png`;
      const finalJpg = path.join(SCREENSHOTS_DIR, shot.name);

      console.log(`[capture_screenshots] Capturing ${shot.name} from ${targetUrl}...`);

      const chromeCmd = [
        'google-chrome-stable',
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu',
        '--window-size=1280,720',
        '--hide-scrollbars',
        '--virtual-time-budget=2000',
        `--screenshot=${rawPng}`,
        `"${targetUrl}"`,
      ].join(' ');

      execSync(chromeCmd, { stdio: 'inherit' });

      // Convert PNG to JPEG quality 92 via PIL
      const pyScript = `
from PIL import Image
img = Image.open("${rawPng}").convert("RGB")
img.save("${finalJpg}", "JPEG", quality=92, optimize=True)
`;
      execSync(`python3 -c '${pyScript}'`, { stdio: 'inherit' });

      const stats = fs.statSync(finalJpg);
      const sizeKiB = (stats.size / 1024).toFixed(1);
      console.log(`[capture_screenshots] Saved ${shot.name}: ${stats.size} bytes (${sizeKiB} KiB)`);

      if (stats.size > 262144) {
        throw new Error(`Screenshot ${shot.name} exceeds 256 KiB limit: ${stats.size} bytes`);
      }
    }
    console.log('[capture_screenshots] All screenshots captured successfully.');
  } finally {
    console.log('[capture_screenshots] Stopping game server...');
    server.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error('[capture_screenshots] Failed:', err);
  server.kill('SIGTERM');
  process.exit(1);
});
