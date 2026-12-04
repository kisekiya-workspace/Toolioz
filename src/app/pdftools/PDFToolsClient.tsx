'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/badge';
import { Search, ArrowRight, BookOpen, X } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import Link from 'next/link';
import { PUBLISHER_READY_TOOLS as TOOLS } from '@/lib/tools';
import { useSiteLocale } from '@/components/layout/SiteLocale';
import { localizedLink } from '@/lib/localized-routes';
import { localizedPageCopy } from '@/lib/localized-copy';

export default function PDFToolsClient() {
  const [search, setSearch] = useState('');
  const { locale, copy, text } = useSiteLocale();

  const pdfTools = TOOLS.filter((t) => t.category === 'pdftools').map((tool) => ({
    tool, translation: localizedPageCopy(locale, tool.href),
  }));
  const filteredTools = pdfTools.filter(
    ({ tool, translation }) =>
      tool.title.toLowerCase().includes(search.toLowerCase()) ||
      tool.desc.toLowerCase().includes(search.toLowerCase()) ||
      (translation?.title ?? text(tool.title)).toLowerCase().includes(search.toLowerCase()) ||
      (translation?.description ?? text(tool.desc)).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#171717] dark:bg-[#0a0a0a] dark:text-[#ededed]">
      {/* Skimmed Compact Hero Section */}
      <section className="bg-white pt-8 pb-6 text-center dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-3 inline-flex items-center gap-2">
            <Badge variant="outline" dot pulse size="sm" className="font-mono text-xs">
              {text('PDF Management Suite')}
            </Badge>
          </div>
          
          <h1 className="text-[32px] font-semibold leading-none tracking-[-1.28px] text-[#171717] sm:text-5xl sm:tracking-[-2.28px] dark:text-[#ededed]">
            {locale === 'en' ? <>Professional <span className="text-red-500">PDF</span> Utilities</> : copy.pages.pdf.title}
          </h1>
          
          <p className="mx-auto mt-2 max-w-2xl text-xs sm:text-sm text-zinc-500 leading-relaxed dark:text-zinc-400">
            {copy.pages.pdf.description}
          </p>

          {/* Search Box */}
          <div className="mx-auto mt-5 max-w-xl">
            <div className="relative flex items-center rounded-xl border border-zinc-300 bg-white p-2 transition-all focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/20 dark:border-zinc-700 dark:bg-zinc-900">
              <Search size={18} className="ml-3 shrink-0 text-zinc-400" />
              <input
                type="search"
                aria-label={text('Search tools')}
                placeholder={text('Search PDF tools (Compress, Merge, Rotate)...')}
                className="w-full border-none bg-transparent px-3 py-1 text-sm font-medium text-zinc-950 outline-none placeholder:text-zinc-400 dark:text-zinc-50"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label={text('Clear search')}
                  className="mr-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PDF Tools Directory (Directly Visible) */}
      <section className="pt-2 pb-16 bg-white dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                {search ? `${text('Search Results')} (${filteredTools.length})` : text('All PDF Utilities')}
              </h2>
            </div>
            <Badge variant="mono" size="sm">
              {filteredTools.length} {locale === 'en' ? 'tools' : text('Tools')}
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map(({ tool, translation }) => (
              <Link key={tool.id} href={localizedLink(locale, tool.href)} prefetch={false} className="group block">
                <Card hoverable className="h-full p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className="flex size-11 items-center justify-center rounded-xl text-lg font-semibold"
                        style={{ backgroundColor: `${tool.color}15`, color: tool.color }}
                      >
                        <tool.icon size={22} />
                      </div>
                      {tool.isTrending && (
                        <Badge variant="warning" size="sm">
                          {text('Trending')}
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-zinc-950 transition-colors group-hover:text-red-600 mb-1 dark:text-zinc-50 dark:group-hover:text-red-400">
                      {translation?.title ?? text(tool.title)}
                    </h3>
                    <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {translation?.description ?? text(tool.desc)}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
                    <span>{text('Open tool')}</span>
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PDF Guides Section */}
      <section className="border-t border-zinc-200 bg-zinc-50/50 py-14 sm:py-16 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between border-b border-zinc-200/80 pb-3 dark:border-zinc-800">
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                <BookOpen size={14} />
                {text('Document Workflows')}
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                {text('PDF workflows')}
              </h2>
            </div>
            <Link
              href="/how-to"
              className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
            >
              {text('Browse all technical guides')} <span aria-hidden="true" className="inline-block rtl:rotate-180">→</span>
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'Compress a PDF under 2 MB',
                description: 'Choose a compression level and check the file against a portal size limit.',
                href: '/how-to/compress-pdf-under-2mb',
                readTime: 'Guide',
              },
              {
                title: 'Merge PDFs in the browser',
                description: 'Page order, signatures becoming invalid, and when not to merge a full statement.',
                href: '/pdftools/merge-pdf',
                readTime: 'Tool',
              },
              {
                title: 'Images to PDF',
                description: 'Photos become pages, not searchable text. Size versus portal upload caps.',
                href: '/pdftools/image-to-pdf',
                readTime: 'Tool',
              },
            ].map((post) => (
              <Link key={post.href} href={localizedLink(locale, post.href)} className="group block">
                <Card hoverable className="h-full p-5 flex flex-col justify-between">
                  <div>
                    <Badge variant="mono" size="sm" className="mb-3">
                      {text(post.readTime)}
                    </Badge>
                    <h3 className="text-sm font-bold text-zinc-950 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2 dark:text-zinc-50">
                      {text(post.title)}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {text(post.description)}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
                    <span>Read Guide</span>
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-zinc-200 bg-white py-12 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          <h2 className="text-xl font-bold text-zinc-950 dark:text-zinc-50">How the PDF tools handle files</h2>
          <p className="mt-3">
            PDFs stay in your browser when you use the local tools. If a portal has a file size
            limit, use Compress PDF after merging or converting files. Check the download size
            against the portal limit and review scanned pages before submitting.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
