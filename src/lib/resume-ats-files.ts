import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import { withRenderedPdf } from './pdf-renderer';
import type { ResumeSource } from './resume-ats';

const FILE_LIMIT = 20 * 1024 * 1024;
const TEXT_LIMIT = 150_000;
const PAGE_LIMIT = 25;

function readPage(items: TextItem[], width: number) {
  const lines: string[] = [];
  const rows = new Map<number, { x: number; end: number }[]>();
  let line = '';
  let previous: TextItem | undefined;
  for (const item of items) {
    const changedLine = previous && Math.abs(item.transform[5] - previous.transform[5]) > Math.max(2, item.height * 0.45);
    if (changedLine && line) {
      lines.push(line.trim());
      line = '';
    }
    if (item.str.trim()) {
      const x = item.transform[4];
      const row = Math.round(item.transform[5] / 4);
      const runs = rows.get(row) ?? [];
      runs.push({ x, end: x + item.width });
      rows.set(row, runs);
    }
    if (line && item.str && previous && !/\s$/u.test(line) && !/^\s/u.test(item.str)) {
      const gap = item.transform[4] - (previous.transform[4] + previous.width);
      if (gap > Math.max(1, item.height * 0.18) || gap < -item.height) line += ' ';
    }
    line += item.str;
    if (item.hasEOL) {
      if (line.trim()) lines.push(line.trim());
      line = '';
    }
    previous = item;
  }
  if (line.trim()) lines.push(line.trim());

  let splitRows = 0;
  for (const runs of rows.values()) {
    const sorted = runs.sort((first, second) => first.x - second.x);
    for (let index = 1; index < sorted.length; index++) {
      const gap = sorted[index].x - sorted[index - 1].end;
      if (gap > width * 0.09 && sorted[index - 1].end - sorted[0].x > width * 0.11
        && sorted[sorted.length - 1].end - sorted[index].x > width * 0.11) {
        splitRows++;
        break;
      }
    }
  }
  return { text: lines.join('\n'), layoutRisk: splitRows >= 3 };
}

function checkTextSize(text: string) {
  if (text.length > TEXT_LIMIT) throw new Error('This document has too much text for the resume checker. Try a shorter copy.');
  return text;
}

export async function readResumePdf(bytes: ArrayBuffer, label: string): Promise<ResumeSource> {
  if (!bytes.byteLength || bytes.byteLength > FILE_LIMIT) throw new Error('Choose a non-empty resume PDF up to 20 MiB.');
  try {
    return await withRenderedPdf(bytes, async (pdf) => {
      if (pdf.numPages > PAGE_LIMIT) throw new Error('The checker supports up to 25 PDF pages.');
      const pages: string[] = [];
      const pagesWithoutText: number[] = [];
      let layoutRisk = false;
      for (let number = 1; number <= pdf.numPages; number++) {
        const page = await pdf.getPage(number);
        const content = await page.getTextContent();
        const result = readPage(content.items.filter((item): item is TextItem => 'str' in item), page.view[2] - page.view[0]);
        pages.push(checkTextSize(result.text));
        if (!result.text.trim()) pagesWithoutText.push(number);
        layoutRisk ||= result.layoutRisk;
        page.cleanup();
      }
      return { text: checkTextSize(pages.join('\n\n')), format: 'PDF', label, pages: pdf.numPages, pagesWithoutText, layoutRisk };
    });
  } catch (cause) {
    if (cause instanceof Error && cause.name === 'PasswordException') {
      throw new Error('Choose an unlocked copy of the password-protected PDF.');
    }
    throw cause;
  }
}

export async function readResumeFile(file: File): Promise<ResumeSource> {
  if (!file.size || file.size > FILE_LIMIT) throw new Error('Choose a non-empty PDF, DOCX, or TXT file up to 20 MiB.');
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (extension === 'pdf') return readResumePdf(await file.arrayBuffer(), file.name);
  if (extension === 'docx') {
    const mammoth = await import('mammoth');
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return { text: checkTextSize(value), format: 'DOCX', label: file.name };
  }
  if (extension === 'txt') return { text: checkTextSize(await file.text()), format: 'Text', label: file.name };
  throw new Error('Choose a PDF, DOCX, or TXT file.');
}
