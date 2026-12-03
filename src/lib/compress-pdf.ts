import { PDFDict, PDFName, PDFNumber, PDFRawStream } from 'pdf-lib';
import { openPdfForEditing, saveEditedPdf } from './pdf-file';

export type PdfCompressionProfile = 'lossless' | 'balanced' | 'small';

export type PdfCompressionResult = {
  blob: Blob;
  pages: number;
  images: number;
};

const MAX_IMAGE_PIXELS = 12_000_000;
const name = PDFName.of;
const FLATE = name('FlateDecode');
const JPEG = name('DCTDecode');
const PROFILES = {
  balanced: { edge: 2600, quality: 0.88 },
  small: { edge: 1700, quality: 0.79 },
};

function numberValue(dict: PDFDict, key: string, fallback = 0) {
  const value = dict.lookup(name(key));
  return value instanceof PDFNumber ? value.asNumber() : fallback;
}

// Accept ordinary JFIF RGB images. Profiles, orientation, and nonstandard
// component transforms can differ between the PDF renderer and image decoder.
function isSimpleJpeg(bytes: Uint8Array, width: number, height: number) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return false;
  let jfif = false;
  let frame = false;
  for (let i = 2; i + 3 < bytes.length;) {
    if (bytes[i++] !== 0xff) return false;
    while (bytes[i] === 0xff) i++;
    const marker = bytes[i++];
    if (marker === 0xda) return jfif && frame;
    const length = bytes[i] * 256 + bytes[i + 1];
    const end = i + length;
    if (length < 2 || end > bytes.length) return false;
    if (marker >= 0xe0 && marker <= 0xef) {
      if (marker !== 0xe0 || length < 16) return false;
      jfif = bytes[i + 2] === 74 && bytes[i + 3] === 70 && bytes[i + 4] === 73
        && bytes[i + 5] === 70 && bytes[i + 6] === 0;
      if (!jfif) return false;
    }
    if (marker === 0xc0 || marker === 0xc2) {
      frame = length >= 17 && bytes[i + 2] === 8 && bytes[i + 7] === 3
        && bytes[i + 3] * 256 + bytes[i + 4] === height
        && bytes[i + 5] * 256 + bytes[i + 6] === width;
    }
    i = end;
  }
  return false;
}

async function inflateImage(bytes: Uint8Array<ArrayBuffer>, size: number) {
  const output = new Uint8Array(size);
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  let offset = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return offset === size ? output : undefined;
      if (offset + value.byteLength > size) {
        await reader.cancel();
        return undefined;
      }
      output.set(value, offset);
      offset += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
}

function paeth(left: number, above: number, corner: number) {
  const prediction = left + above - corner;
  const l = Math.abs(prediction - left);
  const a = Math.abs(prediction - above);
  const c = Math.abs(prediction - corner);
  if (l <= a && l <= c) return left;
  return a <= c ? above : corner;
}

function undoPngPrediction(rows: Uint8Array, stride: number) {
  // Undo the filter in place. Each row starts with its PNG filter byte.
  for (let row = 0; row < rows.length; row += stride + 1) {
    const filter = rows[row];
    if (filter > 4) return false;
    if (!filter) continue;
    for (let x = 0; x < stride; x++) {
      const index = row + 1 + x;
      const left = x >= 3 ? rows[index - 3] : 0;
      const above = row ? rows[index - stride - 1] : 0;
      const corner = row && x >= 3 ? rows[index - stride - 4] : 0;
      switch (filter) {
        case 1: rows[index] += left; break;
        case 2: rows[index] += above; break;
        case 3: rows[index] += (left + above) >> 1; break;
        case 4: rows[index] += paeth(left, above, corner); break;
      }
    }
  }
  return true;
}

async function decodeRgb(stream: PDFRawStream, bytes: Uint8Array<ArrayBuffer>, width: number, height: number) {
  const filter = stream.dict.lookup(name('Filter'));
  const params = stream.dict.lookup(name('DecodeParms'));
  if (params && !(params instanceof PDFDict)) return;
  const predictor = params ? numberValue(params, 'Predictor', 1) : 1;
  const predicted = predictor >= 10 && predictor <= 15;
  if (predictor !== 1 && !predicted) return;
  if (predicted && (!params || numberValue(params, 'Columns', 1) !== width
    || numberValue(params, 'Colors', 1) !== 3 || numberValue(params, 'BitsPerComponent', 8) !== 8)) return;
  const stride = width * 3 + Number(predicted);
  const size = stride * height;
  const samples = filter === FLATE ? await inflateImage(bytes, size) : bytes;
  if (!samples || samples.length !== size || (predicted && !undoPngPrediction(samples, width * 3))) return;

  const pixels = new ImageData(width, height);
  for (let y = 0; y < height; y++) {
    let sample = y * stride + Number(predicted);
    for (let pixel = y * width * 4; pixel < (y + 1) * width * 4; pixel += 4) {
      pixels.data[pixel] = samples[sample++];
      pixels.data[pixel + 1] = samples[sample++];
      pixels.data[pixel + 2] = samples[sample++];
      pixels.data[pixel + 3] = 255;
    }
  }
  return createImageBitmap(pixels);
}

async function optimizeImage(stream: PDFRawStream, settings: (typeof PROFILES)[keyof typeof PROFILES]) {
  const { dict } = stream;
  const width = numberValue(dict, 'Width');
  const height = numberValue(dict, 'Height');
  const filter = dict.lookup(name('Filter'));
  if (dict.lookup(name('Subtype')) !== name('Image') || stream.contents.length < 8192
    || dict.lookup(name('ColorSpace')) !== name('DeviceRGB') || numberValue(dict, 'BitsPerComponent') !== 8
    || ['Decode', 'Mask', 'SMask', 'SMaskInData', 'ImageMask', 'Alternates'].some((key) => dict.has(name(key)))
    || !Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1
    || Math.max(width, height) > 8192 || width * height > MAX_IMAGE_PIXELS
    || (filter && filter !== FLATE && filter !== JPEG)) return;

  const bytes = new Uint8Array(stream.contents);
  let bitmap: ImageBitmap | undefined;
  try {
    if (filter === JPEG) {
      if (dict.has(name('DecodeParms')) || !isSimpleJpeg(bytes, width, height)) return;
      bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }));
    } else {
      bitmap = await decodeRgb(stream, bytes, width, height);
    }
    if (!bitmap || bitmap.width !== width || bitmap.height !== height) return;

    const scale = Math.min(1, settings.edge / Math.max(width, height));
    const canvas = new OffscreenCanvas(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const jpeg = await canvas.convertToBlob({ type: 'image/jpeg', quality: settings.quality });
    if (jpeg.type !== 'image/jpeg' || jpeg.size >= bytes.length * 0.85) return;

    const replacement = dict.clone();
    replacement.set(name('Filter'), JPEG);
    replacement.set(name('Width'), PDFNumber.of(canvas.width));
    replacement.set(name('Height'), PDFNumber.of(canvas.height));
    replacement.delete(name('DecodeParms'));
    return PDFRawStream.of(replacement, new Uint8Array(await jpeg.arrayBuffer()));
  } catch {
    // A codec failure affects only this candidate, so retain its source stream.
    return;
  } finally {
    bitmap?.close();
  }
}

export async function compressPdf(file: File, profile: PdfCompressionProfile, report: (progress: number) => void): Promise<PdfCompressionResult> {
  const pdf = await openPdfForEditing(file);
  const pages = pdf.getPageCount();
  const settings = profile === 'lossless' ? undefined : PROFILES[profile];
  if (settings && (typeof OffscreenCanvas === 'undefined' || typeof OffscreenCanvas.prototype.convertToBlob !== 'function'
    || typeof createImageBitmap !== 'function')) {
    throw new Error('Image compression is unavailable in this browser. Try Lossless.');
  }

  let images = 0;
  const streams = pdf.context.enumerateIndirectObjects().filter((entry): entry is [typeof entry[0], PDFRawStream] =>
    entry[1] instanceof PDFRawStream);
  for (const [index, [ref, stream]] of streams.entries()) {
    const { dict } = stream;
    if (index % 8 === 0) report(Math.round(5 + 85 * index / streams.length));
    if (['F', 'FFilter', 'FDecodeParms'].some((key) => dict.has(name(key)))
      || dict.lookup(name('Type')) === name('Metadata')) continue;

    let best = stream;
    if (!dict.has(name('Filter')) && !dict.has(name('DecodeParms')) && stream.contents.length >= 256) {
      const contents = new Uint8Array(stream.contents);
      const compressed = new Blob([contents]).stream().pipeThrough(new CompressionStream('deflate'));
      const deflated = new Uint8Array(await new Response(compressed).arrayBuffer());
      if (deflated.length + 32 < contents.length) {
        const replacement = dict.clone();
        replacement.set(name('Filter'), FLATE);
        best = PDFRawStream.of(replacement, deflated);
      }
    }

    const image = settings && await optimizeImage(best, settings);
    if (image) {
      best = image;
      images++;
    }
    if (best !== stream) pdf.context.assign(ref, best);
  }

  report(95);
  const bytes = await saveEditedPdf(pdf);
  if (bytes.length >= file.size) return { blob: file, pages, images: 0 };
  return { blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), pages, images };
}
