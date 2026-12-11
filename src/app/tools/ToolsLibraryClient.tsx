'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ElementType } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, X } from 'lucide-react';
import { PUBLISHER_READY_TOOLS } from '@/lib/tools';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useSiteLocale } from '@/components/layout/SiteLocale';
import { localizedPageCopy, navigationText } from '@/lib/localized-copy';
import { localizedLink } from '@/lib/localized-routes';

type LibraryTool = {
  title: string;
  description: string;
  href: string;
  icon: ElementType;
  category: string;
  popular?: boolean;
};

const categoryNames = {
  finance: 'Finance',
  devtools: 'Developer',
  design: 'Design',
  pdftools: 'PDF',
  audiotools: 'Audio',
  biodata: 'Biodata',
  utility: 'Everyday',
  gaming: 'Gaming',
  makers: 'Makers',
  students: 'Students',
} as const;

const TOOLS: LibraryTool[] = [
  ...PUBLISHER_READY_TOOLS.map((tool) => ({
    title: tool.title,
    description: tool.desc,
    href: tool.href,
    icon: tool.icon,
    category: categoryNames[tool.category],
    popular: tool.isTrending,
  })),
];

export default function ToolsLibraryClient() {
  const { locale, copy, text } = useSiteLocale();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const searchRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(TOOLS.map((tool) => tool.category)))],
    []
  );

  const matches = useMemo(() => {
    const terms = query.toLowerCase().split(/[\s&/,-]+/).filter(Boolean);
    if (!terms.length) return TOOLS;
    return TOOLS.flatMap(tool => {
      const local = localizedPageCopy(locale, tool.href);
      const title = [tool.title, local?.title ?? navigationText(locale, tool.title)].join(' ').toLowerCase();
      const content = [title, tool.description, tool.category, tool.href,
        local?.description ?? navigationText(locale, tool.description), navigationText(locale, tool.category),
      ].join(' ').toLowerCase();
      if (!terms.every(term => content.includes(term))) return [];
      return [{ tool, score: terms.filter(term => title.includes(term)).length }];
    }).sort((a, b) => b.score - a.score).map(item => item.tool);
  }, [query, locale]);

  const categoryCounts = useMemo(
    () =>
      Object.fromEntries(
        categories.map((name) => [
          name,
          name === 'All'
            ? matches.length
            : matches.filter((tool) => tool.category === name).length,
        ])
      ),
    [categories, matches]
  );

  const results = category === 'All' ? matches : matches.filter(tool => tool.category === category);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === 'Escape' && document.activeElement === searchRef.current) {
        setQuery('');
        searchRef.current?.blur();
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#fafafa] text-[#171717] dark:bg-[#0a0a0a] dark:text-[#ededed]">
      <div>
        {/* Skimmed Compact Hero Header */}
        <header className="bg-white pt-8 pb-6 text-center dark:bg-zinc-950">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-3 inline-flex items-center gap-2">
              <Badge variant="outline" dot pulse size="sm" className="font-mono text-xs">
                {text('All Utilities Directory')} ({TOOLS.length})
              </Badge>
            </div>

            <h1 className="text-[32px] font-semibold leading-none tracking-[-1.28px] text-[#171717] sm:text-5xl sm:tracking-[-2.28px] dark:text-[#ededed]">
              {locale === 'en' ? <>Complete <span className="text-blue-600">Tool Directory</span></> : copy.pages.directory.title}
            </h1>
            
            <p className="mx-auto mt-2 max-w-xl text-xs sm:text-sm text-zinc-500 leading-relaxed dark:text-zinc-400">
              {locale === 'en' ? 'Find calculators, developer helpers, PDF converters, design studios, and everyday utilities. One listing per tool, with no duplicate copies.' : copy.pages.directory.description}
            </p>

            {/* Search Box */}
            <div className="mx-auto mt-5 max-w-xl">
              <div className="relative flex items-center rounded-xl border border-zinc-300 bg-white p-2 transition-all focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-900">
                <Search size={18} className="ml-3 shrink-0 text-zinc-400" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  type="search"
                  aria-label={text('Search all tools')}
                  placeholder={text('Search JSON, SIP, PDF, hash, unit converter…')}
                  className="min-w-0 flex-1 border-none bg-transparent px-3 py-2 text-base font-medium text-zinc-950 outline-none placeholder:text-zinc-400 dark:text-zinc-50 [&::-webkit-search-cancel-button]:hidden"
                />
                {query ? (
                  <button
                    type="button"
                    aria-label={text('Clear search')}
                    onClick={() => { setQuery(''); searchRef.current?.focus(); }}
                    className="grid size-9 shrink-0 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <X size={14} />
                  </button>
                ) : (
                  <kbd className="hidden rounded border border-zinc-200 bg-zinc-100 px-1.5 font-mono text-[10px] text-zinc-500 sm:inline dark:border-zinc-700 dark:bg-zinc-800 mr-2">
                    /
                  </kbd>
                )}
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
              {categories.map((name) => {
                const active = category === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setCategory(name)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                      active
                        ? 'border border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                        : 'border border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
                    }`}
                  >
                    <span>{text(name)}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-mono ${
                        active
                          ? 'bg-white/20 text-white dark:bg-zinc-900/20 dark:text-zinc-900'
                          : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {categoryCounts[name]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 pt-2 pb-16 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
            <div>
              <h2 aria-live="polite" className="text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl dark:text-zinc-50">
                {query ? `${text('Search Results')} (${results.length})` : locale === 'en' ? `${category} Utilities` : text(category === 'All' ? 'All tools' : category)}
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5 dark:text-zinc-400">
                {text('Fast, secure, browser-native computation suites.')}
              </p>
            </div>
            <Badge variant="mono" size="sm">
              {results.length} {locale === 'en' ? 'tools' : text('Tools')}
            </Badge>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {text('No tools found matching “{query}”.').replace('{query}', () => query)}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
                className="mt-4"
              >
                {text('Clear Search')}
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((tool) => {
                const Icon = tool.icon;
                const translation = localizedPageCopy(locale, tool.href);
                return (
                  <Link key={tool.href} href={localizedLink(locale, tool.href)} className="group block">
                    <Card hoverable className="h-full p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 text-lg font-semibold">
                            <Icon size={20} />
                          </div>
                          <Badge variant="mono" size="sm">
                            {text(tool.category)}
                          </Badge>
                        </div>
                        <h3 className="text-base font-bold text-zinc-950 transition-colors group-hover:text-blue-600 mb-1 dark:text-zinc-50 dark:group-hover:text-blue-400">
                          {translation?.title ?? text(tool.title)}
                        </h3>
                        <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                          {translation?.description ?? text(tool.description)}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                        <span>{text('Open Tool')}</span>
                        <ArrowRight size={13} className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </main>
      </div>

    </div>
  );
}
