'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { ToolSidebar } from '@/components/layout/ToolSidebar';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SiteLocale } from './SiteLocale';
import { localizedCopy } from '@/lib/localized-copy';
import { legacyEnglishPath, locales, localizedLocation } from '@/lib/localized-routes';

export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const immersiveEditor = ['/biodata', '/resume-builder'].some((route) => pathname === route || pathname.startsWith(`${route}/`));
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { locale: requestedLocale, prefixed, page } = localizedLocation(pathname);
  const locale = page ? requestedLocale : 'en';

  useEffect(() => {
    document.documentElement.lang = locales[locale].lang;
    document.documentElement.dir = locales[locale].dir;
  }, [locale]);

  const englishPath = prefixed && page ? legacyEnglishPath(page) : pathname;

  return (
    <SiteLocale.Provider value={locale}>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[120] focus:rounded-lg focus:bg-card focus:px-4 focus:py-3 focus:shadow-lg">{localizedCopy[locale].skip}</a>
      {!immersiveEditor && <Navbar sidebarOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen((open) => !open)} />}
      <div className="flex min-w-0">
        {!immersiveEditor && sidebarOpen && <ToolSidebar key={pathname} pathname={englishPath} />}
        <div className="min-w-0 flex-1">
          {!immersiveEditor && <Breadcrumbs />}
          <div id="main-content" tabIndex={-1} className="scroll-mt-16">{children}</div>
        </div>
      </div>
    </SiteLocale.Provider>
  );
}
