// Renders news.html into the competition entry image.
//
//   node tools/render.mjs
//
// Chrome (installed on this Mac) renders the page headless at 1024x1024 and
// writes a PNG; the PNG is then re-encoded as JPEG (the entry may be a JPEG
// under the name entry.png) so that the file stays under 1 MiB. Nothing is
// installed and nothing is downloaded.

import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = join(ROOT, 'news.html');
const TMP = join(ROOT, '.render-tmp');
const OUT = join(ROOT, 'entry.png');
const SIPS = '/usr/bin/sips';
const MAX_BYTES = 1024 * 1024;
const SIZE = 1024;

const CHROME_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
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
      '--virtual-time-budget=6000',
      `--user-data-dir=${TMP}/profile`,
      `--window-size=${SIZE},${SIZE}`,
      `--screenshot=${outPath}`,
      pathToFileURL(PAGE).href,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
}

function toJpeg(pngPath, outPath, quality) {
  execFileSync(SIPS, [
    '-s', 'format', 'jpeg',
    '-s', 'formatOptions', String(quality),
    pngPath,
    '--out', outPath,
  ]);
}

function imageSize(path) {
  const out = execFileSync(SIPS, ['-g', 'pixelWidth', '-g', 'pixelHeight', path], {
    encoding: 'utf8',
  });
  const width = Number(out.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const height = Number(out.match(/pixelHeight:\s*(\d+)/)?.[1]);
  return { width, height };
}

function main() {
  const chrome = findChrome();

  rmSync(TMP, { recursive: true, force: true });
  mkdirSync(TMP, { recursive: true });

  const png = join(TMP, 'page.png');
  screenshot(chrome, png);

  let quality = 82;
  let written = false;
  for (; quality >= 40; quality -= 6) {
    toJpeg(png, OUT, quality);
    if (statSync(OUT).size <= MAX_BYTES) {
      written = true;
      break;
    }
    console.log(`quality ${quality}: ${statSync(OUT).size} bytes, still too large`);
  }
  if (!written) {
    throw new Error('Could not get entry.png under 1 MiB.');
  }

  const { width, height } = imageSize(OUT);
  const bytes = statSync(OUT).size;
  console.log(`entry.png: ${width}x${height}, ${bytes} bytes, jpeg quality ${quality}`);

  rmSync(TMP, { recursive: true, force: true });
}

main();
