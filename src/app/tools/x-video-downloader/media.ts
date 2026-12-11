export function parsePost(input: string) {
  const match = input.trim().match(/(?:^|[\s[(<])(?:https?:\/\/)?(?:(?:www|mobile|m)\.)?(?:x|twitter)\.com\/([a-z0-9_]{1,15}|i\/web)\/status(?:es)?\/([1-9]\d{0,19})(?:\/(?:video|photo)\/\d+)?\/?(?=$|[\s?#\])>.,!])/i);
  if (!match) throw new Error('Paste a post link like https://x.com/name/status/123456789.');
  const [, user, id] = match;
  return { id, endpoint: 'https://api.vxtwitter.com/' + (user.includes('/') ? 'i' : user) + '/status/' + id };
}

export function getVideos(data: unknown, id: string) {
  if (!data || typeof data !== 'object' || !('tweetID' in data) || data.tweetID !== id ||
      !('media_extended' in data) || !Array.isArray(data.media_extended)) {
    throw new Error('Could not read this post. Check that it is public and try again.');
  }
  const videos = new Set<string>();
  for (const media of data.media_extended) {
    if (typeof media?.url !== 'string') continue;
    try {
      const url = new URL(media.url);
      if (url.origin === 'https://video.twimg.com' && !url.username && !url.password && /\.mp4$/i.test(url.pathname)) {
        videos.add(url.href);
      }
    } catch { /* Ignore malformed attachments. */ }
  }
  if (!videos.size) throw new Error('No downloadable video or GIF found. For a quoted post, use the original post link.');
  return [...videos];
}
