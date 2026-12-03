import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import ts from 'typescript';

const source = await readFile(new URL('../src/lib/pdf-compression-objects.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const script = outputText.replace(/['"]pdf-lib['"]/, JSON.stringify(import.meta.resolve('pdf-lib')));
const { compactPdfObjects } = await import(`data:text/javascript;base64,${Buffer.from(script).toString('base64')}`);

const document = await PDFDocument.create();
const { context } = document;
const pixels = new Uint8Array(1600).fill(92);
const dictionary = { Type: 'XObject', Subtype: 'Image', Width: 40, Height: 40, ColorSpace: 'DeviceGray', BitsPerComponent: 8 };
const first = context.register(context.stream(pixels, dictionary));
const duplicate = context.register(context.stream(pixels, dictionary));
const inverted = context.register(context.stream(pixels, { ...dictionary, Decode: [1, 0] }));
const unreachable = context.register(context.stream(new Uint8Array(8192)));
const images = [first, duplicate, inverted].map((ref) => {
  const page = document.addPage();
  const key = page.node.newXObject('Image', ref);
  return () => page.node.Resources().lookup(PDFName.of('XObject')).get(key);
});
document.setTitle('Compression test');
await document.attach(new Uint8Array([1, 2, 3]), 'reference.bin');
await document.flush();

assert.equal(await compactPdfObjects(context), 1);
assert.equal(images[0](), first);
assert.equal(images[1](), first);
assert.equal(images[2](), inverted);
assert.equal(context.lookup(duplicate), undefined);
assert.equal(context.lookup(unreachable), undefined);
assert(context.lookup(first) instanceof PDFRawStream);
assert(context.lookup(inverted) instanceof PDFRawStream);
assert.equal(document.getTitle(), 'Compression test');
assert(document.catalog.has(PDFName.of('Names')));
console.log('PDF object compression regressions passed.');
