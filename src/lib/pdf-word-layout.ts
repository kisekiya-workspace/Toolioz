import type { TextItem } from 'pdfjs-dist/types/src/display/api';

export interface WordParagraph {
  text: string;
  y: number;
  size: number;
  heading: boolean;
  rtl: boolean;
}

interface Fragment {
  text: string;
  x: number;
  end: number;
  y: number;
  size: number;
  rtl: boolean;
}

type Line = Fragment;

function linesFor(items: TextItem[]) {
  const fragments: Fragment[] = items.filter((item) => item.str.trim()).map((item) => {
    const [a, b, , , x, y] = item.transform;
    return { text: item.str, x, end: x + Math.abs(item.width), y, size: Math.max(1, item.height || Math.hypot(a, b)), rtl: item.dir === 'rtl' };
  }).filter(({ x, end, y, size }) => [x, end, y, size].every(Number.isFinite));
  fragments.sort((first, second) => second.y - first.y || first.x - second.x);
  const rows: Fragment[][] = [];
  for (const fragment of fragments) {
    const row = rows.at(-1);
    if (row && Math.abs(row[0].y - fragment.y) <= Math.max(2, Math.min(row[0].size, fragment.size) * 0.32)) row.push(fragment);
    else rows.push([fragment]);
  }
  return rows.map((row) => {
    const segments: Fragment[][] = [];
    for (const fragment of row.sort((a, b) => a.x - b.x)) {
      const segment = segments.at(-1);
      const previous = segment?.at(-1);
      if (segment && previous && fragment.x - previous.end <= Math.max(24, previous.size * 2.6)) segment.push(fragment);
      else segments.push([fragment]);
    }
    return segments.map((segment): Line => {
      const rtl = segment.filter((fragment) => fragment.rtl).length > segment.length / 2;
      const text = (rtl ? [...segment].reverse() : segment).map((fragment, index, ordered) => {
        if (!index) return fragment.text;
        const previous = ordered[index - 1];
        const gap = rtl ? previous.x - fragment.end : fragment.x - previous.end;
        const space = gap > Math.min(previous.size, fragment.size) * 0.15 && !/\s$/.test(previous.text) && !/^\s/.test(fragment.text);
        return (space ? ' ' : '') + fragment.text;
      }).join('').trim();
      // Widely spaced pieces on the same baseline remain separate until reading order is known.
      return { ...segment[0], text, end: Math.max(...segment.map(({ end }) => end)), rtl };
    });
  });
}

function readingOrder(rows: Line[][], center: number): Line[][] {
  const spansGutter = (line: Line) => line.x < center && line.end > center;
  const blocks: Line[][] = [];
  let band: Line[][] = [];
  function flushBand() {
    if (!band.length) return;
    const left = band.flatMap((row) => row.filter((line) => line.x < center));
    const right = band.flatMap((row) => row.filter((line) => line.x >= center));
    const parallelRows = band.filter((row) => row.some((line) => line.x < center) && row.some((line) => line.x >= center)).length;
    const gutter = right.length > 0 && left.length > 0
      ? Math.min(...right.map(({ x }) => x)) - Math.max(...left.map(({ end }) => end))
      : 0;
    if (parallelRows >= 3 && gutter >= 18) blocks.push(left, right);
    else blocks.push(band.map((row) => mergeRow(row)));
    band = [];
  }
  for (const row of rows) {
    if (row.some(spansGutter)) {
      flushBand();
      blocks.push([mergeRow(row)]);
    } else band.push(row);
  }
  flushBand();
  // Adjacent full-width lines still belong to the same paragraph stream.
  const streams: Line[][] = [];
  for (const block of blocks) {
    const previous = streams.at(-1);
    if (previous && previous.at(-1)!.y > block[0].y) previous.push(...block);
    else streams.push(block);
  }
  return streams;
}

function mergeRow(lines: Line[]): Line {
  const first = lines[0];
  if (lines.length === 1) return first;
  return { ...first, text: lines.map(({ text }) => text).join('   '), end: lines.at(-1)!.end };
}

export function rebuildPdfParagraphs(items: TextItem[], pageWidth: number, pageLeft = 0): WordParagraph[] {
  const rows = linesFor(items);
  const sizes = rows.flat().map(({ size }) => size).sort((a, b) => a - b);
  const bodySize = sizes[Math.floor(sizes.length / 2)] ?? 11;
  const output: WordParagraph[] = [];
  for (const stream of readingOrder(rows, pageLeft + pageWidth / 2)) {
    const right = stream.reduce((edge, line) => Math.max(edge, line.end), 0);
    let previous: Line | undefined;
    for (const line of stream) {
      const heading = line.size > bodySize * 1.28 && line.text.length < 120;
      const priorParagraph = output.at(-1);
      const listItem = /^(?:[•●▪◦–-]|\d+[.)])\s/.test(line.text);
      const wraps = previous && priorParagraph && !heading && !priorParagraph.heading && !listItem
        && previous.rtl === line.rtl && Math.abs(previous.x - line.x) < Math.max(6, line.size * 0.6)
        && previous.y - line.y <= Math.max(previous.size, line.size) * 1.6
        && right - previous.end < Math.max(18, line.size * 2);
      if (wraps) priorParagraph.text += ' ' + line.text;
      else output.push({ text: line.text, y: line.y, size: line.size, heading, rtl: line.rtl });
      previous = line;
    }
  }
  return output;
}
