'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import { CATEGORIES, PUBLIC_TOOLS as TOOLS } from '@/lib/tools';
import { legacyEnglishPath, localizedLink, localizedLocation } from '@/lib/localized-routes';
import { localizedPageCopy } from '@/lib/localized-copy';
import { useSiteLocale } from '@/components/layout/SiteLocale';

export const Breadcrumbs = () => {
  const currentPath = usePathname() ?? '/';
  const { locale, text } = useSiteLocale();
  const { prefixed, page } = localizedLocation(currentPath);
  const pathname = prefixed && page ? legacyEnglishPath(page) : currentPath;
  if (
    pathname === '/' ||
    pathname === '/resume-builder' ||
    pathname === '/biodata' ||
    pathname.startsWith('/biodata/') ||
    pathname.startsWith('/blog/') ||
    pathname.startsWith('/how-to/') ||
    pathname.startsWith('/top5/')
  )
    return null;

  const pathSegments = pathname.split('/').filter(Boolean);
  
  // Construct breadcrumb items
  const items: { name: string; href: string; icon?: React.ComponentType<{ className?: string; size?: number }> }[] = [
    { name: 'Home', href: '/', icon: Home }
  ];

  let currentLink = '';
  pathSegments.forEach((segment) => {
    currentLink += `/${segment}`;
    
    const hubNames: Record<string, string> = {
      minecraft: 'Minecraft',
      gaming: 'Gaming tools',
      pokemon: 'Pokemon',
      dnd: 'D&D',
      makers: 'Makers tools',
      students: 'Student tools',
      craft: 'Craft calculators',
      kitchen: 'Kitchen calculators',
      maker: 'Making calculators',
      home: 'Home calculators',
      music: 'Music calculators',
      electronics: 'Electronics calculators',
      converters: 'Converters',
    };
    const category = CATEGORIES.find(c => c.id === segment);
    if (category) {
      items.push({ name: category.title, href: currentLink });
      return;
    }
    if (hubNames[segment]) {
      items.push({ name: hubNames[segment], href: currentLink });
      return;
    }

    // Check if segment is a tool
    const tool = TOOLS.find(t => t.href === currentLink);
    if (tool) {
      items.push({ name: tool.title, href: currentLink });
      return;
    }

    // Fallback: capitalize segment
    const name = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
    items.push({ name, href: currentLink });
  });

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.href === '/' ? text(item.name) : localizedPageCopy(locale, item.href)?.title ?? text(item.name),
      "item": `https://toolioz.com${encodeURI(localizedLink(locale, item.href))}`
    }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <nav aria-label={text('Breadcrumb')} className="bg-[#fafafa] py-2.5 dark:bg-[#0a0a0a]">
        <div className="mx-auto max-w-[1200px] px-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {items.map((item, index) => {
              const isLast = index === items.length - 1;
              const Icon = item.icon;
              const name = item.href === '/' ? text(item.name) : localizedPageCopy(locale, item.href)?.title ?? text(item.name);
              
              return (
                <li key={item.href} className="flex items-center gap-1.5">
                  {index > 0 && <ChevronRight size={12} className="text-muted-foreground/60 shrink-0 rtl:rotate-180" />}
                  {isLast ? (
                    <span className="max-w-[240px] truncate font-medium text-[#171717] dark:text-[#ededed] sm:max-w-none" aria-current="page">
                      {name}
                    </span>
                  ) : (
                    <Link
                      href={localizedLink(locale, item.href)}
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                    >
                      {Icon && <Icon size={13} className="shrink-0" />}
                      <span className={Icon ? 'sr-only sm:not-sr-only' : ''}>{name}</span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </nav>
    </>
  );
};
