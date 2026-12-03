import { Util } from 'pdfjs-dist';
import type { PDFOperatorList, PDFPageProxy, TextContent, TextItem } from 'pdfjs-dist/types/src/display/api';
import { colorPdfText, type ColoredText } from './pdf-word-text-color';

const DRAW = 'http://schemas.openxmlformats.org/drawingml/2006';
const WPS = 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape';
export const FIXED_DOCX_NAMESPACES = `xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:wps="${WPS}" mc:Ignorable="wps"`;

export function xmlText(value: string) {
  return value.replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export interface PageBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TextBox extends PageBox {
  runs: ColoredText[];
  font: string;
  size: number;
  rtl: boolean;
  stretch: number;
}

const emu = (points: number) => Math.round(points * 12700);
const twips = (points: number) => Math.round(points * 20);
const drawingSize = ({ width, height }: PageBox) => `cx="${emu(width)}" cy="${emu(height)}"`;

export function anchor(id: number, name: string, box: PageBox, graphic: string, behind = false) {
  return `<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="${id}" behindDoc="${behind ? 1 : 0}" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>${emu(box.x)}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>${emu(box.y)}</wp:posOffset></wp:positionV><wp:extent ${drawingSize(box)}/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${id}" name="${name}"/>${graphic}</wp:anchor></w:drawing></w:r>`;
}

export function textAnchor(id: number, box: TextBox) {
  const halfPoints = Math.round(box.size * 2);
  const runs = box.runs.map(({ text, color }) =>
    `<w:r><w:rPr><w:rFonts w:ascii="${box.font}" w:hAnsi="${box.font}" w:cs="${box.font}"/><w:color w:val="${color}"/><w:w w:val="${box.stretch}"/><w:sz w:val="${halfPoints}"/><w:szCs w:val="${halfPoints}"/>${box.rtl ? '<w:rtl/>' : ''}</w:rPr><w:t xml:space="preserve">${xmlText(text)}</w:t></w:r>`,
  ).join('');
  const text = `<w:p><w:pPr>${box.rtl ? '<w:bidi/>' : ''}<w:spacing w:before="0" w:after="0" w:line="${twips(box.size * 1.09)}" w:lineRule="exact"/><w:jc w:val="${box.rtl ? 'right' : 'left'}"/></w:pPr>${runs}</w:p>`;
  const graphic = `<a:graphic><a:graphicData uri="${WPS}"><wps:wsp><wps:cNvSpPr txBox="1"/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${drawingSize(box)}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln></wps:spPr><wps:txbx><w:txbxContent>${text}</w:txbxContent></wps:txbx><wps:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0" anchor="t"><a:noAutofit/></wps:bodyPr></wps:wsp></a:graphicData></a:graphic>`;
  return anchor(id, `PDF text ${id}`, box, graphic);
}

export function pageSection(width: number, height: number, last: boolean) {
  const section = `<w:sectPr>${last ? '' : '<w:type w:val="nextPage"/>'}<w:pgSz w:w="${twips(width)}" w:h="${twips(height)}"${width > height ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>`;
  return last ? { properties: '', after: section } : { properties: section, after: '' };
}

export function fixedTextBoxes(content: TextContent, viewport: ReturnType<PDFPageProxy['getViewport']>, scale: number, operations: PDFOperatorList) {
  const items = content.items.filter((item): item is TextItem => 'str' in item && Boolean(item.str.trim()));
  const colors = colorPdfText(operations, items);
  if (!colors) return [];
  const measure = document.createElement('canvas').getContext('2d');
  const boxes: TextBox[] = [];
  for (const [index, item] of items.entries()) {
    const [a, b, c, d, x, baseline] = Util.transform(viewport.transform, item.transform);
    const size = Math.hypot(c, d);
    if (![a, b, c, d, size, x, baseline, item.width].every(Number.isFinite) || size <= 0) return [];
    // Keep rotated, skewed, or vertical text with its original graphics layer.
    if (a <= 0 || d >= 0 || Math.abs(b) > size * 0.02 || Math.abs(c) > size * 0.02 || item.dir === 'ttb') return [];
    const scaledSize = Math.max(1, Math.min(1638, Math.round(size * scale * 2) / 2));
    const family = content.styles[item.fontName]?.fontFamily ?? '';
    const font = family.includes('monospace') ? 'Courier New' : /(^|,\s*)serif\s*$/i.test(family) ? 'Times New Roman' : 'Arial';
    const width = Math.abs(item.width) * viewport.scale * viewport.userUnit * scale;
    if (measure) measure.font = `${scaledSize}px "${font}"`;
    const measuredWidth = measure?.measureText(item.str).width ?? width;
    const stretch = measuredWidth > 0 && width > 0 ? Math.round(Math.min(200, Math.max(35, width / measuredWidth * 100))) : 100;
    const boxWidth = Math.max(2, width, measuredWidth * stretch / 100) + scaledSize * 0.35;
    boxes.push({
      runs: colors[index], x: x * scale, y: baseline * scale - scaledSize * 0.87,
      width: boxWidth, height: scaledSize * 1.3, font, size: scaledSize, rtl: item.dir === 'rtl', stretch,
    });
  }
  return boxes;
}

export function anchoredPicture(id: number, name: string, relationship: number, box: PageBox) {
  const graphic = `<a:graphic><a:graphicData uri="${DRAW}/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="${name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${relationship}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${drawingSize(box)}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>`;
  return anchor(id, name, box, graphic, true);
}
