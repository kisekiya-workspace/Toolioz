import type { NextApiRequest, NextApiResponse } from 'next';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { handleMedia } from '../../lib/x-media-server';

// Next dev adapter. Cloudflare serves the same handler alongside the static export.
export const config = { api: { responseLimit: false } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const controller = new AbortController();
  res.once('close', () => controller.abort());
  try {
    const result = await handleMedia(new Request(new URL(req.url!, 'http://localhost'), {
      method: req.method, signal: controller.signal,
      headers: req.headers.range ? { Range: req.headers.range } : {},
    }));
    res.statusCode = result.status;
    result.headers.forEach((value, name) => res.setHeader(name, value));
    if (!result.body) return res.end();
    await pipeline(Readable.fromWeb(result.body as import('node:stream/web').ReadableStream), res);
  } catch (error) {
    if (!controller.signal.aborted) throw error;
  }
}
