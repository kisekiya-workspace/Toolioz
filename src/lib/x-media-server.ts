import { getVideos } from '../app/tools/x-video-downloader/media';

type Variant = { content_type?: string; bitrate?: number; url?: string };
type Attachment = { video_info?: { variants?: Variant[] } };

function bestMp4(media: Attachment) {
  return media?.video_info?.variants?.filter(item => item.content_type === 'video/mp4' && item.url)
    .sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0))[0];
}

export async function resolvePost(id: string, signal: AbortSignal) {
  const requests = new AbortController();
  const timeout = AbortSignal.timeout(12000);
  const lookup = async (endpoint: string) => {
    const response = await fetch(endpoint, {
      // Workers support manual redirects. Reject 3xx below without following them.
      redirect: 'manual', signal: AbortSignal.any([signal, requests.signal, timeout, AbortSignal.timeout(5500)]),
      headers: { Accept: 'application/json', 'User-Agent': 'Toolioz/1.0 (+https://toolioz.com)' },
    });
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
      await response.body?.cancel();
      throw new Error('Provider unavailable');
    }
    const data = await response.json();
    if (data.id_str === id && Array.isArray(data.mediaDetails)) {
      return getVideos({ tweetID: id, media_extended: data.mediaDetails.map(bestMp4) }, id);
    }
    const post = data.tweet;
    return getVideos(post ? { tweetID: post.id, media_extended: post.media?.videos ?? [] } : data, id);
  };
  try {
    // X public embed token, using the same calculation as vercel/react-tweet.
    const token = ((Number(id) / 1e15) * Math.PI).toString(6).replace(/(0+|\.)/g, '');
    const urls = await lookup('https://cdn.syndication.twimg.com/tweet-result?id=' + id + '&lang=en&token=' + token)
      .catch(() => {
        signal.throwIfAborted();
        return Promise.any(['api.fxtwitter.com', 'api.vxtwitter.com'].map(host =>
          lookup('https://' + host + '/i/status/' + id)));
      });
    return Response.json({ tweetID: id, media_extended: urls.map(url => ({ url })) });
  } catch {
    signal.throwIfAborted();
    return new Response('Could not resolve public media', { status: 502 });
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
    const upstream = await fetch(source, { redirect: 'manual', signal: request.signal, headers });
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

