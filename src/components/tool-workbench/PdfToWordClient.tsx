'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, FileText, Image, LayoutTemplate, LockKeyhole } from 'lucide-react';
import { useSiteLocale } from '@/components/layout/SiteLocale';
import type { NewToolDefinition } from '@/lib/new-tool-catalog';
import type { convertPdfToWord } from '@/lib/pdf-to-word';
import { ToolWorkbench, downloadBlob, fieldClass, primaryButtonClass, secondaryButtonClass } from './ToolWorkbench';

const modes = [
  { id: 'layout', label: 'Editable layout', description: 'Match the original paper size and placement. Edit text in positioned boxes over the page artwork.', icon: LayoutTemplate },
  { id: 'editable', label: 'Editable text', description: 'Rebuild Word paragraphs and keep embedded images. Some pages are preserved as full-page images.', icon: FileText },
  { id: 'images', label: 'Page images', description: 'Keep the look of every page. Text in the resulting images can’t be edited.', icon: Image },
] as const;
const fileLimit = 50 * 1024 * 1024;

export default function PdfToWordClient({ tool }: { tool: NewToolDefinition }) {
  const { locale, text } = useSiteLocale();
  const active = useRef<AbortController | null>(null);
  const [file, setFile] = useState<File>();
  const [mode, setMode] = useState<(typeof modes)[number]['id']>('layout');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof convertPdfToWord>>>();
  useEffect(() => () => active.current?.abort(), []);

  function chooseFile(next: File | undefined) {
    setResult(undefined);
    setStatus('');
    setError('');
    if (next && !/\.pdf$/i.test(next.name) && next.type !== 'application/pdf') {
      setFile(undefined);
      setError('Choose a PDF file.');
    } else if (next && (next.size === 0 || next.size > fileLimit)) {
      setFile(undefined);
      setError('Choose a non-empty PDF up to 50 MiB.');
    } else setFile(next);
  }

  async function run() {
    if (!file || active.current) return;
    const job = new AbortController();
    active.current = job;
    setBusy(true);
    setError('');
    setResult(undefined);
    setStatus('Opening PDF…');
    try {
      const { convertPdfToWord } = await import('@/lib/pdf-to-word');
      const document = await convertPdfToWord(file, mode, job.signal, (done, total) => {
        if (!job.signal.aborted) setStatus(done === total ? 'Building Word file…' : `Processed ${done} of ${total} pages…`);
      });
      if (job.signal.aborted) return;
      setResult(document);
      setStatus('Word file ready.');
    } catch (cause) {
      if (!job.signal.aborted) {
        const detail = cause instanceof Error ? cause.message : '';
        setError(detail || 'This PDF could not be converted.');
        setStatus('');
      }
    } finally {
      if (active.current === job) {
        active.current = null;
        if (!job.signal.aborted) setBusy(false);
      }
    }
  }

  const progress = /^Processed (\d+) of (\d+) pages…$/.exec(status);

  return (
    <ToolWorkbench tool={tool}>
      <div className="space-y-2">
        <label htmlFor="word-source" className="block text-sm font-semibold">{text("PDF file")}</label>
        <input id="word-source" type="file" accept=".pdf,application/pdf" disabled={busy} className={fieldClass} onChange={(event) => chooseFile(event.target.files?.[0])} aria-describedby="word-limit" />
        <p id="word-limit" className="text-xs text-zinc-600 dark:text-zinc-400">{text("Up to 50 MiB and 75 pages.")}</p>
      </div>
      <fieldset disabled={busy} className="grid gap-3 md:grid-cols-3">
        <legend className="mb-2 text-sm font-semibold">{text("Word output")}</legend>
        {modes.map(({ id, label, description, icon: Icon }) => (
          <label key={id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-200 p-4 has-checked:border-blue-600 has-checked:bg-blue-50/60 dark:border-zinc-700 dark:has-checked:border-blue-400 dark:has-checked:bg-blue-950/30">
            <input type="radio" name="word-mode" value={id} checked={mode === id} onChange={() => { setMode(id); setResult(undefined); setError(''); setStatus(''); }} className="mt-1 accent-blue-600" />
            <span className="space-y-1">
              <span className="flex items-center gap-2 text-sm font-semibold"><Icon size={15} aria-hidden /> {text(label)}</span>
              <span className="block text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{text(description)}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {mode === 'layout' && (
        <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {locale === 'en' ? <>Word’s Dark Mode can make white text look black while you edit. Use <strong>View → Switch Modes</strong> or
          check <strong>Print Preview</strong> to see how it will look when printed or exported to PDF.</> : text('Word display tip')}{' '}
          <a href="https://support.microsoft.com/en-us/word/dark-mode-in-word" className="underline underline-offset-2">
            {text("Microsoft’s Word display guide")}
          </a>
        </p>
      )}
      <p className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400"><LockKeyhole size={14} aria-hidden />{' '}{text("Your PDF stays in this browser.")}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={primaryButtonClass} disabled={busy || !file} onClick={run}>{text("Convert to Word")}</button>
        {busy && <button type="button" className={secondaryButtonClass} onClick={() => { active.current?.abort(); active.current = null; setBusy(false); setStatus('Conversion canceled.'); }}>{text("Cancel")}</button>}
        {result && file && <button type="button" className={secondaryButtonClass} onClick={() => downloadBlob(result.output, `${file.name.replace(/\.pdf$/i, '') || 'converted'}.docx`, result.output.type)}><Download size={15} aria-hidden />{' '}{text("Download Word file")}</button>}
      </div>
      <div role="status" className="space-y-2 text-sm text-zinc-700 empty:hidden dark:text-zinc-300">
        {status && <p>{progress ? text('Processed {done} of {total} pages…').replace('{done}', progress[1]).replace('{total}', progress[2]) : text(status)}</p>}
        {result && <p>{locale === 'en'
          ? `${result.totalPages} source ${result.totalPages === 1 ? 'page' : 'pages'} · ${result.totalPages - result.imagePages} editable · ${result.imagePages} embedded as images`
          : text('{pages} source pages · {editable} editable · {images} embedded as images').replace('{pages}', String(result.totalPages)).replace('{editable}', String(result.totalPages - result.imagePages)).replace('{images}', String(result.imagePages))}</p>}
        {!!result?.inlineImages && <p>{locale === 'en'
          ? `${result.inlineImages} embedded ${result.inlineImages === 1 ? 'image preserved' : 'images preserved'} alongside editable text.`
          : text('{images} embedded images preserved alongside editable text.').replace('{images}', String(result.inlineImages))}</p>}
      </div>
      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{text(error)}</p>}
    </ToolWorkbench>
  );
}
