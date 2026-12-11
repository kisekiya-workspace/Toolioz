'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  ChevronRight,
  BookOpen,
  FileText,
  Briefcase,
  Search,
} from 'lucide-react';
import { CATEGORIES as TOOL_CATEGORIES, PUBLISHER_READY_TOOLS as TOOLS } from '@/lib/tools';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { activeToolCategory } from './tool-navigation';
import { LanguageSelector } from './LanguageSelector';
import { legacyEnglishPath, localizedLink, localizedLocation, localizedPath } from '@/lib/localized-routes';
import { localizedPageCopy } from '@/lib/localized-copy';
import { useSiteLocale } from './SiteLocale';

const MORE_NAV = [
  { name: 'Guides', href: '/blog', icon: BookOpen },
  { name: 'How-To', href: '/how-to', icon: FileText },
  { name: 'Resume Builder', href: '/resume-builder', icon: Briefcase },
];

function navItemClass(active: boolean) {
  return [
    'shrink-0 rounded-[6px] px-3 py-2 text-sm whitespace-nowrap xl:px-3.5',
    active
      ? 'bg-[#ebebeb] text-[#171717] dark:bg-[#262626] dark:text-[#ededed]'
      : 'text-[#4d4d4d] hover:bg-[#ebebeb] hover:text-[#171717] dark:text-[#a1a1a1] dark:hover:bg-[#262626] dark:hover:text-[#ededed]',
  ].join(' ');
}

export function Navbar({ sidebarOpen, toggleSidebar }: { sidebarOpen: boolean; toggleSidebar: () => void }) {
  const pathname = usePathname() ?? '/';
  const { locale, text } = useSiteLocale();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const isOpen = menuPath === pathname;
  const { page } = localizedLocation(pathname);
  const currentCategoryId = activeToolCategory(page ? legacyEnglishPath(page) : pathname);
  const currentCategory = TOOL_CATEGORIES.find((category) => category.id === currentCategoryId);
  const categoryTools = TOOLS.filter((tool) => tool.category === currentCategoryId);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeOnDesktop = () => { if (desktop.matches) setMenuPath(null); };
    const closeOnHistory = () => setMenuPath(null);
    desktop.addEventListener('change', closeOnDesktop);
    window.addEventListener('popstate', closeOnHistory);
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      window.removeEventListener('popstate', closeOnHistory);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [isOpen]);
  const mobileMenu =
    isOpen ? (
      <div
        className="fixed inset-x-0 top-16 bottom-0 z-[100] overflow-y-auto overscroll-contain bg-[#fafafa] p-4 lg:hidden dark:bg-[#0a0a0a]"
        role="dialog"
        aria-modal="true"
        aria-label={text('Site navigation')}
      >
        <div className="mx-auto flex max-w-lg flex-col gap-6 pb-10">
          <Link
            href="/resume-builder"
            onClick={() => setMenuPath(null)}
            className="flex h-12 items-center justify-center gap-2 rounded-[6px] bg-[#171717] text-sm text-white dark:bg-white dark:text-[#171717]"
          >
            <Briefcase size={16} />
            {text('ATS Resume Builder')}
          </Link>

          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[#8f8f8f]">
              {text('Tool Categories')}
            </p>
            <div className="grid grid-cols-1 gap-2">
              {TOOL_CATEGORIES.map((category) => (
                <Link
                  key={category.id}
                  href={localizedLink(locale, category.id === 'utility' ? '/tools' : `/${category.id}`)}
                  className="flex items-center gap-3 rounded-[8px] bg-white p-3 shadow-[var(--ds-shadow-border)] dark:bg-[#111]"
                  onClick={() => setMenuPath(null)}
                >
                  <div
                    className="flex size-8 items-center justify-center rounded-[6px]"
                    style={{ backgroundColor: `${category.color}15`, color: category.color }}
                  >
                    <category.icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-[#171717] dark:text-[#ededed]">
                      {text(category.title)}
                    </span>
                    <span className="block truncate text-xs text-[#8f8f8f]">
                      {localizedPageCopy(locale, `/${category.id}`)?.description ?? category.desc}
                    </span>
                  </div>
                  <ChevronRight size={14} className="shrink-0 text-[#8f8f8f] rtl:rotate-180" />
                </Link>
              ))}
            </div>
          </div>

          {currentCategoryId && categoryTools.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[#8f8f8f]">
                {locale === 'en' ? `In ${currentCategory?.title}` : text(currentCategory?.title ?? 'Tools')}
              </p>
              <div className="grid grid-cols-1 gap-1">
                {categoryTools.slice(0, 8).map((tool) => (
                  <Link
                    key={tool.id}
                    href={localizedLink(locale, tool.href)}
                    className="flex items-center justify-between rounded-[6px] p-2 text-sm text-[#4d4d4d] hover:bg-[#f2f2f2] hover:text-[#171717] dark:text-[#a1a1a1] dark:hover:bg-[#171717] dark:hover:text-[#ededed]"
                    onClick={() => setMenuPath(null)}
                  >
                    <span className="truncate" lang={locale !== 'en' && !localizedPageCopy(locale, tool.href) ? 'en' : undefined}>{localizedPageCopy(locale, tool.href)?.title ?? tool.title}</span>
                    <ChevronRight size={12} className="shrink-0 rtl:rotate-180" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[#8f8f8f]">
              {text('More')}
            </p>
            <div className="grid grid-cols-1 gap-2">
              {MORE_NAV.map(({ name, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 rounded-[8px] bg-white p-3 text-sm text-[#171717] shadow-[var(--ds-shadow-border)] dark:bg-[#111] dark:text-[#ededed]"
                  onClick={() => setMenuPath(null)}
                >
                  <Icon size={16} className="shrink-0 text-[#4d4d4d] dark:text-[#a1a1a1]" />
                  <span className="flex-1">{text(name)}</span>
                  <ChevronRight size={14} className="text-[#8f8f8f] rtl:rotate-180" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    ) : null;

  return (
    <>
    <header
      className="sticky top-0 z-[110] w-full bg-[#fafafa]/90 shadow-[var(--header-border-bottom)] backdrop-blur-md dark:bg-[#0a0a0a]/90"
    >
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-3 px-4 sm:px-6 lg:max-w-none">
        <button
          type="button"
          aria-label={text(sidebarOpen ? 'Hide tools sidebar' : 'Show tools sidebar')}
          title={text(sidebarOpen ? 'Hide tools sidebar' : 'Show tools sidebar')}
          aria-controls={sidebarOpen ? 'desktop-tool-sidebar' : undefined}
          aria-expanded={sidebarOpen}
          onClick={toggleSidebar}
          className="hidden h-9 shrink-0 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring lg:inline-flex"
        >
          {sidebarOpen ? <PanelLeftClose size={19} aria-hidden="true" className="rtl:-scale-x-100" /> : <PanelLeftOpen size={19} aria-hidden="true" className="rtl:-scale-x-100" />}
          {!sidebarOpen && <span>{text('Tools')}</span>}
        </button>
        <Link href={localizedPath(locale, 'home')} className="flex min-w-0 shrink-0 items-center gap-2">
          <Image
            src="/tooliozLogo.svg"
            alt="Toolioz logo"
            width={32}
            height={40}
            className="h-8 w-8 shrink-0 object-contain"
            priority
          />
          <span className="truncate text-base font-semibold tracking-tight text-[#171717] dark:text-[#ededed]">
            Toolioz
          </span>
        </Link>

        <nav aria-label={text('Desktop shortcuts')} className="ms-auto hidden items-center gap-1 lg:flex">
          {MORE_NAV.map(({ name, href }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={navItemClass(active)}>{text(name)}</Link>;
          })}
        </nav>
        <div className="ms-auto flex shrink-0 items-center gap-1 sm:gap-2 lg:ms-0">
          <LanguageSelector key={pathname} locale={locale} page={page} />
          <ThemeToggle locale={locale} />
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:hidden">
          <Link
            href={localizedPath(locale, 'directory')}
            className="flex size-9 items-center justify-center rounded-[6px] text-[#4d4d4d] hover:bg-[#ebebeb] hover:text-[#171717] dark:text-[#a1a1a1] dark:hover:bg-[#262626] dark:hover:text-[#ededed]"
            aria-label={text('Search tools')}
          >
            <Search size={18} />
          </Link>
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-[6px] text-[#171717] hover:bg-[#ebebeb] dark:text-[#ededed] dark:hover:bg-[#262626]"
            onClick={() => setMenuPath(isOpen ? null : pathname)}
            aria-label={text('Toggle navigation menu')}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
    {mobileMenu && typeof document !== 'undefined' ? createPortal(mobileMenu, document.body) : null}
    </>
  );
}
