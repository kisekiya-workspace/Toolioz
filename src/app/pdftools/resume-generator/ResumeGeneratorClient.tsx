'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Download,
  Copy,
  LoaderCircle,
  CheckCircle2,
  FileText,
  ChevronDown,
  Code2,
  Palette,
  Pencil,
  Eye,
  ScanText,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { downloadBlob } from '@/components/tool-workbench/ToolWorkbench';
import ResumeAtsChecker from '@/app/resume-builder/ResumeAtsChecker';
import type { ResumeSource } from '@/lib/resume-ats';
import { ATS_TEMPLATE, resumeContent } from '@/lib/resume-content';
import { RESUME_TEMPLATES, addResumeTemplateCredit, migrateSavedResumeTemplate } from './resume-templates';
import { VISUAL_TEMPLATES } from './visual-templates';
import { SAMPLE_RESUME, type ResumeData } from './resume-types';
import ResumeFormEditor from './ResumeFormEditor';

type EditorMode = 'latex' | 'visual';
type MobilePanel = 'edit' | 'preview';

const A4_WIDTH_PX = 794;

export default function ResumeGeneratorClient() {
  const [mode, setMode] = useState<EditorMode>('visual');
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>('edit');
  const [previewScale, setPreviewScale] = useState(0.5);

  const [latexSource, setLatexSource] = useState(RESUME_TEMPLATES[0].source);
  const [copiedLatex, setCopiedLatex] = useState(false);
  const [activeLatexTemplate, setActiveLatexTemplate] = useState(RESUME_TEMPLATES[0].id);
  const [showLatexTemplates, setShowLatexTemplates] = useState(false);

  const [resumeData, setResumeData] = useState<ResumeData>(SAMPLE_RESUME);
  const [activeVisualTemplate, setActiveVisualTemplate] = useState(VISUAL_TEMPLATES[0].id);
  const [showVisualTemplates, setShowVisualTemplates] = useState(false);
  const previewViewport = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [exportError, setExportError] = useState('');
  const [checkedResume, setCheckedResume] = useState<ResumeSource>();
  const pdfJob = useRef<AbortController | null>(null);

  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedMode = localStorage.getItem('resume_editor_mode') as EditorMode | null;
      if (savedMode) setMode(savedMode);
      const savedLatex = localStorage.getItem('resume_editor_latex');
      if (savedLatex) setLatexSource(migrateSavedResumeTemplate(savedLatex));
      const savedLT = localStorage.getItem('resume_editor_latex_tpl');
      if (savedLT) setActiveLatexTemplate(savedLT);
      const savedData = localStorage.getItem('resume_editor_data');
      if (savedData) setResumeData(JSON.parse(savedData));
      const savedVT = localStorage.getItem('resume_editor_visual_tpl');
      if (savedVT) setActiveVisualTemplate(savedVT);
    } catch {
      /* ignore */
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => () => { pdfJob.current?.abort(); }, []);

  useEffect(() => {
    const viewport = previewViewport.current;
    if (!viewport || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (width > 2) setPreviewScale(Math.min(1, (width - 2) / A4_WIDTH_PX));
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [mode, checkedResume]);

  useEffect(() => {
    if (isHydrated) localStorage.setItem('resume_editor_mode', mode);
  }, [mode, isHydrated]);
  useEffect(() => {
    if (isHydrated) localStorage.setItem('resume_editor_latex', latexSource);
  }, [latexSource, isHydrated]);
  useEffect(() => {
    if (isHydrated) localStorage.setItem('resume_editor_latex_tpl', activeLatexTemplate);
  }, [activeLatexTemplate, isHydrated]);
  useEffect(() => {
    if (isHydrated) localStorage.setItem('resume_editor_data', JSON.stringify(resumeData));
  }, [resumeData, isHydrated]);
  useEffect(() => {
    if (isHydrated) localStorage.setItem('resume_editor_visual_tpl', activeVisualTemplate);
  }, [activeVisualTemplate, isHydrated]);

  const atsLayout = activeVisualTemplate === ATS_TEMPLATE;
  const filename = resumeData.contact.fullName.trim().replace(/\s+/g, '_').replace(/[\\/:*?"<>|]/g, '') || 'Resume';

  async function preparePdf(action: 'download' | 'check') {
    if (pdfJob.current) return;
    const job = new AbortController();
    pdfJob.current = job;
    setIsGenerating(true);
    setExportError('');
    try {
      const latex = mode === 'latex';
      const pdfBytes = latex
        ? new Uint8Array(await (await import('@/lib/resume-latex')).compileResumeLatex(latexSource, job.signal))
        : atsLayout
          ? await (await import('@/lib/resume-ats-export')).exportAtsResume(resumeData)
          : await (await import('./visual-pdf')).generateVisualPdf(resumeData, activeVisualTemplate);
      job.signal.throwIfAborted();
      const pdfName = latex ? 'resume-latex.pdf' : `${filename}.pdf`;
      if (action === 'check') {
        const { readResumePdf } = await import('@/lib/resume-ats-files');
        const parsed = await readResumePdf(new Uint8Array(pdfBytes).buffer, pdfName);
        job.signal.throwIfAborted();
        setCheckedResume(parsed);
      } else {
        downloadBlob(pdfBytes, pdfName, 'application/pdf');
      }
    } catch (err) {
      if (!job.signal.aborted) setExportError(err instanceof Error ? err.message : 'Could not prepare the resume PDF.');
    } finally {
      pdfJob.current = null;
      setIsGenerating(false);
    }
  }

  const copyLatex = async () => {
    try {
      await navigator.clipboard.writeText(addResumeTemplateCredit(latexSource));
      setCopiedLatex(true);
      setTimeout(() => setCopiedLatex(false), 2000);
    } catch {
      setExportError('Could not copy the source. Select the text or download the .tex file.');
    }
  };

  const downloadTex = () => {
    downloadBlob(addResumeTemplateCredit(latexSource), 'resume.tex', 'text/plain;charset=utf-8');
  };

  const downloadText = () => {
    const content = resumeContent(resumeData).map(({ kind, text }) => kind === 'bullet' ? `- ${text}` : text).join('\n');
    if (!content.trim()) {
      setExportError('Add some resume content before exporting.');
      return;
    }
    downloadBlob(content, `${filename}.txt`, 'text/plain;charset=utf-8');
  };

  const loadLatexTemplate = (tpl: (typeof RESUME_TEMPLATES)[number]) => {
    setActiveLatexTemplate(tpl.id);
    setLatexSource(tpl.source);
    setShowLatexTemplates(false);
  };

  const currentLatexTpl = RESUME_TEMPLATES.find((t) => t.id === activeLatexTemplate);
  const currentVisualTpl = VISUAL_TEMPLATES.find((t) => t.id === activeVisualTemplate);
  const VisualComponent = currentVisualTpl?.component;

  const showEditPanel = mobilePanel === 'edit';
  const showPreviewPanel = mobilePanel === 'preview';
  const latexPdfActions = (
    <>
      {isGenerating && <Button type="button" variant="ghost" size="sm" onClick={() => pdfJob.current?.abort()}>Cancel</Button>}
      <Button type="button" variant="outline" size="sm" disabled={isGenerating} onClick={() => preparePdf('check')}>
        <ScanText size={14} /> Check PDF
      </Button>
      <Button type="button" size="sm" disabled={isGenerating} onClick={() => preparePdf('download')} className="bg-blue-600 font-semibold text-white hover:bg-blue-700">
        {isGenerating ? <LoaderCircle size={14} className="animate-spin" /> : <Download size={14} />}
        {isGenerating ? 'Compiling PDF…' : 'Download PDF'}
      </Button>
    </>
  );

  const LatexTemplatePicker = () => (
    <div className="relative">
      <button
        type="button"
          disabled={isGenerating}
        onClick={() => setShowLatexTemplates(!showLatexTemplates)}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 sm:w-auto cursor-pointer"
      >
        <FileText size={13} />
        {currentLatexTpl?.name || 'Templates'}
        <ChevronDown size={12} className={showLatexTemplates ? 'rotate-180 transition-transform' : 'transition-transform'} />
      </button>
      {showLatexTemplates && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowLatexTemplates(false)} aria-hidden />
          <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-[60vh] overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1.5 sm:left-auto sm:right-0 sm:w-72">
            {RESUME_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => loadLatexTemplate(tpl)}
                className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${activeLatexTemplate === tpl.id ? 'bg-zinc-100 dark:bg-zinc-800' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/60'}`}
              >
                <span
                  className={`mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${tpl.accent}`}
                >
                  {tpl.id === 'jakes' ? 'FAANG' : tpl.id === 'harvard' ? 'MBA' : tpl.id === 'modern-clean' ? 'ATS' : 'TECH'}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{tpl.name}</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{tpl.description}</div>
                </div>
                {activeLatexTemplate === tpl.id && (
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-500" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );

  const VisualTemplatePicker = () => (
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowVisualTemplates(!showVisualTemplates)}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
      >
        <Palette size={13} />
        {currentVisualTpl?.name || 'Template'}
        <ChevronDown size={12} className={showVisualTemplates ? 'rotate-180 transition-transform' : 'transition-transform'} />
      </button>
      {showVisualTemplates && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowVisualTemplates(false)} aria-hidden />
          <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-[50vh] overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1.5">
            {VISUAL_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setActiveVisualTemplate(tpl.id);
                  setShowVisualTemplates(false);
                }}
                className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${activeVisualTemplate === tpl.id ? 'bg-zinc-100 dark:bg-zinc-800' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/60'}`}
              >
                <span className={`mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${tpl.accent}`}>
                  {tpl.id === ATS_TEMPLATE ? 'ATS' : 'STYLE'}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{tpl.name}</div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{tpl.description}</div>
                </div>
                {activeVisualTemplate === tpl.id && (
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-500" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );

  if (checkedResume) return <ResumeAtsChecker initialSource={checkedResume} onBack={() => setCheckedResume(undefined)} />;

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col overflow-hidden bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="shrink-0 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4 xl:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <h1 className="truncate text-base font-black tracking-[-0.03em] text-zinc-950 sm:text-lg dark:text-zinc-50">
              Resume Builder
            </h1>
            <div className="flex shrink-0 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-0.5">
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => {
                  setMode('visual');
                  setMobilePanel('edit');
                  setExportError('');
                }}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all sm:px-3 sm:text-xs cursor-pointer ${mode === 'visual' ? 'bg-white dark:bg-zinc-800 text-blue-700 dark:text-blue-300 font-bold' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'}`}
              >
                <Palette size={12} /> Visual
              </button>
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => {
                  setMode('latex');
                  setMobilePanel('edit');
                  setExportError('');
                }}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all sm:px-3 sm:text-xs cursor-pointer ${mode === 'latex' ? 'bg-white dark:bg-zinc-800 text-blue-700 dark:text-blue-300 font-bold' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'}`}
              >
                <Code2 size={12} /> LaTeX
              </button>
            </div>
          </div>

          {/* Desktop-only header actions */}
          <div className="hidden flex-wrap items-center gap-2 xl:flex">
            {mode === 'latex' ? (
              <>
                <LatexTemplatePicker />
                <div className="h-5 w-px bg-zinc-200 dark:bg-zinc-800" />
                <Button variant="outline" size="sm" onClick={copyLatex} className="border-zinc-200 dark:border-zinc-800">
                  {copiedLatex ? <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={14} />}
                  {copiedLatex ? 'Copied' : 'Copy'}
                </Button>
                <Button variant="outline" size="sm" onClick={downloadTex} className="border-zinc-200 dark:border-zinc-800">
                  <Download size={14} />
                  .tex
                </Button>
                {latexPdfActions}
              </>
            ) : (
              <>
                <VisualTemplatePicker />
                <div className="h-5 w-px bg-zinc-200 dark:bg-zinc-800" />
                <Button variant="outline" size="sm" disabled={isGenerating} onClick={() => preparePdf('check')}>
                  <ScanText size={14} /> Check PDF
                </Button>
                <Button
                  size="sm"
                  onClick={() => preparePdf('download')}
                  disabled={isGenerating}
                  className="bg-blue-600 text-white hover:bg-blue-700 font-semibold cursor-pointer"
                >
                  {isGenerating ? <LoaderCircle size={14} className="animate-spin" /> : <Download size={14} />}
                  {isGenerating ? 'Generating…' : 'Download PDF'}
                </Button>
              </>
            )}
          </div>
        </div>
        {exportError && <p role="alert" className="max-h-28 overflow-auto whitespace-pre-wrap border-t border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{exportError}</p>}
      </header>

      <main className="flex min-h-0 flex-1 flex-col xl:flex-row">
        {mode === 'latex' ? (
          <>
            <section
              className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#0d1117]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-[#161b22] px-3 py-2 sm:px-4">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">LaTeX Source</span>
                <div className="flex flex-wrap items-center gap-2 xl:hidden">
                  <LatexTemplatePicker />
                  <Button variant="outline" size="sm" onClick={copyLatex} className="h-8 border-zinc-700 text-zinc-300">
                    <Copy size={13} />
                  </Button>
                  <Button variant="outline" size="sm" onClick={downloadTex} className="h-8 border-zinc-700 text-zinc-300">
                    <Download size={13} /> .tex
                  </Button>
                </div>
                <span className="hidden text-[10px] font-mono text-zinc-500 sm:inline">
                  {latexSource.split('\n').length} lines
                </span>
              </div>
              <div className="relative min-h-0 flex-1 overflow-hidden">
                <textarea
                  className="absolute inset-0 h-full w-full resize-none bg-transparent p-3 font-mono text-[13px] leading-relaxed text-zinc-200 outline-none placeholder:text-zinc-600 sm:p-4"
                  value={latexSource}
                  onChange={(e) => setLatexSource(e.target.value)}
                  readOnly={isGenerating}
                  spellCheck={false}
                  placeholder="% Write your LaTeX code here..."
                />
              </div>
              <div className="border-t border-zinc-800 px-4 py-2">
                <p className="text-xs text-zinc-300">PDF compilation runs on this device. The first export loads the compiler and fonts.</p>
                <div className="mt-2 flex flex-wrap justify-end gap-2 xl:hidden">{latexPdfActions}</div>
              </div>
            </section>
          </>
        ) : (
          <>
            <section
              className={`flex min-h-0 w-full min-w-0 flex-col border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 xl:w-[min(440px,38vw)] xl:shrink-0 xl:border-r ${showEditPanel ? 'flex' : 'hidden xl:flex'}`}
            >
              <div className="border-b border-zinc-100 dark:border-zinc-800/80 px-3 py-2 sm:px-4">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Resume Content</span>
                <div className="mt-2 xl:hidden">
                  <VisualTemplatePicker />
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden pb-20 xl:pb-0">
                <ResumeFormEditor data={resumeData} onChange={setResumeData} />
              </div>
            </section>

            <section
              className={`relative flex min-h-0 min-w-0 flex-1 flex-col bg-zinc-100 dark:bg-zinc-900/60 ${showPreviewPanel ? 'flex' : 'hidden xl:flex'}`}
            >
              <div className="z-10 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-2 sm:px-4">
                <div className="min-w-0 pr-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Layout preview</span>
                  <p className="text-xs text-muted-foreground">{atsLayout ? 'Long resumes continue on additional PDF pages.' : 'This styled PDF layout uses one page. Use ATS Classic for longer resumes.'}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={downloadText}>Download .txt</Button>
              </div>
              <div ref={previewViewport} role="region" aria-label="Resume preview" tabIndex={0} className="min-h-0 flex-1 overflow-auto px-2 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-4 xl:pb-6">
                <div className="mx-auto flex justify-center">
                  <div
                    className="origin-top shrink-0 overflow-hidden rounded-sm border border-zinc-200/80 bg-white"
                    style={{
                      width: `${A4_WIDTH_PX * previewScale}px`,
                      height: `${1123 * previewScale}px`,
                    }}
                  >
                    <div
                      className="origin-top-left bg-white text-zinc-900"
                      style={{
                        width: '210mm',
                        minHeight: '297mm',
                        transform: `scale(${previewScale})`,
                      }}
                    >
                      {VisualComponent && <VisualComponent data={resumeData} />}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3 xl:hidden">
                <Button variant="outline" size="sm" onClick={() => preparePdf('check')} disabled={isGenerating} className="h-11">
                  <ScanText size={15} /> Check PDF
                </Button>
                <Button
                  size="sm"
                  onClick={() => preparePdf('download')}
                  disabled={isGenerating}
                  className="h-11 w-full bg-blue-600 font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  {isGenerating ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Download size={18} className="mr-2" />
                  )}
                  {isGenerating ? 'Generating PDF…' : 'Download PDF'}
                </Button>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Mobile bottom tabs */}
      {mode === 'visual' && <nav
        className="flex shrink-0 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 xl:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Editor panels"
      >
        <button
          type="button"
          onClick={() => setMobilePanel('edit')}
          className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition cursor-pointer ${mobilePanel === 'edit' ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-zinc-500 dark:text-zinc-400'}`}
        >
          <Pencil size={18} strokeWidth={mobilePanel === 'edit' ? 2.5 : 2} />
          Edit
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel('preview')}
          className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition cursor-pointer ${mobilePanel === 'preview' ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-zinc-500 dark:text-zinc-400'}`}
        >
          <Eye size={18} strokeWidth={mobilePanel === 'preview' ? 2.5 : 2} />
          Preview
        </button>
      </nav>}
    </div>
  );
}
