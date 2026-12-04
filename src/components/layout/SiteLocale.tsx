'use client';

import { createContext, useContext } from 'react';
import type { Locale } from '@/lib/localized-routes';
import { localizedCopy, navigationText } from '@/lib/localized-copy';

export const SiteLocale = createContext<Locale>('en');

export function useSiteLocale() {
  const locale = useContext(SiteLocale);
  return { locale, copy: localizedCopy[locale], text: (value: string) => navigationText(locale, value) };
}
