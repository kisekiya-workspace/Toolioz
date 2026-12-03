import { buildPageMetadata } from '@/lib/seo';
import ResumeAtsChecker from '../ResumeAtsChecker';

export const metadata = buildPageMetadata({
  title: 'Local ATS Resume Checker',
  description: 'Check extracted resume text, common section headings, and job keywords from a PDF, DOCX, or TXT file in your browser.',
  path: '/resume-builder/ats-check',
  keywords: ['local ATS resume checker', 'resume keyword checker', 'resume parsing check'],
});

export default function AtsCheckPage() {
  return <ResumeAtsChecker />;
}
