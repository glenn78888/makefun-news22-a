// Entry point for the make.fun competition "news-image-20261122"
// (Sum up 22 November's world news in one image).
//
// The image itself is entry.png in this repository; this program copies it
// byte for byte into the output directory. No network, no randomness: two
// runs write the same bytes.
//
// Outside the grader's container MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
copyFileSync(new URL('./entry.png', import.meta.url), join(outputDir, 'entry.png'));
