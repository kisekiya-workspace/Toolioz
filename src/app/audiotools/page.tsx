import { buildCollectionPageJsonLd, buildPageMetadata } from '@/lib/seo';
import { JSONLD } from '@/components/ui/JSONLD';
import AudioToolsDirectory from './AudioToolsDirectory';

const description = 'Convert, compress, trim, join, and normalize audio in your browser. Listen to the result before downloading.';
export const metadata = buildPageMetadata({ title: 'Audio Tools', description, path: '/audiotools' });

export default function AudioToolsPage() {
  return (
    <>
      <JSONLD data={buildCollectionPageJsonLd({ name: 'Audio Tools', description, path: '/audiotools' })} />
      <AudioToolsDirectory />
    </>
  );
}
