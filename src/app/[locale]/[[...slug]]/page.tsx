import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PortalClient from '@/app/PortalClient';
import FinanceClient from '@/app/finance/FinanceClient';
import DevToolsClient from '@/app/devtools/DevToolsClient';
import ToolsLibraryClient from '@/app/tools/ToolsLibraryClient';
import PDFToolsClient from '@/app/pdftools/PDFToolsClient';
import AudioToolsDirectory from '@/app/audiotools/AudioToolsDirectory';
import AudioWorkbench from '@/components/tool-workbench/AudioWorkbench';
import { AUDIO_TOOLS, type AudioToolMode } from '@/lib/audio-tool-catalog';
import PercentageToolPage from '@/app/finance/percentage-tools/PercentageToolPage';
import SIPClient from '@/app/finance/sip-calculator/SIPClient';
import JsonFormatterClient from '@/app/devtools/json-formatter/JsonFormatterClient';
import { JSONLD } from '@/components/ui/JSONLD';
import { audioPageModes, pageCopy } from '@/lib/localized-copy';
import {
  isLocale, languageAlternates, locales, localizedPath, localizedRoutes, pageFromSlug, pageIds,
  type Locale,
} from '@/lib/localized-routes';
import { absoluteUrl, DEFAULT_OG_IMAGE } from '@/lib/seo';
import { isPdfRoute, isStandalonePdfRoute, type StandalonePdfRoute } from '@/lib/localized-pdf-routes';
import { getNewTool } from '@/lib/new-tool-catalog';
import PdfWorkbench from '@/components/tool-workbench/PdfWorkbench';
import MergePdfClient from '@/app/pdftools/merge-pdf/MergePdfClient';
import SplitPdfClient from '@/app/pdftools/split-pdf/SplitPdfClient';
import ImageToPdfClient from '@/app/pdftools/image-to-pdf/ImageToPdfClient';
import PDFToImageClient from '@/app/pdftools/pdf-to-image/PDFToImageClient';
import ImageCompressorClient from '@/app/pdftools/image-compressor/ImageCompressorClient';
import DeveloperWorkbench from '@/components/tool-workbench/DeveloperWorkbench';
import { isDeveloperRoute } from '@/lib/localized-developer-routes';
import { isFinanceRoute } from '@/lib/localized-finance-routes';
import { localizedFinancePages } from '../LocalizedFinancePages';

type Props = { params: Promise<{ locale: string; slug?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(locales) as Locale[]).flatMap((locale) =>
    pageIds.map((page) => ({
      locale,
      slug: localizedRoutes[page][locale] ? localizedRoutes[page][locale].split('/') : [],
    })),
  );
}

async function resolvePage(params: Props['params']) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const id = pageFromSlug(locale, slug);
  if (!id) notFound();
  return { locale, id, path: localizedPath(locale, id), copy: pageCopy(locale, id) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id, path, copy } = await resolvePage(params);
  const { title, description } = copy;
  return {
    title,
    description,
    alternates: { canonical: path, languages: languageAlternates(id) },
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'Toolioz',
      type: 'website',
      locale: locales[locale].og,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

function audioPage(mode: AudioToolMode) {
  const tool = AUDIO_TOOLS.find((item) => item.mode === mode)!;
  return function AudioPage() { return <AudioWorkbench tool={tool} />; };
}

const pages = {
  home: PortalClient,
  finance: FinanceClient,
  developer: DevToolsClient,
  directory: ToolsLibraryClient,
  pdf: PDFToolsClient,
  audio: AudioToolsDirectory,
  audioConvert: audioPage(audioPageModes.audioConvert),
  audioCompress: audioPage(audioPageModes.audioCompress),
  audioTrim: audioPage(audioPageModes.audioTrim),
  audioJoin: audioPage(audioPageModes.audioJoin),
  audioNormalize: audioPage(audioPageModes.audioNormalize),
  percentage: ({ locale }: { locale: Locale }) => <PercentageToolPage kind="percentage" locale={locale} />,
  sip: SIPClient,
  json: JsonFormatterClient,
};

const standalonePdfPages = {
  'merge-pdf': MergePdfClient,
  'split-pdf': SplitPdfClient,
  'image-to-pdf': ImageToPdfClient,
  'pdf-to-image': PDFToImageClient,
  'image-compressor': ImageCompressorClient,
} satisfies Record<StandalonePdfRoute, React.ComponentType>;

export default async function LocalizedPageRoute({ params }: Props) {
  const { locale, id, path, copy } = await resolvePage(params);
  if (isFinanceRoute(id)) {
    const Page = localizedFinancePages[id];
    return <Page locale={locale} />;
  }
  const isAudio = Object.hasOwn(audioPageModes, id);
  const isPdf = isPdfRoute(id);
  const isDeveloper = isDeveloperRoute(id);
  const developerTool = isDeveloper ? getNewTool(id, 'dev') : undefined;
  const isToolPage = id === 'percentage' || id === 'sip' || id === 'json' || isAudio || isPdf || isDeveloper;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': isToolPage ? 'WebApplication' : id === 'home' ? 'WebPage' : 'CollectionPage',
    name: copy.title,
    description: copy.description,
    inLanguage: locales[locale].lang,
    url: absoluteUrl(encodeURI(path)),
    ...(isToolPage && {
      applicationCategory: isAudio || developerTool?.group === 'image' ? 'MultimediaApplication' : isPdf ? 'UtilitiesApplication' : id === 'json' || isDeveloper ? 'DeveloperApplication' : 'FinanceApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    }),
  };

  if (isDeveloper) {
    if (!developerTool) notFound();
    return <><JSONLD data={structuredData} /><DeveloperWorkbench tool={developerTool} /></>;
  }

  if (isStandalonePdfRoute(id)) {
    const Page = standalonePdfPages[id];
    return <><JSONLD data={structuredData} /><Page /></>;
  }
  if (isPdfRoute(id)) {
    const tool = getNewTool(id, 'pdf');
    if (!tool) notFound();
    return <><JSONLD data={structuredData} /><PdfWorkbench tool={tool} /></>;
  }
  const Page = pages[id];
  return (
    <>
      <JSONLD data={structuredData} />
      <Page locale={locale} />
    </>
  );
}
