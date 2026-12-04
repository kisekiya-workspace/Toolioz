'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, AudioLines, Download, LockKeyhole, X } from 'lucide-react';
import type { AudioTool } from '@/lib/audio-tool-catalog';
import type { AudioFormat, AudioResult } from '@/lib/audio-processing';
import { fieldClass, primaryButtonClass, secondaryButtonClass, ToolWorkbench } from './ToolWorkbench';
import { useSiteLocale } from '@/components/layout/SiteLocale';

const INPUT_LIMIT = 80 * 1024 * 1024;
const TRACK_LIMIT = 12;
const FORMAT_NAMES: Record<AudioFormat, string> = {
  wav: 'WAV · 24-bit PCM',
  mp3: 'MP3',
  m4a: 'M4A · AAC',
  aac: 'AAC · ADTS',
  ogg: 'Ogg · Opus',
};
const ACTIONS: Record<AudioTool['mode'], string> = {
  'audio-converter': 'Convert audio',
  'compress-audio': 'Compress audio',
  'trim-audio': 'Export clip',
  'join-audio': 'Join audio files',
  'normalize-audio': 'Normalize audio',
};

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

function durationLabel(seconds: number) {
  const hundredths = Math.round(seconds * 100);
  return `${Math.floor(hundredths / 6000)}:${((hundredths % 6000) / 100).toFixed(2).padStart(5, '0')}`;
}

export default function AudioWorkbench({ tool }: { tool: AudioTool }) {
  const { text } = useSiteLocale();
  const mode = tool.mode;
  const trim = mode === 'trim-audio';
  const join = mode === 'join-audio';
  const compress = mode === 'compress-audio';
  const normalize = mode === 'normalize-audio';
  const convert = mode === 'audio-converter';
  const [files, setFiles] = useState<File[]>([]);
  const [originalUrl, setOriginalUrl] = useState('');
  const [format, setFormat] = useState<AudioFormat>(compress || convert ? 'mp3' : 'wav');
  const [bitrate, setBitrate] = useState(192);
  const [target, setTarget] = useState(-1);
  const [start, setStart] = useState('0');
  const [end, setEnd] = useState('');
  const [wave, setWave] = useState<{ peaks: number[]; duration: number }>();
  const [stage, setStage] = useState<'inspect' | 'export'>();
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<(AudioResult & { url: string })>();
  const [previewError, setPreviewError] = useState(false);
  const job = useRef<AbortController | null>(null);
  const prepared = useRef<AudioBuffer | undefined>(undefined);
  const resultUrl = result?.url;

  useEffect(() => () => { job.current?.abort(); }, []);
  useEffect(() => () => { if (originalUrl) URL.revokeObjectURL(originalUrl); }, [originalUrl]);
  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);

  function cancel() {
    job.current?.abort();
    job.current = null;
    setStage(undefined);
  }

  function clearOutput() {
    setResult(undefined);
    setError('');
    setPreviewError(false);
  }

  async function selectFiles(incoming: File[]) {
    if (!incoming.length || job.current) return;
    clearOutput();
    const selected = join ? [...files, ...incoming] : incoming.slice(0, 1);
    if (selected.length > TRACK_LIMIT || selected.reduce((size, file) => size + file.size, 0) > INPUT_LIMIT) {
      setError('Choose up to 12 files totaling 80 MiB or less.');
      return;
    }
    if (selected.some((file) => file.size === 0)) {
      setError('An empty file was selected. Choose an audio file with content.');
      return;
    }
    if (selected.some((file) => /\.m3u8?$/i.test(file.name) || /mpegurl/i.test(file.type))) {
      setError('Choose audio files instead of streaming playlists.');
      return;
    }
    setFiles(selected);
    setOriginalUrl(join ? '' : URL.createObjectURL(selected[0]));
    prepared.current = undefined;
    setWave(undefined);
    setStart('0');
    setEnd('');
    if (!trim) return;

    const current = new AbortController();
    job.current = current;
    setStage('inspect');
    setProgress(0);
    try {
      const { decodeLocalAudio, waveformPeaks } = await import('@/lib/audio-processing');
      current.signal.throwIfAborted();
      const audio = await decodeLocalAudio(selected[0], current.signal);
      prepared.current = audio;
      setWave({ duration: audio.duration, peaks: waveformPeaks(audio) });
    } catch (cause) {
      if (!current.signal.aborted) setError(cause instanceof Error ? cause.message : 'This audio could not be opened.');
    } finally {
      if (job.current === current) {
        job.current = null;
        setStage(undefined);
      }
    }
  }

  function moveFile(index: number, direction: number) {
    const next = [...files];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    setFiles(next);
    clearOutput();
  }

  async function exportAudio() {
    if (job.current || files.length < (join ? 2 : 1) || (trim && !prepared.current)) return;
    clearOutput();
    const current = new AbortController();
    job.current = current;
    setStage('export');
    setProgress(0);
    try {
      const { processAudio } = await import('@/lib/audio-processing');
      current.signal.throwIfAborted();
      const output = await processAudio(files, {
        mode, format, bitrate, peakDb: target,
        start: Number(start), end: end === '' ? undefined : Number(end),
      }, current.signal, setProgress, prepared.current);
      if (!current.signal.aborted) setResult({ ...output, url: URL.createObjectURL(output.blob) });
    } catch (cause) {
      if (!current.signal.aborted) setError(cause instanceof Error ? cause.message : 'This audio could not be exported.');
    } finally {
      if (job.current === current) {
        job.current = null;
        setStage(undefined);
      }
    }
  }

  const busy = !!stage;
  const originalSize = files.reduce((size, file) => size + file.size, 0);
  const bitrateChoices = format === 'ogg' ? [64, 96, 128, 192, 256] : [64, 96, 128, 192, 256, 320];
  const decodeError = /^Could not decode “([\s\S]*)”\. Try a playable MP3 or WAV file\.$/.exec(error);
  const errorMessage = decodeError
    ? text('Could not decode “{file}”. Try a playable MP3 or WAV file.').replace('{file}', () => decodeError[1])
    : text(error);

  return (
    <ToolWorkbench tool={tool}>
      <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/35 sm:p-6">
        <input id="audio-file-input" type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.opus,.flac,.aif,.aiff,.webm" multiple={join} disabled={busy}
          className="peer sr-only"
          onChange={(event) => {
            const chosen = Array.from(event.currentTarget.files ?? []);
            event.currentTarget.value = '';
            void selectFiles(chosen);
          }} />
        <label htmlFor="audio-file-input" className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm font-semibold peer-focus-visible:ring-2 peer-focus-visible:ring-teal-600 peer-disabled:cursor-not-allowed peer-disabled:opacity-60 dark:border-teal-800 dark:bg-zinc-900">
          <AudioLines size={20} className="text-teal-700 dark:text-teal-400" aria-hidden="true" />
          {text(join ? 'Add audio files' : files.length ? 'Change audio file' : 'Choose an audio file')}
        </label>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
          <LockKeyhole size={13} aria-hidden="true" /> {text('Processed on this device')} · {text(join ? 'Up to 12 files, 80 MiB total' : 'Up to 80 MiB')}
        </p>
      </div>

      {join && files.length > 0 && <ol aria-label={text('Audio playback order')} className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {files.map((file, index) => (
          <li key={index} className="flex flex-wrap items-center gap-2 p-3">
            <span className="min-w-0 flex-1 break-all text-sm"><span className="mr-2 font-mono text-zinc-500">{index + 1}.</span>{file.name}</span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{fileSize(file.size)}</span>
            <button type="button" aria-label={text('Move {file} up').replace('{file}', () => file.name)} disabled={busy || index === 0} onClick={() => moveFile(index, -1)} className={secondaryButtonClass}><ArrowUp size={15} /></button>
            <button type="button" aria-label={text('Move {file} down').replace('{file}', () => file.name)} disabled={busy || index === files.length - 1} onClick={() => moveFile(index, 1)} className={secondaryButtonClass}><ArrowDown size={15} /></button>
            <button type="button" aria-label={text('Remove {file}').replace('{file}', () => file.name)} disabled={busy} onClick={() => { setFiles(files.filter((_, item) => item !== index)); clearOutput(); }} className={secondaryButtonClass}><X size={15} /></button>
          </li>
        ))}
      </ol>}

      {originalUrl && <div className="space-y-2">
        <p className="break-all text-sm font-medium">{files[0].name} <span className="ml-1 font-normal text-zinc-500 dark:text-zinc-400">{fileSize(originalSize)}</span></p>
        <audio aria-label={text('Original audio preview')} controls preload="metadata" src={originalUrl} className="w-full" />
      </div>}

      {trim && wave && <div className="space-y-3">
        <div dir="ltr" aria-hidden="true" className="flex h-20 items-center gap-px overflow-hidden rounded-xl bg-zinc-950 px-3">
          {wave.peaks.map((peak, index) => {
            const position = (index + 0.5) * wave.duration / wave.peaks.length;
            const active = position >= Number(start) && position <= (end === '' ? wave.duration : Number(end));
            return <span key={index} className={`min-w-0 flex-1 rounded-full ${active ? 'bg-teal-400' : 'bg-zinc-600'}`} style={{ height: `${Math.max(3, Math.min(100, 100 * peak))}%` }} />;
          })}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 text-sm font-medium">{text('Start (seconds)')}
            <input className={fieldClass} type="number" min={0} max={wave.duration} step="any" disabled={busy} value={start} onChange={(event) => { setStart(event.target.value); clearOutput(); }} />
          </label>
          <label className="space-y-1 text-sm font-medium">{text('End (seconds)')}
            <input className={fieldClass} type="number" min={0} max={wave.duration} step="any" disabled={busy} value={end} placeholder={wave.duration.toFixed(3)} onChange={(event) => { setEnd(event.target.value); clearOutput(); }} />
          </label>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">{text('Duration {time}. Leave the end blank to keep the rest of the track.').replace('{time}', durationLabel(wave.duration))}</p>
      </div>}

      <div className="grid gap-3 sm:grid-cols-2">
        {!compress && <label className="space-y-1 text-sm font-medium">{text('Output format')}
          <select className={fieldClass} disabled={busy} value={format} onChange={(event) => {
            const next = event.target.value as AudioFormat;
            setFormat(next);
            if (next === 'ogg' && bitrate > 256) setBitrate(192);
            clearOutput();
          }}>
            {(convert ? ['mp3', 'wav', 'm4a', 'aac', 'ogg'] as const : ['wav', 'mp3'] as const).map((choice) => <option key={choice} value={choice}>{FORMAT_NAMES[choice]}</option>)}
          </select>
        </label>}
        {format !== 'wav' && <label className="space-y-1 text-sm font-medium">{text('Bitrate')}
          <select className={fieldClass} disabled={busy} value={bitrate} onChange={(event) => { setBitrate(Number(event.target.value)); clearOutput(); }}>
            {bitrateChoices.map((value) => <option key={value} value={value}>{value} kbps{value === 192 ? ` · ${text('higher quality')}` : value === 128 ? ` · ${text('smaller file')}` : ''}</option>)}
          </select>
        </label>}
        {normalize && <label className="space-y-1 text-sm font-medium">{text('Target peak level')}
          <select className={fieldClass} disabled={busy} value={target} onChange={(event) => { setTarget(Number(event.target.value)); clearOutput(); }}>
            {[-1, -2, -3, -6].map((value) => <option value={value} key={value}>{value} dBFS</option>)}
          </select>
        </label>}
      </div>
      {join && <p className="text-xs text-zinc-600 dark:text-zinc-400">{text('Clips play in list order. The output is stereo at 48 kHz. Mono clips play on both channels.')}</p>}
      {normalize && <p className="text-xs text-zinc-600 dark:text-zinc-400">{text('This adjusts sample peaks. Quiet and loud parts keep their relative levels.')}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={primaryButtonClass} disabled={busy || files.length < (join ? 2 : 1) || (trim && !wave)} onClick={exportAudio}>
          {text(stage === 'inspect' ? 'Reading audio…' : busy ? 'Exporting…' : ACTIONS[mode])}
        </button>
        {busy && <>
          <progress aria-label={text('Audio processing progress')} max={1} value={progress || undefined} className="w-28 accent-teal-600" />
          <button type="button" className={secondaryButtonClass} onClick={cancel}>{text('Cancel')}</button>
        </>}
      </div>

      {error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{errorMessage}</p>}
      {result && <div className="space-y-3 rounded-2xl border border-teal-200 p-4 dark:border-teal-900 sm:p-5">
        <p role="status" className="font-semibold">
          {result.unchanged ? text('No smaller MP3 found. Your original is ready to download.')
            : compress ? text('Saved {percent}%').replace('{percent}', ((1 - result.blob.size / originalSize) * 100).toFixed(1)) : text('Audio ready')}
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {compress ? `${fileSize(originalSize)} → ${fileSize(result.blob.size)}` : `${fileSize(result.blob.size)} · ${durationLabel(result.duration)}`}
          {result.gainDb !== undefined && ` · ${text('{gain} dB gain').replace('{gain}', `${result.gainDb >= 0 ? '+' : ''}${result.gainDb.toFixed(1)}`)}`}
        </p>
        {previewError
          ? <p className="text-xs text-zinc-600 dark:text-zinc-400">{text('This browser could not play the preview. The file is available to download.')}</p>
          : <audio aria-label={text('Result audio preview')} controls preload="metadata" src={result.url} onError={() => setPreviewError(true)} className="w-full" />}
        <a href={result.url} download={result.name} className={secondaryButtonClass}>
          <Download size={16} aria-hidden="true" /> {text(result.unchanged ? 'Download original audio' : 'Download audio')}
        </a>
      </div>}
    </ToolWorkbench>
  );
}
