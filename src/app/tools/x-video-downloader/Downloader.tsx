'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Link2, Search } from 'lucide-react';
import { getVideos, parsePost } from './media';

const primary = 'inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 py-3 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950';

function downloadPath(id: string, media: string) {
  return '/api/x-media?' + new URLSearchParams({ id, media });
}

function Attachment({ id, url, index }: { id: string, url: string, index: number }) {
  const animation = new URL(url).pathname.startsWith('/tweet_video/');
  const preview = downloadPath(id, url) + '&preview=1';
  const name = 'x-' + id + '-' + (index + 1);
  const [fallback, setFallback] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [gif, setGif] = useState('');
  const job = useRef<Worker | null>(null);
  const generated = useRef('');
  const downloadRequested = useRef(false);

  useEffect(() => () => {
    job.current?.terminate();
    if (generated.current) URL.revokeObjectURL(generated.current);
  }, []);

  function stop() {
    job.current?.terminate();
    job.current = null;
    setStatus('');
  }

  function convert(download: boolean) {
    if (generated.current) return;
    if (download) downloadRequested.current = true;
    if (job.current) return;
    setError('');
    setStatus('Loading post video…');
    const worker = new Worker('/x-gif-worker.js');
    job.current = worker;
    worker.onerror = () => {
      stop();
      setError('Could not load the GIF encoder. Try again or download the MP4.');
    };
    worker.onmessage = ({ data }) => {
      if (job.current !== worker) return;
      if (data.status) return setStatus(data.status);
      stop();
      if (data.error) return setError(data.error);
      const href = URL.createObjectURL(new Blob([data.bytes], { type: 'image/gif' }));
      generated.current = href;
      setGif(href);
      if (downloadRequested.current) {
        const anchor = document.createElement('a');
        anchor.href = href;
        anchor.download = name + '.gif';
        anchor.click();
      }
    };
    worker.postMessage(preview);
  }

  return (
    <article className="mt-6 border-t border-zinc-200 pt-5 dark:border-zinc-700">
      {!fallback ? (
        <video src={preview} aria-label={'Attachment ' + (index + 1)}
          className="max-h-80 w-full rounded-xl bg-black" controls playsInline
          muted={animation} loop={animation} autoPlay={animation} preload="metadata"
          onError={() => { setFallback(true); convert(false); }} />
      ) : gif ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={gif} alt="Animated preview of the X post" className="mx-auto max-h-80 rounded-xl" />
      ) : <p className="text-sm">MP4 preview unavailable in this browser. Use the GIF preview or download the original.</p>}
      {status && <div role="status" className="mt-3 flex justify-between text-sm">{status}
        <button onClick={stop} className="underline">Cancel</button>
      </div>}
      {error && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a className={primary} download={name + '.mp4'} href={downloadPath(id, url)}>
          <Download size={16} />Download MP4
        </a>
        {gif ? <a className={primary} download={name + '.gif'} href={gif}><Download size={16} />Download GIF</a> :
          <button className={primary} disabled={!!status} onClick={() => convert(true)}><Download size={16} />Download GIF</button>}
        <a className="text-sm underline sm:ml-auto" href={url} target="_blank" rel="noreferrer">Open original</a>
      </div>
      <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">GIF saves the first 30 seconds without sound, up to 480 px. Source limit 32 MB.</p>
    </article>
  );
}
export default function Downloader() {
  const [link, setLink] = useState('');
  const [results, setResults] = useState<{ id: string, urls: string[] }>();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  function cancel() {
    active.current?.abort();
    setBusy('');
    setError('');
  }

  async function run(message: string, task: (signal: AbortSignal) => Promise<void>) {
    cancel();
    const controller = new AbortController();
    active.current = controller;
    setBusy(message);
    try {
      await task(controller.signal);
    } catch (e) {
      if (!controller.signal.aborted) {
        setError(e instanceof Error && !(e instanceof TypeError) && !(e instanceof DOMException)
          ? e.message : 'Connection failed. Try again or open the MP4 directly if available.');
      }
    } finally {
      if (active.current === controller) {
        active.current = null;
        if (!controller.signal.aborted) setBusy('');
      }
    }
  }

  function lookup() {
    setResults(undefined);
    void run('Finding media…', async signal => {
      const { id, endpoint } = parsePost(link);
      for (const path of ['/api/x-media?id=' + id, endpoint]) {
        try {
          const response = await fetch(path, {
            signal: AbortSignal.any([signal, AbortSignal.timeout(path === endpoint ? 6000 : 30000)]),
            credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
          });
          if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
            await response.body?.cancel();
            continue;
          }
          const urls = getVideos(await response.json(), id);
          signal.throwIfAborted();
          setResults({ id, urls });
          return;
        } catch (error) {
          signal.throwIfAborted();
          if (path === endpoint && error instanceof Error && error.name === 'Error') throw error;
        }
      }
      throw new Error('Lookup unavailable. Check that the post is public and contains a video or GIF, then try again.');
    });
  }

  return (
    <section className="my-7 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7 dark:border-zinc-800 dark:bg-zinc-900">
      <form onSubmit={event => { event.preventDefault(); lookup(); }}>
        <label htmlFor="post" className="text-sm font-semibold">Post link</label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-zinc-300 px-4 focus-within:ring-2 focus-within:ring-sky-500 dark:border-zinc-600">
            <Link2 size={18} className="shrink-0 text-zinc-500" />
            <input id="post" inputMode="url" autoComplete="off" spellCheck={false} required
              placeholder="https://x.com/user/status/…" value={link}
              onChange={event => { cancel(); setResults(undefined); setLink(event.target.value); }}
              className="min-w-0 flex-1 bg-transparent py-3 outline-none" />
          </div>
          <button disabled={!!busy} className={primary}><Search size={17} />Find media</button>
        </div>
        <p className="mt-3 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
          Toolioz checks X’s public embed data, then FxTwitter or vxTwitter if needed. Save the original MP4 or create a looping GIF from the post.
        </p>
      </form>
      <div role="status" className="text-sm font-medium">
        {busy && <div className="mt-4 flex justify-between">{busy}<button onClick={cancel} className="underline">Cancel</button></div>}
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-300">{error}</p>}
      {results?.urls.map((url, i) => (
        <Attachment key={url} id={results.id} url={url} index={i} />
      ))}
    </section>
  );
}

