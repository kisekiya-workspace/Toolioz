import {
  AdtsOutputFormat, ALL_FORMATS, AudioBufferSource, BlobSource, BufferTarget, HLS, Input,
  Mp3OutputFormat, Mp4OutputFormat, OggOutputFormat, Output, WavOutputFormat, canEncodeAudio,
  type AudioCodec,
} from 'mediabunny';
import type { AudioToolMode } from './audio-tool-catalog';

export const AUDIO_FILE_LIMIT = 80 * 1024 * 1024;
export const AUDIO_TRACK_LIMIT = 12;
const SAMPLE_LIMIT = 24 * 1024 * 1024;
const DEFAULT_RATE = 48_000;
const WAV_RATES = [8_000, 11_025, 12_000, 16_000, 22_050, 24_000, 32_000, 44_100, 48_000, 88_200, 96_000];
const MP3_RATES = [32_000, 44_100, 48_000];
const LOCAL_FORMATS = ALL_FORMATS.filter((format) => format !== HLS);

export type AudioFormat = 'mp3' | 'wav' | 'm4a' | 'aac' | 'ogg';
export type AudioOptions = {
  mode: AudioToolMode;
  format: AudioFormat;
  bitrate: number;
  start: number;
  end?: number;
  peakDb: number;
};
export type AudioResult = {
  blob: Blob;
  name: string;
  duration: number;
  sampleRate: number;
  unchanged: boolean;
  gainDb?: number;
};

const formats = {
  mp3: { codec: 'mp3', format: Mp3OutputFormat, mime: 'audio/mpeg' },
  wav: { codec: 'pcm-s24', format: WavOutputFormat, mime: 'audio/wav' },
  m4a: { codec: 'aac', format: Mp4OutputFormat, mime: 'audio/mp4' },
  aac: { codec: 'aac', format: AdtsOutputFormat, mime: 'audio/aac' },
  ogg: { codec: 'opus', format: OggOutputFormat, mime: 'audio/ogg' },
} satisfies Record<AudioFormat, { codec: AudioCodec; format: new () => Mp3OutputFormat | WavOutputFormat | Mp4OutputFormat | AdtsOutputFormat | OggOutputFormat; mime: string }>;

let mp3Encoder: Promise<void> | undefined;
let aacEncoder: Promise<void> | undefined;

async function ensureEncoder(codec: AudioCodec, sampleRate: number, numberOfChannels: number, bitrate: number) {
  const config = { sampleRate, numberOfChannels, bitrate };
  if (await canEncodeAudio(codec, config)) return;
  if (codec === 'mp3') {
    await (mp3Encoder ??= import('@mediabunny/mp3-encoder').then(({ registerMp3Encoder }) => registerMp3Encoder()));
  } else if (codec === 'aac') {
    await (aacEncoder ??= import('@mediabunny/aac-encoder').then(({ registerAacEncoder }) => registerAacEncoder()));
  }
  if (!(await canEncodeAudio(codec, config))) {
    throw new Error('This browser cannot encode the selected format. Try MP3 or WAV.');
  }
}

export function validateAudioFiles(files: File[], join: boolean) {
  if (files.length < (join ? 2 : 1)) throw new Error(join ? 'Choose at least two audio files.' : 'Choose an audio file.');
  if (files.length > (join ? AUDIO_TRACK_LIMIT : 1)) {
    throw new Error(join ? `Choose up to ${AUDIO_TRACK_LIMIT} audio files.` : 'Choose one audio file.');
  }
  if (files.some((file) => file.size === 0)) throw new Error('Remove any empty audio files and try again.');
  if (files.reduce((total, file) => total + file.size, 0) > AUDIO_FILE_LIMIT) {
    throw new Error('Choose audio files totaling up to 80 MiB.');
  }
}

export async function decodeLocalAudio(file: File, signal: AbortSignal, output?: AudioFormat | number) {
  const input = new Input({ formats: LOCAL_FORMATS, source: new BlobSource(file) });
  const fixedRate = typeof output === 'number' ? output : output === 'ogg' ? DEFAULT_RATE : undefined;
  const acceptedRates = output === 'mp3' ? MP3_RATES : WAV_RATES;
  let metadata: [number, number, number | null] | undefined;
  try {
    const track = await input.getPrimaryAudioTrack();
    if (track) {
      metadata = await Promise.all([
        track.getSampleRate(), track.getNumberOfChannels(), track.getDurationFromMetadata(),
      ]);
    }
  } catch {
    // Some files can be decoded by the browser even if their metadata is unavailable.
  } finally {
    input.dispose();
  }
  signal.throwIfAborted();
  const [sourceRate, channels, duration] = metadata ?? [DEFAULT_RATE, 2, null];
  const rate = fixedRate ?? (acceptedRates.includes(sourceRate) ? sourceRate : DEFAULT_RATE);
  if (channels > 2) throw new Error('Choose a mono or stereo audio file.');
  if (duration && duration * rate * channels > SAMPLE_LIMIT) {
    throw new Error('This recording is too long for in-memory editing. Choose a shorter recording.');
  }
  if (typeof OfflineAudioContext === 'undefined') throw new Error('Audio decoding is unavailable in this browser.');

  const context = new OfflineAudioContext(1, 1, rate);
  let decoded: AudioBuffer;
  try {
    decoded = await context.decodeAudioData(await file.arrayBuffer());
  } catch {
    throw new Error(`Could not decode “${file.name}”. Try a playable MP3 or WAV file.`);
  }
  signal.throwIfAborted();
  if (decoded.numberOfChannels > 2) throw new Error('Choose a mono or stereo audio file.');
  if (decoded.length * decoded.numberOfChannels > SAMPLE_LIMIT) {
    throw new Error('This recording is too long for in-memory editing. Choose a shorter recording.');
  }
  return decoded;
}

export function waveformPeaks(audio: AudioBuffer, bars = 112) {
  const channels = Array.from({ length: audio.numberOfChannels }, (_, index) => audio.getChannelData(index));
  return Array.from({ length: bars }, (_, bar) => {
    const from = Math.floor(bar * audio.length / bars);
    const until = Math.max(from + 1, Math.floor((bar + 1) * audio.length / bars));
    const stride = Math.max(1, Math.floor((until - from) / 512));
    let peak = 0;
    for (const samples of channels) {
      for (let frame = from; frame < until; frame += stride) peak = Math.max(peak, Math.abs(samples[frame]));
    }
    return peak;
  });
}

function getPeakGain(audio: AudioBuffer, target: number) {
  let peak = 0;
  for (let channel = 0; channel < audio.numberOfChannels; channel++) {
    for (const value of audio.getChannelData(channel)) peak = Math.max(peak, Math.abs(value));
  }
  return peak > 0 ? (10 ** (target / 20)) / peak : 1;
}

const suffixes: Record<AudioToolMode, string> = {
  'audio-converter': 'converted', 'compress-audio': 'compressed', 'trim-audio': 'trimmed',
  'join-audio': 'joined', 'normalize-audio': 'normalized',
};

export async function processAudio(
  files: File[], options: AudioOptions, signal: AbortSignal, report: (fraction: number) => void, prepared?: AudioBuffer,
): Promise<AudioResult> {
  const join = options.mode === 'join-audio';
  validateAudioFiles(files, join);
  const { codec, format, mime } = formats[options.format];
  const canReuse = prepared && (options.format !== 'mp3' || MP3_RATES.includes(prepared.sampleRate));
  const first = canReuse ? prepared : await decodeLocalAudio(files[0], signal, join ? DEFAULT_RATE : options.format);
  const sampleRate = first.sampleRate;
  const channels = join ? 2 : first.numberOfChannels;
  const bitrate = options.bitrate * 1000;
  await ensureEncoder(codec, sampleRate, channels, bitrate);
  signal.throwIfAborted();

  const from = options.mode === 'trim-audio' ? Math.round(options.start * sampleRate) : 0;
  const end = options.mode === 'trim-audio' ? options.end ?? first.duration : first.duration;
  const until = Math.min(first.length, Math.round(end * sampleRate));
  if (!Number.isFinite(from) || !Number.isFinite(until) || from < 0 || from >= until || end > first.duration + 0.001) {
    throw new Error('Set an end time after the start and within the recording.');
  }

  const gain = options.mode === 'normalize-audio' ? getPeakGain(first, options.peakDb) : 1;
  const target = new BufferTarget();
  const output = new Output({ format: new format(), target });
  const source = new AudioBufferSource(codec === 'pcm-s24' ? { codec } : { codec, bitrate });
  output.addAudioTrack(source);

  let frames = 0;
  const abort = () => { void output.cancel().catch(() => undefined); };
  signal.addEventListener('abort', abort, { once: true });
  try {
    await output.start();
    for (const [index, file] of files.entries()) {
      const audio = index === 0 ? first : await decodeLocalAudio(file, signal, sampleRate);
      const start = index === 0 ? from : 0;
      const limit = index === 0 ? until : audio.length;
      if ((frames + limit - start) * channels > SAMPLE_LIMIT) {
        throw new Error('The combined audio is too long. Remove a clip or use shorter recordings.');
      }

      const channelData = Array.from({ length: channels }, (_, channel) => audio.getChannelData(Math.min(channel, audio.numberOfChannels - 1)));
      const blockFrames = 16_384;
      for (let offset = start; offset < limit; offset += blockFrames) {
        signal.throwIfAborted();
        const length = Math.min(blockFrames, limit - offset);
        const block = new AudioBuffer({ length, sampleRate, numberOfChannels: channels });
        for (let channel = 0; channel < channels; channel++) {
          const samples = block.getChannelData(channel);
          samples.set(channelData[channel].subarray(offset, offset + length));
          if (gain !== 1) {
            for (let i = 0; i < samples.length; i++) samples[i] *= gain;
          }
        }
        await source.add(block);
        if ((offset - start) % (blockFrames * 4) === 0) {
          report(0.1 + 0.85 * (index + (offset - start + length) / (limit - start)) / files.length);
          await new Promise<void>((resolve) => setTimeout(resolve, 0));
        }
      }
      frames += limit - start;
    }
    source.close();
    await output.finalize();
    signal.throwIfAborted();
    if (!target.buffer?.byteLength) throw new Error('The encoder returned no audio.');

    const unchanged = options.mode === 'compress-audio' && target.buffer.byteLength >= files[0].size;
    const stem = files[0].name.replace(/\.[^.]+$/, '') || 'audio';
    const name = join ? `joined-audio.${options.format}` : `${stem}-${suffixes[options.mode]}.${options.format}`;
    return {
      blob: unchanged ? files[0] : new Blob([target.buffer], { type: mime }),
      name: unchanged ? files[0].name : name,
      duration: frames / sampleRate, sampleRate, unchanged,
      gainDb: options.mode === 'normalize-audio' ? 20 * Math.log10(gain) : undefined,
    };
  } catch (cause) {
    await output.cancel().catch(() => undefined);
    throw cause;
  } finally {
    signal.removeEventListener('abort', abort);
  }
}
