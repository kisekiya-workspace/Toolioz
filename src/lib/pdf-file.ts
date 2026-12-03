import { EncryptedPDFError, PDFArray, PDFDict, PDFDocument, PDFName } from 'pdf-lib';

export const PDF_FILE_LIMIT = 80 * 1024 * 1024;

export async function openPdfForEditing(file: Blob) {
  if (!file.size || file.size > PDF_FILE_LIMIT) {
    throw new Error('Choose a non-empty PDF up to 80 MiB.');
  }
  const bytes = await file.arrayBuffer();
  if (!new TextDecoder().decode(bytes.slice(0, 1024)).includes('%PDF-')) {
    throw new Error('This file does not have a PDF header.');
  }

  let pdf: PDFDocument;
  try {
    pdf = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true });
  } catch (cause) {
    // pdf-lib's transpiled Error subclass can lose its prototype.
    if (cause instanceof EncryptedPDFError || (cause instanceof Error && /document.*encrypted/i.test(cause.message))) {
      throw new Error('Open an unlocked copy of this password-protected PDF.');
    }
    throw new Error('This PDF could not be read. Try a fresh export.');
  }

  // Rewriting a file changes the bytes covered by its digital signatures.
  const objects = pdf.context.enumerateIndirectObjects().map(([, object]) => object);
  const signatureRange = PDFName.of('ByteRange');
  if (pdf.catalog.has(PDFName.of('Perms'))) {
    throw new Error('This PDF is signed or certified. Use an unsigned copy to edit it.');
  }
  while (objects.length) {
    const object = objects.pop();
    if (object instanceof PDFDict) {
      if (object.has(signatureRange)) {
        throw new Error('This PDF is signed or certified. Use an unsigned copy to edit it.');
      }
      for (const value of object.values()) objects.push(value);
    } else if (object instanceof PDFArray) {
      for (let index = 0; index < object.size(); index++) objects.push(object.get(index));
    }
  }

  if (!pdf.getPageCount()) throw new Error('This PDF has no pages.');
  return pdf;
}

export function saveEditedPdf(pdf: PDFDocument) {
  // pdf-lib writes a 1.7 header. Keep a PDF 2.0 source's effective version.
  if (pdf.context.header.toString().startsWith('%PDF-2.0')) {
    pdf.catalog.set(PDFName.of('Version'), PDFName.of('2.0'));
  }
  return pdf.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });
}
