import { cp, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const packagePath = require.resolve('pdfjs-dist/package.json');
const { version } = require(packagePath);
const output = join('public', 'pdfjs', version);
await mkdir(output, { recursive: true });
await Promise.all(['cmaps', 'iccs', 'standard_fonts', 'wasm'].map((directory) =>
  cp(join(dirname(packagePath), directory), join(output, directory), { recursive: true }),
));
