// EMBERFALL — make.fun entry point (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html plus plain
// ES modules, no build step, no network request). This program hands it
// in: it copies game/ and screenshots/ beside this file into the output
// directory and writes dossier.json, the summary the judge reads.
//
// Paths are resolved from this module's own location, never from the
// working directory, so `node /bot/main.ts` works from any cwd with the
// repository read-only and only the output directory writable. The
// vendored make.fun helper (vendor/makefun-game.ts) builds the dossier
// when it loads; if it cannot, an equivalent dossier is written directly
// so the entry never depends on the vendor succeeding. Outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const TITLE = 'EMBERFALL — Duel of the Ashen Court';
const DESCRIPTION =
  'An original two-hero card duel in the browser: lead Kael, the Ember Knight, ' +
  'against Morvain, the Ashen Warden. Spend ember that grows each turn, build a ' +
  'board from a 26-card deck of ash hounds, grave moths, ironroot golems and the ' +
  'Phoenix of the Ninth Bell, break through Guards, and use Ward, Rush, Venom ' +
  'and Drain to bring the Warden from 30 Life to zero. A thinking AI opponent ' +
  'trades, removes threats and hunts lethal across three difficulties; every ' +
  'sound is synthesized with WebAudio and all card art is hand-drawn SVG. ' +
  'Keyboard and mouse, fully offline, no network requests.';

function listFiles(dir: string, base: string): string[] {
  const found: string[] = [];
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...listFiles(full, base));
    else if (entry.isFile()) found.push(relative(base, full).split('\\').join('/'));
  }
  return found.sort();
}

function fallbackDossier(outDir: string): string {
  const gameDir = join(outDir, 'game');
  const shotDir = join(outDir, 'screenshots');
  const files = listFiles(gameDir, gameDir).map((path) => ({
    path,
    bytes: statSync(join(gameDir, path)).size,
  }));
  const screenshots = listFiles(shotDir, shotDir)
    .filter((name) => /\.(png|jpe?g)$/i.test(name))
    .slice(0, 4)
    .map((name) => ({ path: `screenshots/${name}`, bytes: statSync(join(shotDir, name)).size }));
  return JSON.stringify(
    {
      schema: 'makefun/dossier/v1',
      title: TITLE,
      description: DESCRIPTION,
      entry: 'game/index.html',
      files,
      screenshots,
    },
    null,
    2,
  );
}

async function buildDossierText(outDir: string): Promise<string> {
  const vendorPath = join(ROOT, 'vendor', 'makefun-game.ts');
  if (existsSync(vendorPath)) {
    try {
      const vendor = await import(pathToFileURL(vendorPath).href);
      if (typeof vendor.buildDossier === 'function') {
        // The scorer's own caps: at most 4 screenshots of 256 KiB, at
        // most 993 game files / 48 MiB, paths under 1000 bytes.
        return vendor.buildDossier(outDir, {
          text_max_bytes: 163840,
          screenshots: { max: 4, max_bytes: 262144 },
          game_max_files: 993,
          game_max_bytes: 50331648,
          game_path_max_bytes: 1000,
        });
      }
    } catch {
      // Fall through to the direct dossier below.
    }
  }
  return fallbackDossier(outDir);
}

mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, 'game'), join(OUT, 'game'), { recursive: true });
mkdirSync(join(OUT, 'screenshots'), { recursive: true });
if (existsSync(join(ROOT, 'screenshots'))) {
  cpSync(join(ROOT, 'screenshots'), join(OUT, 'screenshots'), { recursive: true });
}
writeFileSync(join(OUT, 'dossier.json'), await buildDossierText(OUT));
console.log(`${TITLE}: game, screenshots and dossier written to ${OUT}`);
