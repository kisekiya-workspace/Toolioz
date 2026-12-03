import { PDFArray, PDFDict, PDFName, PDFRawStream, PDFRef, PDFStream, type PDFContext, type PDFObject } from 'pdf-lib';

const name = PDFName.of;

function walkObjects(context: PDFContext, replacements = new Map<PDFRef, PDFRef>()) {
  const reachable = new Set<PDFRef>();
  const seen = new Set<PDFObject>();
  const pending = Object.values(context.trailerInfo).filter((value): value is PDFObject => value !== undefined);
  while (pending.length) {
    const object = pending.pop()!;
    if (seen.has(object)) continue;
    seen.add(object);
    if (object instanceof PDFRef) {
      reachable.add(object);
      const target = context.lookup(object);
      if (target) pending.push(target);
      continue;
    }
    const container = object instanceof PDFStream ? object.dict : object;
    if (container instanceof PDFDict) {
      for (const [key, value] of container.entries()) {
        const replacement = value instanceof PDFRef ? replacements.get(value) : undefined;
        if (replacement) container.set(key, replacement);
        pending.push(replacement ?? value);
      }
    } else if (container instanceof PDFArray) {
      for (let index = 0; index < container.size(); index++) {
        const value = container.get(index);
        const replacement = value instanceof PDFRef ? replacements.get(value) : undefined;
        if (replacement) container.set(index, replacement);
        pending.push(replacement ?? value);
      }
    }
  }
  return reachable;
}

function sameBytes(first: Uint8Array, second: Uint8Array) {
  return first.length === second.length && first.every((byte, index) => byte === second[index]);
}

export async function compactPdfObjects(context: PDFContext) {
  const referenced = walkObjects(context);
  const replacements = new Map<PDFRef, PDFRef>();
  if (globalThis.crypto?.subtle) {
    const images = new Map<string, { ref: PDFRef; bytes: Uint8Array }>();
    for (const [ref, object] of context.enumerateIndirectObjects()) {
      if (!referenced.has(ref) || !(object instanceof PDFRawStream)
        || object.dict.get(name('Subtype')) !== name('Image') || object.contents.length < 1024
        || object.dict.has(name('StructParent')) || object.dict.has(name('StructParents'))
        || object.dict.has(name('F'))) continue;
      const dictionary = JSON.stringify(object.dict.entries()
        .filter(([key]) => key !== name('Length'))
        .map(([key, value]) => [key.toString(), value.toString()])
        .sort(([a], [b]) => a.localeCompare(b)));
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(object.contents)));
      const key = dictionary + Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
      const previous = images.get(key);
      if (previous && sameBytes(previous.bytes, object.contents)) replacements.set(ref, previous.ref);
      else images.set(key, { ref, bytes: object.contents });
    }
  }
  const reachable = replacements.size ? walkObjects(context, replacements) : referenced;
  for (const [ref] of context.enumerateIndirectObjects()) {
    if (!reachable.has(ref)) context.delete(ref);
  }
  return replacements.size;
}
