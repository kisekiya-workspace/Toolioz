import { compressPdf, type PdfCompressionProfile, type PdfCompressionResult } from './compress-pdf';

export type CompressionMessage =
  | { progress: number }
  | { result: PdfCompressionResult }
  | { error: string };

self.onmessage = async ({ data }: MessageEvent<{ file: File; profile: PdfCompressionProfile }>) => {
  const send = (message: CompressionMessage) => self.postMessage(message);
  try {
    const result = await compressPdf(data.file, data.profile, (progress) => send({ progress }));
    send({ result });
  } catch (error) {
    send({ error: error instanceof Error ? error.message : 'This PDF could not be compressed.' });
  }
};
