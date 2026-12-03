import React from 'react';
import { JSONLD } from '@/components/ui/JSONLD';
import PDFToolsClient from './PDFToolsClient';
import { buildCollectionPageJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'PDF Tools | Compress, Merge, Split, Convert | Toolioz',
  description:
    'Compress, merge, split, rotate, and convert PDF files in your browser. Files stay on your device.',
  path: '/pdftools',
  keywords: [
    'merge pdf online free',
    'image to pdf converter',
    'client side pdf tools',
  ],
});

export default function PDFToolsLandingPage() {
  return (
    <>
      <JSONLD
        data={buildCollectionPageJsonLd({
          name: 'PDF tools',
          description: 'Browser-based PDF compression, merge, split, rotation, and image conversion.',
          path: '/pdftools',
        })}
      />
      <PDFToolsClient />
    </>
  );
}
