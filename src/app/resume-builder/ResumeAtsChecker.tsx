'use client';

import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, CircleCheck, CircleHelp, Clipboard, FileText, LockKeyhole } from 'lucide-react';
import { analyzeResume, splitAtsKeywords, suggestAtsKeywords, type ResumeSource } from '@/lib/resume-ats';
import { fieldClass, primaryButtonClass, secondaryButtonClass } from '@/components/tool-workbench/ToolWorkbench';

export default function ResumeAtsChecker({ initialSource, onBack }: { initialSource?: ResumeSource; onBack?: () => void }) {
  const [source, setSource] = useState(initialSource);
  const [pastedResume, setPastedResume] = useState('');
  const [job, setJob] = useState('');
  const [keywords, setKeywords] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copyState, setCopyState] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => suggestAtsKeywords(job), [job]);
  const explicit = useMemo(() => splitAtsKeywords(keywords), [keywords]);
  const terms = explicit.length ? explicit : suggestions;
  const report = useMemo(() => source && analyzeResume(source, terms), [source, terms]);

  async function openFile(file?: File) {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    setCopyState('');
    setSource(undefined);
    try {
      const { readResumeFile } = await import('@/lib/resume-ats-files');
      setSource(await readResumeFile(file));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'This file could not be read.');
    } finally {
      setBusy(false);
    }
  }

  async function copyText() {
    if (!source?.text) return;
    try {
      await navigator.clipboard.writeText(source.text);
      setCopyState('Text copied.');
    } catch {
      setCopyState('Select and copy the text from the box below.');
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-7 sm:px-7 sm:pt-10">
      {onBack && <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-2 rounded text-sm font-medium text-teal-800 focus-visible:outline-2 focus-visible:outline-ring dark:text-teal-300">
        <ArrowLeft size={16} aria-hidden="true" /> Back to resume editor
      </button>}
      <header className="mb-7 border-l-4 border-teal-600 pl-4">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">ATS Resume Check</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          See what a text parser can read from your resume, then compare it with keywords from a job posting.
        </p>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]">
        <div className="space-y-4">
          <section className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-semibold">Resume file</h2>
            <input ref={input} type="file" aria-label="Resume file" accept=".pdf,.docx,.txt" disabled={busy} className="sr-only"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = '';
                void openFile(file);
              }} />
            <button type="button" className={primaryButtonClass} disabled={busy} onClick={() => input.current?.click()}>
              <FileText size={15} aria-hidden="true" /> {busy ? 'Reading resume…' : source ? 'Check another file' : 'Choose a resume'}
            </button>
            <p className="text-xs text-muted-foreground">PDF, DOCX, or TXT · Up to 20 MiB</p>
            {source && <p className="break-all text-sm font-medium">{source.label}</p>}
            {error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>}
            <details className="border-t border-border pt-3">
              <summary className="cursor-pointer text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring">Paste resume text</summary>
              <label className="mt-3 block text-xs font-medium">Resume text
                <textarea value={pastedResume} onChange={(event) => setPastedResume(event.target.value)} maxLength={150000} rows={5}
                  className={`mt-1 ${fieldClass}`} />
              </label>
              <button type="button" disabled={!pastedResume.trim() || busy} className={`mt-2 ${secondaryButtonClass}`} onClick={() => {
                setError('');
                setCopyState('');
                setSource({ text: pastedResume, format: 'Text', label: 'Pasted resume' });
              }}>Check pasted text</button>
            </details>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><LockKeyhole size={13} aria-hidden="true" /> Files and text stay in this tab.</p>
          </section>

          <section className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-semibold">Job keywords</h2>
            <label className="block text-sm font-medium">Job description <span className="font-normal text-muted-foreground">(optional)</span>
              <textarea value={job} onChange={(event) => setJob(event.target.value)} maxLength={16000} rows={5}
                className={`mt-1 ${fieldClass}`} placeholder="Paste a job description to find recognized skills." />
            </label>
            <label className="block text-sm font-medium">Keywords to check
              <textarea value={keywords} onChange={(event) => setKeywords(event.target.value)} maxLength={4000} rows={3}
                className={`mt-1 ${fieldClass}`} placeholder="Separate words or phrases with commas." />
            </label>
            {suggestions.length > 0 && <button type="button" className={secondaryButtonClass} onClick={() => {
              setKeywords(splitAtsKeywords([...explicit, ...suggestions].join(', ')).join(', '));
            }}>Add suggested skills</button>}
            <p className="text-xs leading-relaxed text-muted-foreground">
              {job.trim() && !suggestions.length ? 'No recognized skills found in the job description. Enter its key requirements above.'
                : 'Use your own keywords or leave the field blank to check suggested skills from the posting.'}
            </p>
          </section>
        </div>

        {!source || !report ? (
          <section aria-live="polite" className="rounded-2xl border border-dashed border-teal-300 bg-teal-50/60 p-6 dark:border-teal-900 dark:bg-teal-950/30">
            <h2 className="font-semibold">{busy ? 'Reading the resume locally…' : 'Your report will appear here'}</h2>
            {!busy && <p className="mt-1 text-sm text-muted-foreground">Choose a file or paste text to see what the parser finds.</p>}
          </section>
        ) : (
          <div className="space-y-4" aria-live="polite">
            <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
              <h2 className="text-lg font-semibold">Parsing checks</h2>
              <p className="mt-1 text-sm text-muted-foreground">{source.format}{source.pages ? ` · ${source.pages} page${source.pages === 1 ? '' : 's'}` : ''}</p>
              <ul className="mt-3 divide-y divide-border">
                {report.checks.map((check) => (
                  <li key={check.label} className="flex items-start gap-2 py-3">
                    {check.status === 'pass'
                      ? <CircleCheck size={17} className="mt-0.5 shrink-0 text-teal-700 dark:text-teal-400" aria-label="Detected" />
                      : <CircleHelp size={17} className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-400" aria-label="Review" />}
                    <div>
                      <p className="text-sm font-semibold">{check.label}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">{check.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {(report.email || report.phone) && <dl className="mt-2 grid gap-2 rounded-lg bg-muted p-3 text-sm sm:grid-cols-2">
                {report.email && <div><dt className="text-xs text-muted-foreground">Email</dt><dd className="break-all">{report.email}</dd></div>}
                {report.phone && <div><dt className="text-xs text-muted-foreground">Possible phone number</dt><dd>{report.phone}</dd></div>}
              </dl>}
            </section>

            {report.hasText && terms.length > 0 && <section className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
              <h2 className="text-lg font-semibold">Keyword matches</h2>
              <p className="text-sm text-muted-foreground">{report.matched.length} of {terms.length} {explicit.length ? 'selected' : 'suggested'} keywords found in the extracted text.</p>
              {([[report.matched, 'Found'], [report.missing, 'Unmatched']] as const).map(([values, title]) => values.length > 0 && (
                <div key={title}>
                  <h3 className="mb-1.5 text-xs font-semibold">{title}</h3>
                  <ul className="flex flex-wrap gap-1.5">
                    {values.map((value) => <li key={value} className={`rounded-md px-2 py-1 text-xs ${title === 'Found' ? 'bg-teal-50 text-teal-900 dark:bg-teal-950 dark:text-teal-100' : 'bg-muted text-muted-foreground'}`}>{value}</li>)}
                  </ul>
                </div>
              ))}
            </section>}

            {report.hasText && <section className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Extracted text</h2>
                <button type="button" className={secondaryButtonClass} onClick={copyText}><Clipboard size={14} aria-hidden="true" /> Copy text</button>
              </div>
              {copyState && <p role="status" className="text-xs text-muted-foreground">{copyState}</p>}
              <textarea aria-label="Extracted resume text" readOnly value={source.text} rows={8}
                className={`min-h-44 leading-relaxed ${fieldClass}`} />
            </section>}
            <p className="px-1 text-xs leading-relaxed text-muted-foreground">Checks are based on the extracted text and common section headings. Employer systems can interpret the same file differently.</p>
          </div>
        )}
      </div>
    </main>
  );
}
