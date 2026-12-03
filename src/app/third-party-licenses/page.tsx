import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Third-Party Licenses',
  description: 'License notices and source links for the PDF, resume, LaTeX, and audio components distributed with Toolioz.',
  alternates: { canonical: 'https://toolioz.com/third-party-licenses' },
};

const notice = (name: string) => `/third-party-notices/${name}.txt`;

const sections = [
  {
    title: 'PDF and document tools',
    links: [
      ['pdf-lib', notice('pdf-lib')],
      ['@pdf-lib/fontkit', notice('fontkit')],
      ['PDF.js', notice('pdf-js')],
      ['Foxit standard fonts', notice('foxit-fonts')],
      ['Liberation fonts', notice('liberation-fonts')],
      ['Mammoth', notice('mammoth')],
      ['jsPDF', notice('jspdf')],
      ['JSZip (MIT option)', notice('jszip')],
    ],
  },
  {
    title: 'LaTeX and resume templates',
    links: [
      ['GlyphTeX engine license', notice('glyphtex-engine')],
      ['Tectonic compiler, TeX packages, and font sources', '/latex-compiler-notice.txt'],
      ['Jake’s Resume template and upstream attribution', notice('jakes-resume')],
    ],
  },
  {
    title: 'Audio tools',
    links: [
      ['Mediabunny', notice('mediabunny')],
      ['Mediabunny MP3 encoder', notice('mediabunny-mp3-encoder')],
      ['Mediabunny AAC encoder', notice('mediabunny-aac-encoder')],
      ['LAME license', notice('lame-copying')],
      ['LAME notice', notice('lame-notice')],
      ['FFmpeg license', notice('ffmpeg-copying')],
      ['FFmpeg notice', notice('ffmpeg-notice')],
      ['Codec source downloads and build instructions', '/audio-codecs-notice.txt'],
    ],
  },
];

export default function ThirdPartyLicensesPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12 sm:py-16">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Third-Party Licenses</h1>
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          License terms and source links for the third-party components listed below. Each notice applies to its named component.
        </p>
      </header>
      {sections.map(({ title, links }) => (
        <section key={title} className="border-t border-zinc-200 py-6 dark:border-zinc-800 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
          <h2 className="mb-3 text-base font-semibold sm:mb-0">{title}</h2>
          <ul className="space-y-2 text-sm">
            {links.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="inline-block py-1 underline decoration-zinc-400 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
