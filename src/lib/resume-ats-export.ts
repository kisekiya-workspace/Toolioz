import { PDFDocument, rgb, type PDFFont } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import type { ResumeData } from '@/app/pdftools/resume-generator/resume-types';
import { resumeContent, type ResumeBlock } from './resume-content';

const WIDTH = 595.28;
const HEIGHT = 841.89;
const MARGIN = 47;
const styles = {
  name: { size: 24, height: 29, space: 1, bold: true },
  headline: { size: 11.5, height: 15, space: 2, bold: true },
  contact: { size: 10, height: 14, space: 0, bold: false },
  section: { size: 12, height: 17, space: 13, bold: true },
  entry: { size: 10.5, height: 15, space: 5, bold: true },
  detail: { size: 10, height: 14, space: 0, bold: false },
  body: { size: 10.5, height: 14.5, space: 1, bold: false },
  bullet: { size: 10.5, height: 14.5, space: 0, bold: false },
} satisfies Record<ResumeBlock['kind'], { size: number; height: number; space: number; bold: boolean }>;

let fonts: Promise<ArrayBuffer[]> | undefined;

function readFonts() {
  return fonts ??= Promise.all([
    new URL('../../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf', import.meta.url),
    new URL('../../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Bold.ttf', import.meta.url),
  ].map(async (url) => {
    const result = await fetch(url);
    if (!result.ok) throw new Error('The local PDF fonts could not be loaded. Reload and try again.');
    return result.arrayBuffer();
  })).catch((cause) => { fonts = undefined; throw cause; });
}

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const rows: string[] = [];
  const measure = (value: string) => font.widthOfTextAtSize(value, size);
  for (const paragraph of text.split(/\r?\n/u)) {
    let line = '';
    for (const word of paragraph.trim().split(/\s+/u).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate) <= width) {
        line = candidate;
        continue;
      }
      if (line) rows.push(line);
      line = '';
      for (const character of word) {
        if (line && measure(line + character) > width) {
          rows.push(line);
          line = '';
        }
        line += character;
      }
    }
    if (line) rows.push(line);
  }
  return rows;
}

export async function exportAtsResume(data: ResumeData): Promise<Uint8Array> {
  const blocks = resumeContent(data);
  if (!blocks.length) throw new Error('Add some resume content before exporting.');
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const [regularBytes, boldBytes] = await readFonts();
  const regular = await pdf.embedFont(regularBytes, { subset: true });
  const bold = await pdf.embedFont(boldBytes, { subset: true });
  if (data.contact.fullName.trim()) {
    pdf.setTitle(`${data.contact.fullName.trim()} - Resume`);
    pdf.setAuthor(data.contact.fullName.trim());
  }
  pdf.setSubject('Resume');
  pdf.setProducer('Toolioz Resume Builder');

  const supported = new Set(regular.getCharacterSet());
  const unsupported = new Set(blocks.flatMap(({ text }) => Array.from(text.normalize('NFC'))
    .filter((character) => !/\s/u.test(character) && !supported.has(character.codePointAt(0)!))));
  if (unsupported.size) {
    throw new Error(`The ATS PDF font cannot print these characters: ${Array.from(unsupported).slice(0, 8).join(' ')}. Replace them or export your resume as text.`);
  }

  let page = pdf.addPage([WIDTH, HEIGHT]);
  let y = HEIGHT - MARGIN;
  const nextPage = () => {
    page = pdf.addPage([WIDTH, HEIGHT]);
    y = HEIGHT - MARGIN;
  };

  for (const block of blocks) {
    const style = styles[block.kind];
    const font = style.bold ? bold : regular;
    const bullet = block.kind === 'bullet';
    const indent = bullet ? 12 : 0;
    const lines = wrap(block.text.normalize('NFC'), font, style.size, WIDTH - 2 * MARGIN - indent);
    const reserve = block.kind === 'section' || block.kind === 'entry' ? 20 : 0;
    const together = bullet ? Math.min(3, lines.length) : 1;
    if (y - style.space - style.size - (together - 1) * style.height - reserve < MARGIN) nextPage();
    if (y < HEIGHT - MARGIN) y -= style.space;
    for (const [index, line] of lines.entries()) {
      if (y < MARGIN + style.size) nextPage();
      if (bullet && index === 0) {
        page.drawText('•', { x: MARGIN, y, font, size: style.size, color: rgb(0.18, 0.20, 0.23) });
      }
      page.drawText(line, { x: MARGIN + indent, y, font, size: style.size, color: rgb(0.12, 0.15, 0.19) });
      y -= style.height;
    }
  }
  return pdf.save();
}
