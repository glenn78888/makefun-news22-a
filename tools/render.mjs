// Renders news.html into the competition entry image.
//
//   node tools/render.mjs
//
// Chrome (installed on this Mac) renders the page headless at 1024x1024 and
// writes a PNG. The entry must be a real PNG of at most 1 MiB, so the
// screenshot is quantized to a fixed palette with the deterministic tools of
// tools/pngq.mjs (median cut over the picture's own histogram, fixed zlib
// level, fixed row filters). Nothing is installed, nothing is downloaded, and
// two runs of the whole build produce the same bytes.

import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { decodePng, encodePng, quantize } from './pngq.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = join(ROOT, 'news.html');
const TMP = join(ROOT, '.render-tmp');
const OUT = join(ROOT, 'entry.png');
const MAX_BYTES = 1024 * 1024;
const SIZE = 1024;

const CHROME_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

// palette sizes tried in order until the PNG fits under the size cap
const ATTEMPTS = [
  { colors: 256, dither: true },
  { colors: 256, dither: false },
  { colors: 192, dither: true },
  { colors: 128, dither: true },
  { colors: 96, dither: true },
  { colors: 64, dither: true },
];

function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error('No Chrome/Chromium binary found.');
}

function screenshot(chrome, outPath) {
  execFileSync(
    chrome,
    [
      '--headless',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--default-background-color=FFFFFFFF',
      '--virtual-time-budget=6000',
      `--user-data-dir=${TMP}/profile`,
      `--window-size=${SIZE},${SIZE}`,
      `--screenshot=${outPath}`,
      pathToFileURL(PAGE).href,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
}

function pngSize(path) {
  const image = decodePng(readFileSync(path));
  return { width: image.width, height: image.height };
}

function main() {
  const chrome = findChrome();

  rmSync(TMP, { recursive: true, force: true });
  mkdirSync(TMP, { recursive: true });

  const png = join(TMP, 'page.png');
  screenshot(chrome, png);

  const rawSize = statSync(png).size;
  const { width, height } = pngSize(png);
  console.log(`screenshot: ${width}x${height}, ${rawSize} bytes`);

  let written = false;
  let description = '';

  if (rawSize <= MAX_BYTES) {
    writeFileSync(OUT, readFileSync(png));
    written = true;
    description = 'truecolour PNG, unchanged';
  } else {
    const image = decodePng(readFileSync(png));
    for (const attempt of ATTEMPTS) {
      const { palette, indices } = quantize(image, attempt.colors, attempt.dither);
      const encoded = encodePng(image.width, image.height, palette, indices);
      if (encoded.length <= MAX_BYTES) {
        writeFileSync(OUT, encoded);
        written = true;
        description = `palette PNG, ${palette.length} colours, dither ${attempt.dither ? 'on' : 'off'}`;
        break;
      }
      console.log(`  ${palette.length} colours${attempt.dither ? ' + dither' : ''}: ${encoded.length} bytes, too large`);
    }
  }

  if (!written) throw new Error('Could not get entry.png under 1 MiB.');

  const bytes = statSync(OUT).size;
  const head = [...readFileSync(OUT).subarray(0, 4)].map((b) => b.toString(16).padStart(2, '0')).join(' ');
  console.log(`entry.png: ${width}x${height}, ${bytes} bytes, ${description}, header ${head}`);

  rmSync(TMP, { recursive: true, force: true });
}

main();
