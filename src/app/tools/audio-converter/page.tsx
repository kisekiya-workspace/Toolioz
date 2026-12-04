import Link from 'next/link';
import type { Metadata } from 'next';
import { localizedPath } from '@/lib/localized-routes';

const destination = localizedPath('en', 'audioConvert');

export const metadata: Metadata = {
  title: 'Audio Converter',
  alternates: { canonical: destination },
  robots: { index: false, follow: true },
};

export default function AudioConverterAliasPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold">Audio Converter</h1>
      <p className="mt-4 text-zinc-600 dark:text-zinc-400">The converter has moved to Audio Tools. Your files are processed in the browser.</p>
      <Link href={destination} className="mt-6 inline-block font-semibold text-blue-700 underline dark:text-blue-400">
        Open Audio Converter
      </Link>
    </main>
  );
}
