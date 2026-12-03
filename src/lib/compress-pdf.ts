import { PDFArray, PDFBool, PDFDict, PDFName, PDFNumber, PDFRawStream } from 'pdf-lib';
import { compactPdfObjects } from './pdf-compression-objects';
import { openPdfForEditing, saveEditedPdf } from './pdf-file';

export type PdfCompressionProfile = 'lossless' | 'balanced' | 'small';

export type PdfCompressionResult = {
  blob: Blob;
  pages: number;
  images: number;
  duplicates: number;
};

const MAX_JPEG_PIXELS = 40_000_000;
const MAX_RAW_PIXELS = 16_000_000;
const name = PDFName.of;
const FLATE = name('FlateDecode');
const JPEG = name('DCTDecode');
const PROFILES = {
  balanced: { edge: 2300, quality: 0.84 },
  small: { edge: 1500, quality: 0.73 },
};

function numberValue(dict: PDFDict, key: string, fallback = 0) {
  const value = dict.lookup(name(key));
  return value instanceof PDFNumber ? value.asNumber() : fallback;
}

// Accept ordinary gray/RGB JPEGs. Embedded profiles and unusual Adobe color
// transforms can be interpreted differently by the PDF and browser decoders.
function jpegForDecode(bytes: Uint8Array<ArrayBuffer>, width: number, height: number, channels: number) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return;
  let jfif = false;
  let frame = false;
  let standardComponents = false;
  let adobeTransform: number | undefined;
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let start = 0;
  for (let i = 2; i + 3 < bytes.length;) {
    const markerStart = i;
    if (bytes[i++] !== 0xff) return;
    while (i < bytes.length && bytes[i] === 0xff) i++;
    const marker = bytes[i++];
    if (marker === 0xda) {
      if (!frame || (channels !== 1 && adobeTransform !== 1 && (adobeTransform !== undefined || (!jfif && !standardComponents)))) return;
      return new Blob([...parts, bytes.subarray(start)], { type: 'image/jpeg' });
    }
    const length = bytes[i] * 256 + bytes[i + 1];
    const end = i + length;
    if (!Number.isInteger(length) || length < 2 || end > bytes.length) return;
    if (marker === 0xe0 && length >= 16) {
      jfif ||= bytes[i + 2] === 74 && bytes[i + 3] === 70 && bytes[i + 4] === 73
        && bytes[i + 5] === 70 && bytes[i + 6] === 0;
    }
    if (marker === 0xe1) {
      // The PDF positions its raw JPEG samples. Drop EXIF/XMP before the browser
      // decoder can apply photo orientation metadata to the embedded picture.
      parts.push(bytes.subarray(start, markerStart));
      start = end;
    }
    if (marker === 0xe2) return;
    if (marker === 0xee && length >= 14 && String.fromCharCode(...bytes.subarray(i + 2, i + 7)) === 'Adobe') {
      adobeTransform = bytes[i + 13];
    }
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      frame = length >= 8 + channels * 3 && bytes[i + 2] === 8 && bytes[i + 7] === channels
        && bytes[i + 3] * 256 + bytes[i + 4] === height
        && bytes[i + 5] * 256 + bytes[i + 6] === width;
      standardComponents = frame && channels === 3 && bytes[i + 8] === 1 && bytes[i + 11] === 2 && bytes[i + 14] === 3;
    }
    i = end;
  }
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

function undoPngPrediction(rows: Uint8Array, stride: number, channels: number) {
  // Undo the filter in place. Each row starts with its PNG filter byte.
  for (let row = 0; row < rows.length; row += stride + 1) {
    const filter = rows[row];
    if (filter > 4) return false;
    if (!filter) continue;
    for (let x = 0; x < stride; x++) {
      const index = row + 1 + x;
      const left = x >= channels ? rows[index - channels] : 0;
      const above = row ? rows[index - stride - 1] : 0;
      const corner = row && x >= channels ? rows[index - stride - 1 - channels] : 0;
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

function singleValue(dict: PDFDict, key: string) {
  const value = dict.lookup(name(key));
  return value instanceof PDFArray && value.size() === 1 ? value.lookup(0) : value;
}

function usesDefaultDecode(dict: PDFDict, channels: number) {
  const decode = dict.lookup(name('Decode'));
  if (!decode) return true;
  if (!(decode instanceof PDFArray) || decode.size() !== channels * 2) return false;
  for (let index = 0; index < decode.size(); index++) {
    const component = decode.lookup(index);
    if (!(component instanceof PDFNumber) || component.asNumber() !== index % 2) return false;
  }
  return true;
}

async function decodeSamples(stream: PDFRawStream, bytes: Uint8Array<ArrayBuffer>, width: number, height: number, channels: number) {
  const filter = singleValue(stream.dict, 'Filter');
  const params = singleValue(stream.dict, 'DecodeParms');
  if (params && !(params instanceof PDFDict)) return;
  const predictor = params ? numberValue(params, 'Predictor', 1) : 1;
  const predicted = predictor >= 10 && predictor <= 15;
  if (predictor !== 1 && !predicted) return;
  if (predicted && (!params || numberValue(params, 'Columns', 1) !== width
    || numberValue(params, 'Colors', 1) !== channels || numberValue(params, 'BitsPerComponent', 8) !== 8)) return;
  const stride = width * channels + Number(predicted);
  const size = stride * height;
  const samples = filter === FLATE ? await inflateImage(bytes, size) : bytes;
  if (!samples || samples.length !== size || (predicted && !undoPngPrediction(samples, width * channels, channels))) return;

  const pixels = new ImageData(width, height);
  for (let y = 0; y < height; y++) {
    let sample = y * stride + Number(predicted);
    for (let pixel = y * width * 4; pixel < (y + 1) * width * 4; pixel += 4) {
      const first = samples[sample++];
      pixels.data[pixel] = first;
      pixels.data[pixel + 1] = channels === 1 ? first : samples[sample++];
      pixels.data[pixel + 2] = channels === 1 ? first : samples[sample++];
      pixels.data[pixel + 3] = 255;
    }
  }
  return createImageBitmap(pixels);
}

async function optimizeImage(stream: PDFRawStream, settings: (typeof PROFILES)[keyof typeof PROFILES]) {
  const { dict } = stream;
  const width = numberValue(dict, 'Width');
  const height = numberValue(dict, 'Height');
  const filter = singleValue(dict, 'Filter');
  const colorSpace = dict.lookup(name('ColorSpace'));
  const channels = colorSpace === name('DeviceGray') ? 1 : colorSpace === name('DeviceRGB') ? 3 : 0;
  if (dict.lookup(name('Subtype')) !== name('Image') || stream.contents.length < 4096
    || !channels || numberValue(dict, 'BitsPerComponent') !== 8 || !usesDefaultDecode(dict, channels)
    || ['Mask', 'SMask', 'Alternates'].some((key) => dict.has(name(key)) && dict.lookup(name(key)) !== name('None'))
    || numberValue(dict, 'SMaskInData') !== 0
    || (dict.has(name('ImageMask')) && dict.lookup(name('ImageMask')) !== PDFBool.False)
    || dict.has(name('Matte'))
    || !Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1
    || Math.max(width, height) > 10000 || width * height > (filter === JPEG ? MAX_JPEG_PIXELS : MAX_RAW_PIXELS)
    || (filter && filter !== FLATE && filter !== JPEG)) return;

  const bytes = new Uint8Array(stream.contents);
  let bitmap: ImageBitmap | undefined;
  try {
    if (filter === JPEG) {
      if (singleValue(dict, 'DecodeParms')) return;
      const jpeg = jpegForDecode(bytes, width, height, channels);
      if (!jpeg) return;
      bitmap = await createImageBitmap(jpeg, {
        imageOrientation: 'none', colorSpaceConversion: 'none',
      });
    } else {
      bitmap = await decodeSamples(stream, bytes, width, height, channels);
    }
    if (!bitmap || bitmap.width !== width || bitmap.height !== height) return;

    const scale = Math.min(1, settings.edge / Math.max(width, height));
    const canvas = new OffscreenCanvas(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const jpeg = await canvas.convertToBlob({ type: 'image/jpeg', quality: settings.quality });
    if (jpeg.type !== 'image/jpeg' || jpeg.size + 128 > bytes.length * 0.9) return;

    const replacement = dict.clone();
    replacement.set(name('Filter'), JPEG);
    replacement.set(name('Width'), PDFNumber.of(canvas.width));
    replacement.set(name('Height'), PDFNumber.of(canvas.height));
    // Canvas JPEG encoders use three components even when the input was grayscale.
    replacement.set(name('ColorSpace'), name('DeviceRGB'));
    replacement.delete(name('Decode'));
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
  const duplicates = await compactPdfObjects(pdf.context);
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
  if (bytes.length >= file.size) return { blob: file, pages, images: 0, duplicates: 0 };
  return { blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), pages, images, duplicates };
}
