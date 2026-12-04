'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Search, X } from 'lucide-react';
import { canonicalToolPath } from '@/lib/tool-routes';
import { localizedLink, localizedPath } from '@/lib/localized-routes';
import { localizedPageCopy } from '@/lib/localized-copy';
import { useSiteLocale } from './SiteLocale';
import { activeToolCategory, toolGroups } from './tool-navigation';

export function ToolSidebar({ pathname }: { pathname: string }) {
  const { locale, text } = useSiteLocale();
  const currentPath = canonicalToolPath(pathname);
  const currentCategory = activeToolCategory(pathname);
  const [expanded, setExpanded] = useState(currentCategory);
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const scrollArea = useRef<HTMLElement>(null);
  const currentLink = useRef<HTMLAnchorElement>(null);

  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtering = terms.length > 0;
  const groups = filtering ? toolGroups.map((group) => ({
    ...group,
    tools: group.tools.filter((tool) => {
      const copy = localizedPageCopy(locale, tool.href);
      const searchable = `${tool.title} ${tool.desc} ${tool.href} ${text(group.title)} ${copy?.title ?? ''} ${copy?.description ?? ''}`.toLowerCase();
      return terms.every((term) => searchable.includes(term));
    }),
  })).filter((group) => group.tools.length > 0) : toolGroups;

  useEffect(() => {
    const area = scrollArea.current;
    const active = currentLink.current;
    if (!area?.clientHeight || !active || filtering) return;
    const { top, bottom } = active.getBoundingClientRect();
    const visible = area.getBoundingClientRect();
    if (top < visible.top) area.scrollTop += top - visible.top - 8;
    else if (bottom > visible.bottom) area.scrollTop += bottom - visible.bottom + 8;
  }, [expanded, filtering, pathname]);

  return (
    <aside
      id="desktop-tool-sidebar"
      aria-labelledby="desktop-tools-heading"
      className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-52 shrink-0 flex-col self-start border-e border-border bg-card lg:flex xl:w-60"
    >
      <div className="border-b border-border px-3.5 pb-3 pt-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="desktop-tools-heading" className="text-sm font-semibold tracking-tight">{text('Tools')}</h2>
          <Link href={localizedPath(locale, 'directory')} prefetch={false} className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-xs font-medium text-muted-foreground hover:text-primary-blue focus-visible:outline-2 focus-visible:outline-ring">
            {text('All tools')} <ArrowRight size={12} aria-hidden="true" className="rtl:rotate-180" />
          </Link>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background ps-2.5 pe-1.5 focus-within:border-ring">
          <Search size={14} className="shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={search}
            type="search"
            aria-label={text('Find a tool in the sidebar')}
            placeholder={text('Find a tool')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Escape') setQuery(''); }}
            className="h-8 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" aria-label={text('Clear tool search')} onClick={() => { setQuery(''); search.current?.focus(); }} className="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <nav ref={scrollArea} aria-label={text('Tool Categories')} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-3 [scrollbar-width:thin]">
        {groups.length === 0 && <p role="status" className="px-2 py-3 text-sm text-muted-foreground">{text('No tools match your search.')}</p>}
        <ul className="space-y-1">
          {groups.map(({ id, icon: Icon, title, color, hub, tools }) => {
            const open = filtering || expanded === id;
            const active = currentCategory === id;
            const panel = `sidebar-category-${id}`;
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-controls={panel}
                  aria-expanded={open}
                  disabled={filtering}
                  onClick={() => setExpanded(open ? undefined : id)}
                  className={`flex min-h-9 w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-start text-[13px] font-semibold leading-snug focus-visible:outline-2 focus-visible:outline-ring ${active ? 'bg-accent text-foreground' : 'text-foreground hover:bg-muted'} ${filtering ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <Icon size={15} className="shrink-0" style={{ color }} aria-hidden="true" />
                  <span className="min-w-0 flex-1">{text(title)}</span>
                  <ChevronDown size={13} className={`shrink-0 text-muted-foreground motion-safe:transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                <ul id={panel} hidden={!open} className="mb-2 ms-6 mt-1 space-y-0.5">
                  {open && !filtering && currentPath !== hub && (
                    <li><Link href={localizedLink(locale, hub)} prefetch={false} className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-[var(--primary-blue)] hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
                      {text('Category overview')} <ArrowRight size={12} aria-hidden="true" className="rtl:rotate-180" />
                    </Link></li>
                  )}
                  {open && tools.map((tool) => {
                    const selected = tool.href === currentPath;
                    const translation = localizedPageCopy(locale, tool.href);
                    return (
                      <li key={tool.href}>
                        <Link
                          ref={selected ? currentLink : undefined}
                          href={localizedLink(locale, tool.href)}
                          lang={locale !== 'en' && !translation ? 'en' : undefined}
                          prefetch={false}
                          aria-current={selected ? 'page' : undefined}
                          className={`block rounded-md px-2 py-1.5 text-xs leading-snug focus-visible:outline-2 focus-visible:outline-ring ${selected ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-200' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                        >
                          {translation?.title ?? tool.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
