import React from 'react';
import type { Metadata } from 'next';
import { JSONLD } from '@/components/ui/JSONLD';
import { buildCalculatorJsonLd, buildPageMetadata } from '@/lib/seo';
import ResumeGeneratorClient from '@/app/pdftools/resume-generator/ResumeGeneratorClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'ATS Resume Builder',
  description:
    'Build a single-column resume PDF, check what can be extracted from it, and edit or download LaTeX source in your browser.',
  path: '/resume-builder',
  keywords: [
    'resume builder',
    'ats friendly resume',
    'latex resume builder',
    'free resume generator',
    'resume format for freshers india',
  ],
});

export default function ResumeBuilderPage() {
  return (
    <>
      <JSONLD
        data={buildCalculatorJsonLd({
          name: 'ATS Resume Builder',
          description: 'Free resume maker with vector PDF export for applicant tracking systems.',
          path: '/resume-builder',
          applicationCategory: 'BusinessApplication',
        })}
      />
      <ResumeGeneratorClient />
    </>
  );
}
