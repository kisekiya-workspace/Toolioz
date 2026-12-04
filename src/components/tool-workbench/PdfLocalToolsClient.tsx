'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, FileText, LockKeyhole } from 'lucide-react';
import { useSiteLocale } from '@/components/layout/SiteLocale';
import type { NewToolDefinition } from '@/lib/new-tool-catalog';
import type { PdfCompressionProfile, PdfCompressionResult } from '@/lib/compress-pdf';
import type { CompressionMessage } from '@/lib/pdf-compression.worker';
import { ToolWorkbench, downloadBlob, fieldClass, primaryButtonClass, secondaryButtonClass } from './ToolWorkbench';

const MAX_SIZE = 80 * 1024 * 1024;
const PROFILES = [
  { id: 'lossless', title: 'Lossless', description: 'Preserves image pixels and merges exact duplicate images.' },
  { id: 'balanced', title: 'Balanced', description: 'Compresses eligible photos and scans up to 2,300 px on the longest side.' },
  { id: 'small', title: 'Smaller file', description: 'Uses stronger image compression and a 1,500 px longest side.' },
] satisfies { id: PdfCompressionProfile; title: string; description: string }[];

type Attachment = { filename: string; content: Uint8Array<ArrayBuffer> };

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

function attachmentName(filename: string) {
  return filename.split(/[\\/]/).pop()?.trim() || 'attachment';
}

async function readAttachments(file: File): Promise<Attachment[]> {
  const { withRenderedPdf } = await import('@/lib/pdf-renderer');
  try {
    return await withRenderedPdf(await file.arrayBuffer(), async (document) => {
      const items = await document.getAttachments() as Record<string, Attachment | null> | null;
      return Object.values(items ?? {}).filter((item): item is Attachment => item?.content instanceof Uint8Array);
    });
  } catch (cause) {
    if (cause instanceof Error && cause.name === 'PasswordException') {
      throw new Error('Open an unlocked copy of this password-protected PDF.');
    }
    throw cause;
  }
}

async function rotatePdf(file: File, rotation: number) {
  const { openPdfForEditing, saveEditedPdf } = await import('@/lib/pdf-file');
  const { degrees } = await import('pdf-lib');
  const pdf = await openPdfForEditing(file);
  for (const page of pdf.getPages()) {
    page.setRotation(degrees(((page.getRotation().angle + rotation) % 360 + 360) % 360));
  }
  return { bytes: await saveEditedPdf(pdf), pages: pdf.getPageCount() };
}

export default function PdfLocalToolsClient({ tool }: { tool: NewToolDefinition }) {
  const { text } = useSiteLocale();
  const compress = tool.mode === 'compress';
  const rotate = tool.mode === 'rotate';
  const worker = useRef<Worker | null>(null);
  const [file, setFile] = useState<File>();
  const [profile, setProfile] = useState<PdfCompressionProfile>('balanced');
  const [rotation, setRotation] = useState(90);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [compressed, setCompressed] = useState<PdfCompressionResult>();
  const [rotated, setRotated] = useState<Awaited<ReturnType<typeof rotatePdf>>>();
  const [attachments, setAttachments] = useState<Attachment[]>();

  useEffect(() => () => worker.current?.terminate(), []);

  function stopWorker() {
    worker.current?.terminate();
    worker.current = null;
    setBusy(false);
  }

  async function run() {
    if (!file || busy) return;
    setError('');
    setCompressed(undefined);
    setRotated(undefined);
    setAttachments(undefined);
    setProgress(0);
    setBusy(true);
    try {
      if (compress) {
        const instance = new Worker(new URL('../../lib/pdf-compression.worker.ts', import.meta.url));
        worker.current = instance;
        instance.onmessage = ({ data }: MessageEvent<CompressionMessage>) => {
          if (worker.current !== instance) return;
          if ('progress' in data) return setProgress(data.progress);
          if ('result' in data) setCompressed(data.result);
          else setError(data.error);
          stopWorker();
        };
        instance.onerror = () => {
          if (worker.current !== instance) return;
          setError('The compression worker stopped. Try a smaller PDF or reload this page.');
          stopWorker();
        };
        instance.postMessage({ file, profile });
        return;
      }
      if (rotate) setRotated(await rotatePdf(file, rotation));
      else setAttachments(await readAttachments(file));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'This PDF could not be processed.');
      stopWorker();
    } finally {
      if (!compress) setBusy(false);
    }
  }

  const originalSize = file?.size ?? 0;
  const outputSize = compressed?.blob.size ?? 0;
  const saved = outputSize > 0 && originalSize > outputSize;
  const basename = file?.name.replace(/\.pdf$/i, '') || 'document';

  return (
    <ToolWorkbench tool={tool}>
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900/70 sm:p-6">
        <div className="mb-3 flex items-center gap-2 font-semibold">
          <FileText size={18} aria-hidden="true" />
          <label htmlFor="local-pdf-file">{text("Choose a PDF")}</label>
        </div>
        <input id="local-pdf-file" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-200 file:px-3 file:py-2 file:font-medium dark:file:bg-zinc-800 dark:file:text-zinc-100" type="file" accept="application/pdf,.pdf" disabled={busy} onChange={(event) => {
          const next = event.currentTarget.files?.[0];
          const valid = next && next.size > 0 && next.size <= MAX_SIZE;
          setFile(valid ? next : undefined);
          setError(next && !valid ? 'Choose a non-empty PDF up to 80 MiB.' : '');
          setCompressed(undefined);
          setRotated(undefined);
          setAttachments(undefined);
        }} />
        <p className="mt-3 flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
          <LockKeyhole size={13} aria-hidden="true" /> {file ? formatSize(file.size) : text('Up to 80 MiB')} · {text('Processed on this device')}
        </p>
      </div>

      {compress && <fieldset disabled={busy} className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">{text("Compression level")}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {PROFILES.map(({ id, title, description }) => (
            <label key={id} className="flex cursor-pointer gap-2 rounded-xl border border-zinc-200 p-3 has-checked:border-blue-600 has-checked:bg-blue-50 dark:border-zinc-800 dark:has-checked:border-blue-400 dark:has-checked:bg-blue-950/60">
              <input type="radio" name="pdf-profile" value={id} checked={profile === id} onChange={() => {
                setProfile(id);
                setCompressed(undefined);
                setError('');
              }} />
              <span><span className="block text-sm font-semibold">{text(title)}</span><span className="block text-xs leading-5 text-zinc-600 dark:text-zinc-400">{text(description)}</span></span>
            </label>
          ))}
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">{text("Selectable text stays sharp in every mode. If you use image compression, check scanned text and fine details in the download.")}</p>
      </fieldset>}

      {rotate && <label className="block max-w-xs space-y-1 text-sm font-semibold">
        {text("Rotate all pages")}
        <select className={fieldClass} value={rotation} disabled={busy} onChange={(event) => {
          setRotation(Number(event.currentTarget.value));
          setRotated(undefined);
          setError('');
        }}>
          <option value={90}>{text("90° clockwise")}</option>
          <option value={-90}>{text("90° counterclockwise")}</option>
          <option value={180}>180°</option>
        </select>
      </label>}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={primaryButtonClass} disabled={!file || busy} onClick={run}>
          {text(busy ? 'Processing…' : compress ? 'Compress PDF' : rotate ? 'Rotate PDF' : 'Find attachments')}
        </button>
        {busy && compress && <>
          <progress aria-label={text("PDF compression progress")} max={100} value={progress || undefined} className="w-32 accent-blue-600" />
          <button type="button" className={secondaryButtonClass} onClick={stopWorker}>{text("Cancel")}</button>
        </>}
      </div>

      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{text(error)}</p>}

      {compressed && <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <p role="status" className="font-semibold">
          {saved ? text('Saved {size} ({percent}%)').replace('{size}', formatSize(originalSize - outputSize)).replace('{percent}', ((1 - outputSize / originalSize) * 100).toFixed(1)) : text('No smaller version found. Your original is available below.')}
        </p>
        <dl className="my-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          <div><dt className="text-zinc-500 dark:text-zinc-400">{text("Original")}</dt><dd>{formatSize(originalSize)}</dd></div>
          <div><dt className="text-zinc-500 dark:text-zinc-400">{text("Output")}</dt><dd>{formatSize(outputSize)}</dd></div>
          <div><dt className="text-zinc-500 dark:text-zinc-400">{text("Pages")}</dt><dd>{compressed.pages}</dd></div>
          <div><dt className="text-zinc-500 dark:text-zinc-400">{text("Images re-encoded")}</dt><dd>{compressed.images}</dd></div>
          {compressed.duplicates > 0 && <div><dt className="text-zinc-500 dark:text-zinc-400">{text("Duplicate images merged")}</dt><dd>{compressed.duplicates}</dd></div>}
        </dl>
        <button type="button" className={secondaryButtonClass} onClick={() => downloadBlob(compressed.blob, saved ? `${basename}-compressed.pdf` : file?.name || 'document.pdf', 'application/pdf')}>
          <Download size={16} aria-hidden="true" /> {text(saved ? 'Download compressed PDF' : 'Download original PDF')}
        </button>
      </div>}

      {rotated && <div className="space-y-2">
        <p role="status" className="text-sm">{text(rotated.pages === 1 ? '{count} page rotated.' : '{count} pages rotated.').replace('{count}', String(rotated.pages))}</p>
        <button type="button" className={secondaryButtonClass} onClick={() => downloadBlob(rotated.bytes, `${basename}-rotated.pdf`, 'application/pdf')}>
          <Download size={16} aria-hidden="true" />{' '}{text("Download rotated PDF")}
        </button>
      </div>}

      {attachments && <div className="space-y-2">
        <p role="status" className="text-sm">{attachments.length ? text(attachments.length === 1 ? '{count} embedded file found.' : '{count} embedded files found.').replace('{count}', String(attachments.length)) : text('No document-level attachments found.')}</p>
        {!!attachments.length && <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {attachments.map(({ filename, content }, index) => (
            <li className="flex flex-wrap items-center justify-between gap-2 py-2" key={index}>
              <span className="min-w-0 wrap-anywhere text-sm">{attachmentName(filename)} · {formatSize(content.length)}</span>
              <button type="button" className={secondaryButtonClass} aria-label={text('Download {file}').replace('{file}', () => attachmentName(filename))} onClick={() => downloadBlob(content, attachmentName(filename), 'application/octet-stream')}>
                <Download size={16} aria-hidden="true" />{' '}{text("Download")}
              </button>
            </li>
          ))}
        </ul>}
      </div>}
    </ToolWorkbench>
  );
}
