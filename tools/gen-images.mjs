// Generates the illustration set for the news page with MiniMax image-01.
//
//   node tools/gen-images.mjs            # only the shots that are still missing
//   node tools/gen-images.mjs --force    # regenerate everything
//   node tools/gen-images.mjs bahrain    # regenerate one shot
//
// The API key is read from process.env.MINIMAX_API_KEY and is never printed,
// echoed or written to disk. Only the HTTP status code and the API's
// base_resp object are printed for every request.
//
// Every picture is an illustration of a place, an object or a scene: no
// likeness of a real person, no face, no text, no logo, no news photograph.

import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW_DIR = join(ROOT, 'assets', 'raw');
const OUT_DIR = join(ROOT, 'assets');
const API_URL = 'https://api.minimax.io/v1/image_generation';
const SIPS = '/usr/bin/sips';

const PHOTO_STYLE =
  'shot on 35mm film, natural light, visible film grain, slightly imperfect off-centre composition, ' +
  'muted natural colours, no plastic sheen, no oversharpening, no text, no watermark, no logo, no flag, ' +
  'no recognisable human face, no caricature';

// Shots used on the page. `maxWidth` is the width the compressed JPEG is
// scaled to; the lead picture is displayed large, the card pictures as a
// narrow strip, so they are kept smaller.
const SHOTS = [
  {
    name: 'libya',
    ratio: '16:9',
    maxWidth: 900,
    prompt:
      'A Mediterranean naval base at dawn after an attack: a grey patrol vessel listing and half submerged against ' +
      'a concrete quay, black smoke drifting off the dock, scattered sparks on the water, cranes and low ' +
      'warehouses behind, orange dawn light through haze, seen from far away so no people are visible, no text, ' +
      'no flag, no national marking, no insignia, ' +
      PHOTO_STYLE,
  },
  {
    name: 'bahrain',
    ratio: '21:9',
    maxWidth: 720,
    prompt:
      'Blue hour over a Gulf coastal refinery and port: lit distillation towers, a flare stack, storage tanks and ' +
      'cranes along calm dark water, one bright flare arcing across the sky and leaving a thin smoke trail, sand ' +
      'haze on the horizon, no people, no text, no flag, no logo, ' +
      PHOTO_STYLE,
  },
  {
    name: 'cop31',
    ratio: '21:9',
    maxWidth: 720,
    prompt:
      'Photograph of an empty modern conference hall in the late afternoon: rows of plain grey chairs facing a ' +
      'bare stage, tall windows along one side opening onto a Mediterranean coast of pine trees and calm sea, ' +
      'low warm sunlight falling in long stripes across the carpet, dust visible in the air, ' +
      PHOTO_STYLE,
  },
  {
    name: 'korea',
    ratio: '21:9',
    maxWidth: 720,
    prompt:
      'An empty examination hall in a Korean high school: rows of wooden desks with small privacy partitions, ' +
      'overhead fluorescent strips, a large blank dark green board, cold winter daylight through tall windows, ' +
      'no people, nothing written on the board, no text, no logo, ' +
      PHOTO_STYLE,
  },
  {
    name: 'taipei',
    ratio: '21:9',
    maxWidth: 720,
    prompt:
      'Night exterior of a grand cinema on a Taipei boulevard: red carpet steps leading to an open doorway hung ' +
      'with gold drapes, warm spotlights on the stone facade, palm trees and a quiet empty street, no people, no ' +
      'posters, no text, no logo, ' +
      PHOTO_STYLE,
  },
  {
    name: 'protest',
    ratio: '21:9',
    maxWidth: 720,
    prompt:
      'Photograph taken from directly above a huge crowd of demonstrators marching through a European city square ' +
      'on a grey winter day: the crowd reads as a dense texture of dark coats and bare heads seen from the top, ' +
      'plain unlettered cloth banners in muted colours held above them, surrounding rooftops and bare plane trees, ' +
      'flat overcast light, no individual face visible, no national flag, ' +
      PHOTO_STYLE,
  },
  {
    name: 'nigeria',
    ratio: '21:9',
    maxWidth: 720,
    prompt:
      'A wide brown river in the Niger delta at dawn: a long wooden passenger boat with a small outboard motor and a ' +
      'second canoe moored near the bank, mangrove trees and reeds, low mist lying on the water, seen from a ' +
      'distance so no face is visible, no text, no logo, ' +
      PHOTO_STYLE,
  },
  {
    name: 'moto',
    ratio: '21:9',
    maxWidth: 720,
    prompt:
      'An empty motorcycle road-racing circuit at dusk: red and white kerbs on a wide asphalt corner, a long ' +
      'straight receding into the distance, empty grandstands and closed pit garages, floodlights just coming on, ' +
      'low warm sun and long shadows, no motorcycle, no rider, no people, no sponsor boards, no text, no logo, ' +
      PHOTO_STYLE,
  },
  {
    name: 'tennis',
    ratio: '21:9',
    maxWidth: 720,
    prompt:
      'An empty indoor tennis arena at night: a blue hard court with a white net at the centre, empty tiered stands ' +
      'fading into darkness, bright even lighting on the court surface, no people, no sponsor boards, no text, ' +
      'no logo, ' +
      PHOTO_STYLE,
  },
];

function compress(rawPath, outPath, maxWidth) {
  execFileSync(SIPS, [
    '-s', 'format', 'jpeg',
    '-s', 'formatOptions', '74',
    '-Z', String(maxWidth),
    rawPath,
    '--out', outPath,
  ]);
}

async function generate(shot) {
  const body = {
    model: 'image-01',
    prompt: shot.prompt,
    aspect_ratio: shot.ratio,
    response_format: 'base64',
    n: 1,
    prompt_optimizer: false,
  };

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.MINIMAX_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  const raw = await res.text();
  let json = null;
  try {
    json = JSON.parse(raw);
  } catch {
    console.log(`[${shot.name}] status=${res.status} base_resp={"status_code":"unparsable body"}`);
    return false;
  }

  const baseResp = json?.base_resp ?? {};
  console.log(`[${shot.name}] status=${res.status} base_resp=${JSON.stringify(baseResp)}`);

  const b64 = json?.data?.image_base64?.[0];
  if (!b64) {
    console.log(`[${shot.name}] no image data in response`);
    return false;
  }

  mkdirSync(RAW_DIR, { recursive: true });
  const rawPath = join(RAW_DIR, `${shot.name}.png`);
  writeFileSync(rawPath, Buffer.from(b64, 'base64'));

  const outPath = join(OUT_DIR, `${shot.name}.jpg`);
  compress(rawPath, outPath, shot.maxWidth);
  rmSync(rawPath, { force: true });

  console.log(`[${shot.name}] wrote assets/${shot.name}.jpg`);
  return true;
}

async function main() {
  const key = process.env.MINIMAX_API_KEY;
  if (!key) {
    console.error('MINIMAX_API_KEY is not set in the environment.');
    process.exit(1);
  }

  const argv = process.argv.slice(2);
  const force = argv.includes('--force');
  const names = argv.filter((a) => !a.startsWith('--'));

  mkdirSync(OUT_DIR, { recursive: true });

  const shots = names.length
    ? SHOTS.filter((s) => names.includes(s.name))
    : SHOTS;

  for (const shot of shots) {
    const outPath = join(OUT_DIR, `${shot.name}.jpg`);
    if (!force && existsSync(outPath)) {
      console.log(`[${shot.name}] already present, skipped`);
      continue;
    }
    await generate(shot);
  }
}

main();
