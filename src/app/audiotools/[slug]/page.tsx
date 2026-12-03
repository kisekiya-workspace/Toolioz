import { notFound } from 'next/navigation';
import { AUDIO_TOOLS } from '@/lib/audio-tool-catalog';
import { JSONLD } from '@/components/ui/JSONLD';
import { buildBreadcrumbJsonLd, buildCalculatorJsonLd, buildPageMetadata } from '@/lib/seo';
import AudioWorkbench from '@/components/tool-workbench/AudioWorkbench';

export function generateStaticParams() {
  return AUDIO_TOOLS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const tool = AUDIO_TOOLS.find((entry) => entry.slug === slug);
  return tool ? buildPageMetadata({ title: tool.title, description: tool.description, path: tool.path, keywords: tool.keywords }) : {};
}

export default async function AudioToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const tool = AUDIO_TOOLS.find((entry) => entry.slug === slug);
  if (!tool) notFound();

  return <>
    <JSONLD data={[
      buildCalculatorJsonLd({ name: tool.title, description: tool.description, path: tool.path, applicationCategory: 'MultimediaApplication' }),
      buildBreadcrumbJsonLd([{ name: 'Home', url: '/' }, { name: 'Audio Tools', url: '/audiotools' }, { name: tool.shortTitle, url: tool.path }]),
    ]} />
    <AudioWorkbench tool={tool} />
  </>;
}
