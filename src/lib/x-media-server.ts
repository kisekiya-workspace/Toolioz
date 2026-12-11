import { getVideos } from '../app/tools/x-video-downloader/media';

export async function resolvePost(id: string, signal: AbortSignal) {
  const requests = new AbortController();
  const timeout = AbortSignal.timeout(12000);
  const lookup = async (host: string) => {
    const response = await fetch('https://' + host + '/i/status/' + id, {
      redirect: 'error', signal: AbortSignal.any([signal, requests.signal, timeout]),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
      await response.body?.cancel();
      throw new Error('Provider unavailable');
    }
    const data = await response.json();
    const post = data.tweet;
    return getVideos(post ? { tweetID: post.id, media_extended: post.media?.videos ?? [] } : data, id);
  };
  try {
    const urls = await Promise.any(['api.fxtwitter.com', 'api.vxtwitter.com'].map(lookup));
    return Response.json({ tweetID: id, media_extended: urls.map(url => ({ url })) });
  } catch {
    signal.throwIfAborted();
    return new Response('No public video available', { status: 404 });
  } finally {
    requests.abort();
  }
}
export async function handleMedia(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') ?? '';
  if (request.method !== 'GET' || !/^[1-9]\d{0,19}$/.test(id)) return new Response(null, { status: 400 });
  const media = url.searchParams.get('media');
  if (!media) return resolvePost(id, request.signal);
  // Only stream public MP4 paths on X's video CDN. Never forward cookies or follow redirects.
  const source = URL.canParse(media) ? new URL(media) : null;
  if (!source || source.origin !== 'https://video.twimg.com' || source.username || source.password ||
      !/^\/(?:tweet_video|ext_tw_video|amplify_video|video)\/[\w./-]+\.mp4$/i.test(source.pathname)) {
    return new Response(null, { status: 400 });
  }
  try {
    const inline = url.searchParams.get('preview') === '1';
    const range = request.headers.get('range');
    const headers = new Headers();
    if (inline && range && /^bytes=(?:\d+-\d*|-\d+)$/.test(range)) headers.set('Range', range);
    const upstream = await fetch(source, { redirect: 'error', signal: request.signal, headers });
    if (upstream.status === 416) {
      await upstream.body?.cancel();
      const size = upstream.headers.get('content-range');
      return new Response(null, { status: 416, headers: size ? { 'Content-Range': size } : {} });
    }
    if (![200, 206].includes(upstream.status) || !upstream.headers.get('content-type')?.startsWith('video/mp4')) {
      await upstream.body?.cancel();
      return new Response(null, { status: 502 });
    }
    const output = new Headers({
      'Content-Type': 'video/mp4',
      'Content-Disposition': inline ? 'inline' : 'attachment; filename="x-' + id + '.mp4"',
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'same-origin',
    });
    const length = upstream.headers.get('content-length');
    if (length && !upstream.headers.has('content-encoding')) output.set('Content-Length', length);
    for (const key of ['accept-ranges', 'content-range']) {
      const value = upstream.headers.get(key);
      if (value) output.set(key, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: output });
  } catch {
    return new Response(null, { status: 502 });
  }
}

