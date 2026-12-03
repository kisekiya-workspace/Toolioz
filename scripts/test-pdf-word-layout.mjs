import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';
import ts from 'typescript';

const source = await readFile(new URL('../src/lib/pdf-word-layout.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { rebuildPdfParagraphs } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
const text = (str, x, y, width, size = 11) => ({ str, dir: 'ltr', transform: [size, 0, 0, size, x, y], width, height: size });

const report = [
  text('Quarterly report', 40, 760, 145, 22),
  text('Projects ', 40, 730, 48),
  text('opened & tracked', 88, 730, 90),
  text('• Next steps', 40, 710, 60),
];
assert.deepEqual(rebuildPdfParagraphs(report, 612).map(({ text, heading }) => ({ text, heading })), [
  { text: 'Quarterly report', heading: true },
  { text: 'Projects opened & tracked', heading: false },
  { text: '• Next steps', heading: false },
]);

const columns = Array.from({ length: 3 }, (_, index) => [
  text(`Left ${index + 1}`, 50, 730 - index * 22, 100),
  text(`Right ${index + 1}`, 343, 730 - index * 22, 100),
]).flat().reverse();
assert.deepEqual(rebuildPdfParagraphs(columns, 612).map(({ text }) => text), [
  'Left 1', 'Left 2', 'Left 3', 'Right 1', 'Right 2', 'Right 3',
]);
assert.deepEqual(rebuildPdfParagraphs([], 612), []);

const colorSource = await readFile(new URL('../src/lib/pdf-word-text-color.ts', import.meta.url), 'utf8');
const colorJavaScript = ts.transpileModule(colorSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText.replace(/['"]pdfjs-dist['"]/, JSON.stringify(import.meta.resolve('pdfjs-dist/legacy/build/pdf.mjs')));
const { colorPdfText } = await import(`data:text/javascript;base64,${Buffer.from(colorJavaScript).toString('base64')}`);

const sample = await PDFDocument.create();
const page = sample.addPage();
const font = await sample.embedFont(StandardFonts.Helvetica);
page.drawText('White', { x: 24, y: 700, size: 14, font, color: rgb(1, 1, 1) });
page.drawText('Black', { x: 24, y: 670, size: 14, font, color: rgb(0, 0, 0) });
page.drawText('Red ', { x: 24, y: 640, size: 14, font, color: rgb(1, 0, 0) });
page.drawText('Blue', { x: 24 + font.widthOfTextAtSize('Red ', 14), y: 640, size: 14, font, color: rgb(0, 0, 1) });
const task = getDocument({
  data: await sample.save(),
  standardFontDataUrl: fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/', import.meta.url)).replaceAll('\\', '/'),
});
try {
  const rendered = await (await task.promise).getPage(1);
  const content = await rendered.getTextContent();
  const items = content.items.filter((item) => item.str?.trim());
  const operations = await rendered.getOperatorList();
  const result = colorPdfText(operations, items);
  assert.deepEqual(result.flat().map(({ text, color }) => ({ text: text.trim(), color })), [
    { text: 'White', color: 'FFFFFF' },
    { text: 'Black', color: '000000' },
    { text: 'Red', color: 'FF0000' },
    { text: 'Blue', color: '0000FF' },
  ]);
  assert.equal(colorPdfText(operations, [{ str: 'Unmatched text' }]), undefined);
  const clipped = {
    fnArray: [OPS.setTextRenderingMode, OPS.showText],
    argsArray: [[4], [[{ unicode: 'X' }]]],
  };
  assert.equal(colorPdfText(clipped, [{ str: 'X' }]), undefined);
} finally {
  await task.destroy();
}
console.log('PDF-to-Word layout and text color regressions passed.');
