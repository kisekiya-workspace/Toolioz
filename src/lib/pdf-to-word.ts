import JSZip from 'jszip';
import { AnnotationMode, OPS } from 'pdfjs-dist';
import type { PDFPageProxy, TextItem } from 'pdfjs-dist/types/src/display/api';
import { openPdfRenderTask } from './pdf-renderer';
import { rebuildPdfParagraphs, type WordParagraph } from './pdf-word-layout';
import { anchoredPicture, FIXED_DOCX_NAMESPACES, fixedTextBoxes, pageSection, textAnchor, xmlText } from './pdf-word-fixed-layout';
import { pdfTextPaintOperations } from './pdf-word-text-color';

export const WORD_FILE_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const P = 'http://schemas.openxmlformats.org/package/2006/relationships';
const DRAW = 'http://schemas.openxmlformats.org/drawingml/2006';
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

function paragraph({ text, size, heading, rtl }: WordParagraph) {
  const halfPoints = Math.round(Math.max(8, Math.min(36, size)) * 2);
  return `<w:p><w:pPr>${heading ? '<w:keepNext/>' : ''}${rtl ? '<w:bidi/>' : ''}<w:spacing w:after="110"/>${heading ? '<w:outlineLvl w:val="0"/>' : ''}</w:pPr><w:r><w:rPr>${heading ? '<w:b/><w:bCs/>' : ''}<w:sz w:val="${halfPoints}"/><w:szCs w:val="${halfPoints}"/>${rtl ? '<w:rtl/>' : ''}</w:rPr><w:t xml:space="preserve">${xmlText(text)}</w:t></w:r></w:p>`;
}

async function withPageCanvas<T>(
  page: PDFPageProxy,
  signal: AbortSignal,
  recordImages: boolean,
  read: (canvas: HTMLCanvasElement, viewport: ReturnType<PDFPageProxy['getViewport']>, coordinates: ArrayLike<number>) => Promise<T>,
  operationsFilter?: (index: number) => boolean,
) {
  const original = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.min(3, 1800 / Math.max(original.width, original.height)) });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(viewport.width));
  canvas.height = Math.max(1, Math.ceil(viewport.height));
  try {
    const render = page.render({
      canvas, viewport, background: 'white', recordImages, operationsFilter,
      annotationMode: operationsFilter ? AnnotationMode.DISABLE : AnnotationMode.ENABLE,
    });
    const cancel = () => render.cancel();
    signal.addEventListener('abort', cancel, { once: true });
    try {
      await render.promise;
      signal.throwIfAborted();
    } finally {
      signal.removeEventListener('abort', cancel);
    }
    return await read(canvas, viewport, page.imageCoordinates ?? []);
  } finally {
    canvas.width = canvas.height = 0;
  }
}

async function encodeImage(canvas: HTMLCanvasElement, pointsPerPixel: number) {
  const image = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('A PDF image could not be saved.')), 'image/jpeg', 0.94),
  );
  // Office uses 12,700 EMU per point. Fit the image within the Word page margins.
  const scale = Math.min(pointsPerPixel * 12700, 6.5 * 914400 / canvas.width, 8.98 * 914400 / canvas.height);
  return { bytes: await image.arrayBuffer(), width: Math.round(canvas.width * scale), height: Math.round(canvas.height * scale) };
}

const trackedImages = new Set<number>([OPS.paintImageXObject, OPS.paintInlineImageXObject]);
const complexImages = new Set<number>([
  OPS.paintImageXObjectRepeat, OPS.paintInlineImageXObjectGroup, OPS.paintImageMaskXObject,
  OPS.paintImageMaskXObjectGroup, OPS.paintImageMaskXObjectRepeat, OPS.paintSolidColorImageMask,
]);

type WordImage = Awaited<ReturnType<typeof encodeImage>>;

type PositionedImage = { image: WordImage; y: number; x: number };

async function readPageImages(page: PDFPageProxy, signal: AbortSignal): Promise<{ pageImage?: WordImage; inline: PositionedImage[] }> {
  const { fnArray } = await page.getOperatorList();
  signal.throwIfAborted();
  const complex = fnArray.some((operation) => complexImages.has(operation));
  if (!complex && !fnArray.some((operation) => trackedImages.has(operation))) return { inline: [] };

  return withPageCanvas(page, signal, !complex, async (canvas, viewport, coordinates) => {
    const inline: PositionedImage[] = [];
    const fullPage = async () => ({ pageImage: await encodeImage(canvas, Infinity), inline: [] });
    if (complex || !coordinates.length || coordinates.length > 80 * 6) return fullPage();
    const seen = new Set<string>();
    for (let i = 0; i + 5 < coordinates.length; i += 6) {
      signal.throwIfAborted();
      const x1 = coordinates[i], y1 = coordinates[i + 1];
      const x2 = coordinates[i + 2], y2 = coordinates[i + 3];
      const x3 = coordinates[i + 4], y3 = coordinates[i + 5];
      // PDF.js gives three normalized corners. The fourth completes the parallelogram.
      const xs = [x1, x2, x3, x2 + x3 - x1];
      const ys = [y1, y2, y3, y2 + y3 - y1];
      if (![...xs, ...ys].every(Number.isFinite)) return fullPage();
      const left = Math.max(0, Math.floor(Math.min(...xs) * canvas.width));
      const top = Math.max(0, Math.floor(Math.min(...ys) * canvas.height));
      const width = Math.min(canvas.width, Math.ceil(Math.max(...xs) * canvas.width)) - left;
      const height = Math.min(canvas.height, Math.ceil(Math.max(...ys) * canvas.height)) - top;
      if (width < 1 || height < 1) continue;
      // A nearly full-page image commonly has a selectable OCR layer over the scan.
      if (width * height >= 0.75 * canvas.width * canvas.height) return fullPage();
      const key = [left, top, width, height].join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      const crop = document.createElement('canvas');
      crop.width = width;
      crop.height = height;
      try {
        const context = crop.getContext('2d');
        if (!context) return fullPage();
        context.drawImage(canvas, left, top, width, height, 0, 0, width, height);
        const [x, y] = viewport.convertToPdfPoint(left + width / 2, top + height / 2);
        const pointsPerPixel = (viewport.width / canvas.width) / viewport.scale;
        const image = await encodeImage(crop, pointsPerPixel);
        if (!Number.isFinite(x) || !Number.isFinite(y)) return fullPage();
        inline.push({ x, y, image });
      } finally {
        crop.width = crop.height = 0;
      }
    }
    return { inline: inline.sort((a, b) => b.y - a.y || a.x - b.x) };
  });
}

function imageParagraph(id: number, name: string, width: number, height: number) {
  const size = `cx="${width}" cy="${height}"`;
  return `<w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent ${size}/><wp:docPr id="${id}" name="${name}"/><a:graphic><a:graphicData uri="${DRAW}/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="${name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${size}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

export async function convertPdfToWord(
  file: File,
  mode: 'layout' | 'editable' | 'images',
  signal: AbortSignal,
  progress: (done: number, total: number) => void,
) {
  const data = await file.arrayBuffer();
  signal.throwIfAborted();
  const task = await openPdfRenderTask(data, { isEvalSupported: false, enableXfa: false });
  let destruction: Promise<void> | undefined;
  const cancel = () => { destruction ??= task.destroy().catch(() => undefined); };
  signal.addEventListener('abort', cancel, { once: true });
  const zip = new JSZip();
  const pages: string[] = [];
  const relationships: string[] = [];
  let drawingId = 0;
  let imagePages = 0;
  let inlineImages = 0;
  function storeImage(name: string, bytes: ArrayBuffer) {
    const id = relationships.length + 1;
    zip.file(`word/media/${name}`, bytes, { compression: 'STORE' });
    relationships.push(`<Relationship Id="rId${id}" Type="${R}/image" Target="media/${name}"/>`);
    return id;
  }
  function addImage(name: string, { bytes, width, height }: WordImage) {
    const relationship = storeImage(name, bytes);
    return imageParagraph(relationship, name, width, height);
  }
  try {
    if (signal.aborted) cancel();
    const pdf = await task.promise;
    signal.throwIfAborted();
    if (pdf.numPages > 75) throw new Error('This converter supports up to 75 pages. Split the PDF into smaller files and try again.');
    progress(0, pdf.numPages);
    for (let number = 1; number <= pdf.numPages; number++) {
      signal.throwIfAborted();
      const page = await pdf.getPage(number);
      try {
        if (mode !== 'editable') {
          const viewport = page.getViewport({ scale: 1 });
          const scale = Math.min(1, 1584 / Math.max(viewport.width, viewport.height));
          const box = { x: 0, y: 0, width: viewport.width * scale, height: viewport.height * scale };
          const { properties, after } = pageSection(Math.max(36, box.width), Math.max(36, box.height), number === pdf.numPages);
          const ops = mode === 'layout'
            ? await page.getOperatorList({ intent: 'display', annotationMode: AnnotationMode.DISABLE })
            : undefined;
          // Invisible OCR text and text used for clipping need the original page artwork.
          const specialText = ops?.fnArray.some((operator, index) => operator === OPS.setTextRenderingMode && (ops.argsArray[index]?.[0] ?? 0) >= 3);
          const content = ops && !specialText ? await page.getTextContent() : undefined;
          const boxes = ops && content && content.items.length <= 1600 ? fixedTextBoxes(content, viewport, scale, ops) : [];
          const filter = boxes.length && ops ? (index: number) => !pdfTextPaintOperations.has(ops.fnArray[index]) : undefined;
          signal.throwIfAborted();
          const background = await withPageCanvas(page, signal, false, (canvas) => encodeImage(canvas, Infinity), filter);
          const name = `page-${number}.jpg`;
          const artwork = anchoredPicture(++drawingId, name, storeImage(name, background.bytes), box);
          const text = boxes.map((line) => textAnchor(++drawingId, line)).join('');
          pages.push(`<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>${properties}</w:pPr>${artwork}${text}</w:p>${after}`);
          if (!boxes.length) imagePages++;
          progress(number, pdf.numPages);
          continue;
        }
        const { items } = await page.getTextContent();
        if (items.length > 30_000) throw new Error(`Page ${number} has too many text segments. Try Page images mode.`);
        const [left, , right] = page.view;
        const text = items.filter((item): item is TextItem => 'str' in item);
        const paragraphs = rebuildPdfParagraphs(text, right - left, left);
        const images = paragraphs.length ? await readPageImages(page, signal) : { inline: [] };
        if (paragraphs.length && !images.pageImage) {
          const content: string[] = [];
          let nextImage = 0;
          function insertImage() {
            content.push(addImage(`page-${number}-image-${nextImage + 1}.jpg`, images.inline[nextImage].image));
            nextImage++;
          }
          for (const item of paragraphs) {
            while (nextImage < images.inline.length && images.inline[nextImage].y > item.y) insertImage();
            content.push(paragraph(item));
          }
          while (nextImage < images.inline.length) insertImage();
          inlineImages += images.inline.length;
          pages.push(content.join(''));
        }
        else {
          signal.throwIfAborted();
          const image = images.pageImage
            ?? await withPageCanvas(page, signal, false, (canvas) => encodeImage(canvas, Infinity));
          pages.push(addImage(`page-${number}.jpg`, image));
          imagePages++;
        }
      } finally {
        page.cleanup();
      }
      progress(number, pdf.numPages);
    }
  } catch (cause) {
    if (cause instanceof Error && cause.name === 'PasswordException') throw new Error('Unlock the password-protected PDF before converting it.');
    throw cause;
  } finally {
    signal.removeEventListener('abort', cancel);
    await (destruction ?? task.destroy());
  }
  signal.throwIfAborted();

  zip.file('[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="${WORD_FILE_TYPE}.main+xml"/></Types>`);
  zip.file('_rels/.rels', `${XML}<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`);
  if (relationships.length) zip.file('word/_rels/document.xml.rels', `${XML}<Relationships xmlns="${P}">${relationships.join('')}</Relationships>`);
  const pageBreak = '<w:p><w:pPr><w:spacing w:after="0" w:line="20" w:lineRule="exact"/></w:pPr><w:r><w:br w:type="page"/></w:r></w:p>';
  const section = '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="900" w:right="1440" w:bottom="900" w:left="1440" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>';
  const body = mode === 'editable' ? pages.join(pageBreak) + section : pages.join('');
  zip.file('word/document.xml', `${XML}<w:document xmlns:w="${W}" xmlns:r="${R}" xmlns:wp="${DRAW}/wordprocessingDrawing" xmlns:a="${DRAW}/main" xmlns:pic="${DRAW}/picture" ${FIXED_DOCX_NAMESPACES}><w:body>${body}</w:body></w:document>`);
  const output = await zip.generateAsync({ type: 'blob', mimeType: WORD_FILE_TYPE, compression: 'DEFLATE' });
  signal.throwIfAborted();
  return { output, totalPages: pages.length, imagePages, inlineImages };
}
