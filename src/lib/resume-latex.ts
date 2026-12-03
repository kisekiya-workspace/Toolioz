import type { LatexWorkerReply } from './resume-latex.worker';

export function compileResumeLatex(source: string, signal: AbortSignal): Promise<ArrayBuffer> {
  if (!source.trim()) return Promise.reject(new Error('Add LaTeX source before exporting.'));
  if (source.length > 150_000) return Promise.reject(new Error('This LaTeX source is too long for the resume editor.'));
  signal.throwIfAborted();

  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./resume-latex.worker.ts', import.meta.url));
    function dispose() {
      clearTimeout(timeout);
      signal.removeEventListener('abort', abort);
      worker.terminate();
    }
    function abort() {
      dispose();
      reject(signal.reason);
    }
    const timeout = setTimeout(() => {
      dispose();
      reject(new Error('LaTeX compilation took too long. Check the source and try again.'));
    }, 60_000);
    signal.addEventListener('abort', abort, { once: true });
    worker.onmessage = ({ data }: MessageEvent<LatexWorkerReply>) => {
      dispose();
      if ('pdf' in data) resolve(data.pdf);
      else reject(new Error(data.error));
    };
    worker.onerror = () => {
      dispose();
      reject(new Error('The local LaTeX compiler stopped. Reload and try again.'));
    };
    worker.postMessage(source);
  });
}
