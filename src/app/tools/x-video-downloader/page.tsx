import { buildPageMetadata } from '@/lib/seo';
import Downloader from './Downloader';

export const metadata = buildPageMetadata({
  title: 'X Video & GIF Downloader',
  description: 'Paste a public X or Twitter post link to download the original MP4 video or GIF animation from X.',
  path: '/tools/x-video-downloader',
});

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 sm:py-20">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">X Video &amp; GIF Downloader</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-300">
        On a public X (Twitter) post, choose Share → Copy link. Paste it below to find the attached videos and GIFs.
      </p>
      <Downloader />
      <p className="mt-3 text-sm">Only download media you own or have permission to save.</p>
    </main>
  );
}

