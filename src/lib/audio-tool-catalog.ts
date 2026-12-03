import type { NewToolDefinition } from './new-tool-catalog';

export type AudioToolMode = 'audio-converter' | 'compress-audio' | 'trim-audio' | 'join-audio' | 'normalize-audio';

export type AudioTool = NewToolDefinition & { group: 'audio'; mode: AudioToolMode };

export const AUDIO_TOOLS: AudioTool[] = [
  { slug: 'audio-converter', path: '/audiotools/audio-converter', title: 'Audio Converter', shortTitle: 'Audio Converter', description: 'Convert audio to MP3, WAV, AAC, M4A, or Ogg in your browser.', keywords: ['audio converter', 'convert audio to mp3', 'convert audio to WAV'], group: 'audio', mode: 'audio-converter' },
  { slug: 'compress-audio', path: '/audiotools/compress-audio', title: 'Compress Audio', shortTitle: 'Compress Audio', description: 'Shrink an audio file to MP3 with a choice of bitrates and a before-and-after size check.', keywords: ['compress audio', 'reduce MP3 size', 'audio compressor'], group: 'audio', mode: 'compress-audio' },
  { slug: 'trim-audio', path: '/audiotools/trim-audio', title: 'Trim Audio', shortTitle: 'Trim Audio', description: 'Select a time range, check it against the waveform, and save the clip.', keywords: ['trim audio', 'audio cutter', 'cut MP3'], group: 'audio', mode: 'trim-audio' },
  { slug: 'join-audio', path: '/audiotools/join-audio', title: 'Join Audio Files', shortTitle: 'Join Audio', description: 'Arrange clips and combine them into a single audio file in the chosen order.', keywords: ['join audio files', 'merge audio', 'combine audio clips'], group: 'audio', mode: 'join-audio' },
  { slug: 'normalize-audio', path: '/audiotools/normalize-audio', title: 'Normalize Audio Peak Level', shortTitle: 'Normalize Audio', description: 'Adjust the whole track to a chosen peak level with headroom below clipping.', keywords: ['normalize audio', 'peak normalization', 'adjust audio volume'], group: 'audio', mode: 'normalize-audio' },
];
