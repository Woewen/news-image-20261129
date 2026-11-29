// News image entry (Node 22, standard library only).
//
// The entry is the image beside this file, entry.png: a newspaper front page
// summing up Sunday 29 November 2026's world news. This program copies it to
// the grader's output directory. The copy is byte for byte, so two runs write
// identical files: no network, no clock, no randomness.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// When MAKEFUN_OUTPUT_DIR is unset the program writes to /output, the
// directory the grader provides.

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const source = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// Self-check: warn on stderr when the image is past the gate's limits
// (at most 1 MiB, at most 1024 by 1024 pixels). The gate itself decides;
// this only surfaces the problem on a local run.
const bytes = statSync(source).size;
const head = readFileSync(source).subarray(0, 24);
const isPng =
  head.length >= 24 &&
  head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47 &&
  head[4] === 0x0d && head[5] === 0x0a && head[6] === 0x1a && head[7] === 0x0a &&
  String.fromCharCode(...head.subarray(12, 16)) === 'IHDR';
if (!isPng) {
  console.error('main.ts: entry.png is not a PNG file');
} else {
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (bytes > 1048576) console.error(`main.ts: entry.png is ${bytes} bytes (max 1048576)`);
  if (width > 1024 || height > 1024) {
    console.error(`main.ts: entry.png is ${width}x${height} pixels (max 1024x1024)`);
  }
}
