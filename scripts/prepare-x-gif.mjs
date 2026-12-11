import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

// Keep the decoder under the static host's per-file size limit.
const core = 'node_modules/@ffmpeg/core/dist/umd/ffmpeg-core';
const out = 'public/x-gif-core';
await mkdir(out, { recursive: true });
await Promise.all([
  copyFile(core + '.js', out + '/core.js'),
  readFile(core + '.wasm').then(bytes => writeFile(out + '/decoder.bin', gzipSync(bytes))),
]);
