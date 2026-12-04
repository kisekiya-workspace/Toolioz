'use client';

import { Check, ChevronDown, Globe2 } from 'lucide-react';
import { localizedCopy } from '@/lib/localized-copy';
import { locales, localizedPath, type Locale, type LocalizedPage } from '@/lib/localized-routes';

export function LanguageSelector({ locale, page }: { locale: Locale; page?: LocalizedPage }) {
  const copy = localizedCopy[locale];

  return (
    <details
      className="group relative shrink-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !event.currentTarget.open) return;
        event.preventDefault();
        const details = event.currentTarget;
        details.open = false;
        details.querySelector('summary')?.focus();
      }}
    >
      <summary
        aria-label={`${copy.language} · ${locales[locale].label}`}
        className="flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
      >
        <Globe2 size={17} aria-hidden="true" />
        <span lang={locales[locale].lang} className="hidden sm:inline">{locales[locale].label}</span>
        <ChevronDown size={13} aria-hidden="true" className="group-open:rotate-180" />
      </summary>
      <ul className="absolute end-0 top-full mt-2 w-48 max-w-[80vw] space-y-1 rounded-lg bg-popover p-1.5 text-popover-foreground shadow-[var(--ds-shadow-border),0_12px_24px_#0002]">
        <li className="flex items-center justify-between gap-2 rounded-md bg-accent px-2.5 py-2 text-sm">
          <span lang={locales[locale].lang} aria-current="true">{locales[locale].label}</span>
          <Check size={15} aria-label={copy.language} />
        </li>
        {(Object.keys(locales) as Locale[]).filter((target) => target !== locale).map((target) => (
          <li key={target}>
            <a
              href={localizedPath(target, page ?? 'home')}
              hrefLang={locales[target].lang}
              className="block rounded-md px-2.5 py-2 text-sm hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              <bdi lang={locales[target].lang}>{locales[target].label}</bdi>
              {!page && <span className="block text-xs text-muted-foreground">{copy.openHome}</span>}
            </a>
          </li>
        ))}
        {!page && <li className="px-2.5 py-1.5 text-xs text-muted-foreground">{copy.unavailable}</li>}
      </ul>
    </details>
  );
}
