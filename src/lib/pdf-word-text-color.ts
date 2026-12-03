import { OPS } from 'pdfjs-dist';
import type { PDFOperatorList, TextItem } from 'pdfjs-dist/types/src/display/api';

export const pdfTextPaintOperations = new Set<number>([
  OPS.showText, OPS.showSpacedText, OPS.nextLineShowText, OPS.nextLineSetSpacingShowText,
]);

export type ColoredText = { text: string; color: string };

type TextPaint = {
  fill: string | undefined;
  alpha: number;
  mode: number;
  mask: boolean;
  blend: boolean;
};

function normalizedCharacters(value: string) {
  return Array.from(value.normalize('NFKD').replace(/[\s\u00ad\u200b-\u200f\u202a-\u202e\u2060\u2066-\u2069]/gu, ''));
}

function readGlyphColors(operations: PDFOperatorList) {
  let paint: TextPaint = { fill: '000000', alpha: 1, mode: 0, mask: false, blend: false };
  const stack: TextPaint[] = [];
  const glyphs: ColoredText[] = [];
  for (const [index, operation] of operations.fnArray.entries()) {
    const args = operations.argsArray[index] ?? [];
    switch (operation) {
      case OPS.save:
      case OPS.paintFormXObjectBegin:
      case OPS.beginGroup:
        stack.push({ ...paint });
        break;
      case OPS.restore:
      case OPS.paintFormXObjectEnd:
      case OPS.endGroup:
        paint = stack.pop() ?? paint;
        break;
      case OPS.setFillRGBColor: {
        const rgb = args[0];
        paint.fill = typeof rgb === 'string' && /^#[\da-f]{6}$/i.test(rgb) ? rgb.slice(1).toUpperCase() : undefined;
        break;
      }
      case OPS.setFillColorN:
      case OPS.setFillTransparent:
        paint.fill = undefined;
        break;
      case OPS.setTextRenderingMode:
        paint.mode = args[0];
        break;
      case OPS.setGState:
        for (const [key, value] of args[0] ?? []) {
          if (key === 'ca') paint.alpha = value;
          if (key === 'SMask') paint.mask = Boolean(value);
          if (key === 'BM') paint.blend = value !== 'source-over' && value !== 'Normal';
        }
        break;
      default:
        if (!pdfTextPaintOperations.has(operation)) break;
        // Word runs can represent opaque solid fills. Keep other text paint in the PDF artwork.
        if (!paint.fill || paint.alpha !== 1 || paint.mode !== 0 || paint.mask || paint.blend) return;
        const run = args.at(-1);
        if (!Array.isArray(run)) return;
        for (const glyph of run) {
          if (typeof glyph?.unicode === 'string') {
            for (const char of normalizedCharacters(glyph.unicode)) glyphs.push({ text: char, color: paint.fill });
          }
        }
    }
  }
  return glyphs;
}

export function colorPdfText(operations: PDFOperatorList, items: TextItem[]): ColoredText[][] | undefined {
  const glyphs = readGlyphColors(operations);
  if (!glyphs?.length) return;
  const firstColor = glyphs[0].color;
  if (glyphs.every(({ color }) => color === firstColor)) {
    return items.map(({ str }) => [{ text: str, color: firstColor }]);
  }

  let offset = 0;
  const coloredItems: ColoredText[][] = [];
  for (const { str } of items) {
    const runs: ColoredText[] = [];
    // Segment composed characters together so the Word color applies to the whole grapheme.
    const characters = str.match(/\P{M}\p{M}*|\p{M}+/gu) ?? [];
    for (const character of characters) {
      const canonical = normalizedCharacters(character);
      const color = canonical.length ? glyphs[offset]?.color : (runs.at(-1)?.color ?? glyphs[offset]?.color);
      if (!color || !canonical.every((char, index) => glyphs[offset + index]?.text === char && glyphs[offset + index]?.color === color)) return;
      offset += canonical.length;
      const previous = runs.at(-1);
      if (previous?.color === color) previous.text += character;
      else runs.push({ text: character, color });
    }
    coloredItems.push(runs);
  }
  // If visual glyphs and selectable text cannot be aligned, preserve the page's appearance.
  return offset === glyphs.length ? coloredItems : undefined;
}
