import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';

export function HandwrittenArticle({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="mb-8 text-sm">
          <Link href="/blog" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
            Back to guides
          </Link>
        </p>
        <article className="handwritten-article text-[17px] leading-8 text-zinc-700 dark:text-zinc-300 [&_a]:font-medium [&_a]:text-blue-600 [&_a]:underline [&_a]:underline-offset-2 dark:[&_a]:text-blue-400 [&_blockquote]:border-l-4 [&_blockquote]:border-zinc-200 [&_blockquote]:pl-4 [&_blockquote]:italic dark:[&_blockquote]:border-zinc-700 [&_figcaption]:mt-2 [&_figcaption]:text-sm [&_figcaption]:text-zinc-500 [&_figure]:my-8 [&_h1]:mb-6 [&_h1]:text-3xl [&_h1]:font-extrabold [&_h1]:leading-tight [&_h1]:tracking-tight [&_h1]:text-zinc-950 dark:[&_h1]:text-zinc-50 sm:[&_h1]:text-4xl [&_h2]:mt-12 [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-zinc-950 dark:[&_h2]:text-zinc-50 [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-zinc-950 dark:[&_h3]:text-zinc-50 [&_img]:h-auto [&_img]:w-full [&_img]:rounded-xl [&_img]:border [&_img]:border-zinc-200 dark:[&_img]:border-zinc-800 [&_li]:my-1 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-4 [&_strong]:font-semibold [&_strong]:text-zinc-950 dark:[&_strong]:text-zinc-50 [&_table]:my-6 [&_table]:w-full [&_table]:text-left [&_table]:text-sm [&_td]:border [&_td]:border-zinc-200 [&_td]:px-3 [&_td]:py-2 dark:[&_td]:border-zinc-800 [&_th]:border [&_th]:border-zinc-200 [&_th]:bg-zinc-50 [&_th]:px-3 [&_th]:py-2 dark:[&_th]:border-zinc-800 dark:[&_th]:bg-zinc-900 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6">
          {children}
        </article>
      </div>
      <Footer />
    </div>
  );
}
