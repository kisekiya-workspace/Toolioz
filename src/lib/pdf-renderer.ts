import type { DocumentInitParameters, PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';

export async function openPdfRenderTask(data: ArrayBuffer, options: Omit<DocumentInitParameters, 'data' | 'url'> = {}) {
  const pdfjs = await import('pdfjs-dist');
  // Use an asset URL so the worker ships with the installed renderer in the static export.
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('../../node_modules/pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).href;
  const root = new URL(`/pdfjs/${pdfjs.version}/`, window.location.origin);
  return pdfjs.getDocument({
    data,
    cMapUrl: new URL('cmaps/', root).href,
    iccUrl: new URL('iccs/', root).href,
    standardFontDataUrl: new URL('standard_fonts/', root).href,
    wasmUrl: new URL('wasm/', root).href,
    ...options,
  });
}

export async function withRenderedPdf<T>(data: ArrayBuffer, readDocument: (pdf: PDFDocumentProxy) => Promise<T>) {
  const task = await openPdfRenderTask(data);
  try {
    return await readDocument(await task.promise);
  } finally {
    await task.destroy();
  }
}
