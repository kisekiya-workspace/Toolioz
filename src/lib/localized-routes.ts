import localeData from './locales.json';
import { pdfRouteCopy, type PdfRoute } from './localized-pdf-routes';
import { developerRouteCopy, type DeveloperRoute } from './localized-developer-routes';
import { financeRoutes } from './localized-finance-routes';

export const locales = localeData;
export type Locale = keyof typeof locales;

export function isLocale(value: string): value is Locale {
  return Object.hasOwn(locales, value);
}

const pdfFolders = { en: 'pdftools', hi: 'पीडीएफ़-टूल', 'zh-hans': 'pdf工具', ar: 'أدوات-pdf' };
const developerFolders = { en: 'devtools', hi: 'डेवलपर-टूल', 'zh-hans': '开发工具', ar: 'أدوات-المطورين' };
const pdfRoutes = Object.fromEntries(Object.entries(pdfRouteCopy).map(([slug, copy]) => [
  slug, { en: `${pdfFolders.en}/${slug}`, hi: `${pdfFolders.hi}/${copy.hi[0]}`, 'zh-hans': `${pdfFolders['zh-hans']}/${copy['zh-hans'][0]}`, ar: `${pdfFolders.ar}/${copy.ar[0]}` },
])) as Record<PdfRoute, Record<Locale, string>>;
const developerRoutes = Object.fromEntries(Object.entries(developerRouteCopy).map(([slug, copy]) => [
  slug, { en: `${developerFolders.en}/${slug}`, hi: `${developerFolders.hi}/${copy.hi[0]}`, 'zh-hans': `${developerFolders['zh-hans']}/${copy['zh-hans'][0]}`, ar: `${developerFolders.ar}/${copy.ar[0]}` },
])) as Record<DeveloperRoute, Record<Locale, string>>;

export const localizedRoutes = {
  ...pdfRoutes,
  ...developerRoutes,
  ...financeRoutes,
  home: { en: '', hi: '', 'zh-hans': '', ar: '' },
  finance: { en: 'finance', hi: 'वित्त', 'zh-hans': '财务', ar: 'المالية' },
  developer: developerFolders,
  directory: { en: 'tools', hi: 'टूल', 'zh-hans': '工具', ar: 'الأدوات' },
  pdf: pdfFolders,
  audio: { en: 'audiotools', hi: 'ऑडियो-टूल', 'zh-hans': '音频工具', ar: 'أدوات-الصوت' },
  audioConvert: { en: 'audiotools/audio-converter', hi: 'ऑडियो-टूल/ऑडियो-कन्वर्टर', 'zh-hans': '音频工具/音频转换器', ar: 'أدوات-الصوت/محول-الصوت' },
  audioCompress: { en: 'audiotools/compress-audio', hi: 'ऑडियो-टूल/ऑडियो-कंप्रेस', 'zh-hans': '音频工具/压缩音频', ar: 'أدوات-الصوت/ضغط-الصوت' },
  audioTrim: { en: 'audiotools/trim-audio', hi: 'ऑडियो-टूल/ऑडियो-काटें', 'zh-hans': '音频工具/裁剪音频', ar: 'أدوات-الصوت/قص-الصوت' },
  audioJoin: { en: 'audiotools/join-audio', hi: 'ऑडियो-टूल/ऑडियो-जोड़ें', 'zh-hans': '音频工具/合并音频', ar: 'أدوات-الصوت/دمج-الصوت' },
  audioNormalize: { en: 'audiotools/normalize-audio', hi: 'ऑडियो-टूल/पीक-स्तर-समायोजन', 'zh-hans': '音频工具/峰值归一化', ar: 'أدوات-الصوت/تسوية-ذروة-الصوت' },
  percentage: {
    en: 'finance/percentage-calculator',
    hi: 'वित्त/प्रतिशत-कैलकुलेटर',
    'zh-hans': '财务/百分比计算器',
    ar: 'المالية/حاسبة-النسبة-المئوية',
  },
  sip: {
    en: 'finance/sip-calculator',
    hi: 'वित्त/एसआईपी-कैलकुलेटर',
    'zh-hans': '财务/定投计算器',
    ar: 'المالية/حاسبة-الاستثمار-الدوري',
  },
  json: {
    en: 'devtools/json-formatter',
    hi: 'डेवलपर-टूल/जेसन-फ़ॉर्मैटर',
    'zh-hans': '开发工具/JSON格式化',
    ar: 'أدوات-المطورين/تنسيق-json',
  },
} satisfies Record<string, Record<Locale, string>>;

export type LocalizedPage = keyof typeof localizedRoutes;
export const pageIds = Object.keys(localizedRoutes) as LocalizedPage[];

export function localizedPath(locale: Locale, page: LocalizedPage) {
  const slug = localizedRoutes[page][locale];
  return slug ? `/${locale}/${slug}` : `/${locale}`;
}

export function legacyEnglishPath(page: LocalizedPage) {
  return `/${localizedRoutes[page].en}`;
}

export function englishPagePath(pathname: string) {
  return localizedLink('en', pathname);
}

export function localizedLink(locale: Locale, href: string) {
  const page = pageIds.find((id) => legacyEnglishPath(id) === href || localizedPath('en', id) === href);
  return page ? localizedPath(locale, page) : href;
}

export function pageFromSlug(locale: Locale, segments: string[] = []) {
  try {
    const decoded = segments.map((segment) => decodeURIComponent(segment));
    if (decoded.some((segment) => segment.includes('/'))) return undefined;
    const slug = decoded.join('/').normalize('NFC');
    return pageIds.find((page) => localizedRoutes[page][locale].normalize('NFC') === slug);
  } catch {
    return undefined;
  }
}

export function localizedLocation(pathname: string) {
  const [prefix, ...rawSegments] = pathname.split('/').filter(Boolean);
  const locale = isLocale(prefix) ? prefix : 'en';
  const prefixed = isLocale(prefix);
  const segments = prefixed ? rawSegments : [prefix, ...rawSegments].filter(Boolean);
  return { locale, prefixed, page: pageFromSlug(locale, segments) };
}

export function languageAlternates(page: LocalizedPage) {
  return {
    ...Object.fromEntries(Object.entries(locales).map(([locale, config]) => [
      config.lang,
      localizedPath(locale as Locale, page),
    ])),
    'x-default': localizedPath('en', page),
  };
}
