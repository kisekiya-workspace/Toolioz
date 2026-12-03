import Link from 'next/link';
import { ArrowRight, AudioLines, FoldHorizontal, Link2, Scissors, SlidersHorizontal } from 'lucide-react';
import { AUDIO_TOOLS } from '@/lib/audio-tool-catalog';
import { buildCollectionPageJsonLd, buildPageMetadata } from '@/lib/seo';
import { JSONLD } from '@/components/ui/JSONLD';
import { Footer } from '@/components/layout/Footer';

const description = 'Convert, compress, trim, join, and normalize audio in your browser. Listen to the result before downloading.';
export const metadata = buildPageMetadata({ title: 'Audio Tools', description, path: '/audiotools' });

const icons = [AudioLines, FoldHorizontal, Scissors, Link2, SlidersHorizontal];

export default function AudioToolsPage() {
  return (
    <>
      <JSONLD data={buildCollectionPageJsonLd({ name: 'Audio Tools', description, path: '/audiotools' })} />
      <main className="mx-auto min-h-[70vh] max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-16">
        <header className="mb-8 border-l-4 border-teal-600 pl-5 sm:mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">Audio Tools</h1>
          <p className="mt-3 max-w-xl text-zinc-600 dark:text-zinc-400">{description}</p>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AUDIO_TOOLS.map((tool, index) => {
            const Icon = icons[index];
            return (
              <Link key={tool.slug} href={tool.path} className="group flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-teal-600 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400">
                <div className="mb-5 flex items-center justify-between">
                  <Icon size={22} className="text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <ArrowRight size={16} className="text-zinc-500 transition group-hover:translate-x-1" aria-hidden="true" />
                </div>
                <h2 className="font-semibold">{tool.shortTitle}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{tool.description}</p>
              </Link>
            );
          })}
        </div>
        <a href="/audio-codecs-notice.txt" className="mt-7 inline-block text-xs text-zinc-600 underline underline-offset-2 dark:text-zinc-400">Codec sources and licenses</a>
      </main>
      <Footer />
    </>
  );
}
