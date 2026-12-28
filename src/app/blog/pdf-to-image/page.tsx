import type { Metadata } from 'next';
import Link from 'next/link';
import { HandwrittenArticle } from '@/components/blog/HandwrittenArticle';
import { JSONLD } from '@/components/ui/JSONLD';
import { buildArticleMetadata } from '@/lib/seo';

export const metadata: Metadata = buildArticleMetadata({
  title: 'Turn a PDF into page images',
  description:
    'A practical walkthrough for turning PDF pages into PNG or JPEG files when a form, slide, or chat will not take the PDF itself.',
  path: '/blog/pdf-to-image',
  modifiedTime: '2026-12-28',
});

export default function PdfToImageArticlePage() {
  return (
    <HandwrittenArticle>
      <JSONLD
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'I have a PDF and they want pictures of the pages',
          dateModified: '2026-12-28',
          author: { '@type': 'Organization', name: 'Toolioz', url: 'https://toolioz.com/about' },
          mainEntityOfPage: 'https://toolioz.com/blog/pdf-to-image',
        }}
      />

      <h1>I have a PDF and they want pictures of the pages</h1>

      <p>
        You already have the document. The annoying part is the destination. A slide deck wants a picture. A chat
        wants a picture. A form says “upload JPG or PNG” and then sits there looking at your PDF like you brought
        the wrong species of file. So you start hunting for a converter, and half the results want you to upload
        a marksheet, an invoice, or a scan of an ID to a server you will never see.
      </p>
      <p>
        That worry is reasonable. If the file is ordinary, upload-and-wait is merely inconvenient. If the file is
        personal, it is a second copy of your paperwork sitting on someone else’s disk. The conversion itself is
        not magic. A PDF is a set of drawing instructions. An image is a rectangle of pixels. Something has to
        paint the page, then save the painting. That painting can happen in the browser tab you already have open.
      </p>
      <p>
        This page is about that job: get pictures of the pages, keep them readable, and know when a picture is
        the wrong thing to send. If you just want the tool, it is the{' '}
        <Link href="/pdftools/pdf-to-image">PDF to image converter</Link>. The rest is the stuff people usually learn
        after the first blurry download.
      </p>

      <h2>What you actually get after conversion</h2>
      <p>
        After a PDF becomes images, the text is no longer text. You cannot click a sentence and copy it. Links
        stop being links. A form field becomes ink on a picture. That is fine when the other person only needs to
        look at the page. It is a bad trade when they still need to search the document, or when a screen reader
        has to read it.
      </p>
      <p>
        People mix this up with “extract the photos from the PDF.” Those are different jobs. Extraction would
        pull out a JPEG that was already stored inside the file, at whatever size the camera or scanner used.
        Rendering paints the whole page, including headings, stamps, and table lines. If you need the original
        camera photo, rendering is the long way around. If you need the page as a reader sees it, rendering is
        the job.
      </p>
      <p>
        Keep the PDF until the pictures are accepted. Forms reject files for boring reasons: too many pixels,
        too many megabytes, wrong extension. Having the original means you can convert again at another size
        without rescanning anything.
      </p>

      <h2>PNG or JPEG, without the folklore</h2>
      <p>
        If the page is mostly type, a table, a form, or a diagram, start with PNG. PNG keeps the pixels that
        were drawn. Letters stay sharp. If the page is a scan of a photograph, or a full-bleed picture, JPEG is
        usually smaller and still looks fine at chat size. JPEG is lossy. Around small letters you can see a
        little fuzz if you zoom in. That fuzz is the format doing what it was designed to do.
      </p>
      <p>
        A common mistake is converting a text page to JPEG “because JPEG is smaller,” then wondering why the
        8-point footnote looks chewed. Another is saving a photo scan as a huge PNG and then fighting a 2 MB
        upload cap. Match the format to the page, not to a habit.
      </p>
      <p>
        On Toolioz the choice is just PNG or JPEG. There is no WebP export on that page. If a portal still
        rejects WebP, that is one less surprise.
      </p>

      <h2>The 1x, 2x, and 3x buttons are about pixels, not magic quality</h2>
      <p>
        PDF pages are measured in points. A point is 1/72 of an inch. At 1x, one point becomes one pixel, so a
        US Letter page lands around 612 by 792 pixels. That is a preview. It is not what you want if someone
        will pinch-zoom a stamp. At 2x the same page is about 1224 by 1584. At 3x it is about 1836 by 2376.
        The file gets heavier because both width and height grow.
      </p>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/pdf-to-image-scale.svg"
          alt="PDF to image scale multiplies page pixels"
          width={800}
          height={420}
        />
        <figcaption>Scale changes pixel size. PNG versus JPEG is a separate decision.</figcaption>
      </figure>
      <p>
        The default on the converter is 2x, which is a decent middle for slides, email, and reading on a laptop.
        Use 1x when you only need to see that the right pages came out. Use 3x when the page has tiny type or
        someone will inspect a signature. If 3x fails, the page is probably too large for a browser canvas. Drop
        to 2x. The tool will not allocate an unbounded bitmap just because a poster PDF asked nicely.
      </p>
      <p>
        Scale cannot invent detail a scan never stored. If the PDF is a soft phone photo of a receipt, 3x only
        enlarges the softness. Vector text and line art do get sharper, because the renderer redraws them at the
        new size. Mixed pages improve only in the sharp parts.
      </p>

      <h2>Doing it without sending the file away</h2>
      <p>
        Open the converter, choose the PDF, pick format and scale, and convert. The file stays in the tab. A few
        limits exist so a phone browser does not freeze: the PDF should be under 60 MB, and one run handles up
        to 30 pages. A longer packet should be split first. There is a{' '}
        <Link href="/pdftools/split-pdf">split PDF</Link> page for that, and a longer note on{' '}
        <Link href="/blog/split-pdf-files">how page ranges work</Link> if you only need part of the file.
      </p>
      <p>
        Password-protected PDFs will not convert. Unlock the file in a reader, save an unlocked copy, and use
        that copy. Guessing passwords is not a feature, and it should not be.
      </p>
      <p>
        After conversion, open one page at 100% and read the smallest line. Thumbnails lie. A page that looks
        fine as a postage stamp can fall apart when someone actually tries to read the account number. If the
        type is soft, raise the scale or switch from JPEG to PNG before you send anything.
      </p>
      <p>
        Downloads are named with the page number, which helps when a folder sorts by name. If the form asked
        for page 3, download page 3. You do not owe anyone a 30-image zip of a document they will never open.
      </p>

      <h2>When converting to images makes the problem worse</h2>
      <p>
        If the next step still wants a PDF, stay in PDF. Combining files belongs on{' '}
        <Link href="/pdftools/merge-pdf">merge PDF</Link>. Turning photos into a PDF belongs on{' '}
        <Link href="/pdftools/image-to-pdf">image to PDF</Link>. Rasterizing pages and then rebuilding a PDF is how
        sharp text becomes a stack of pictures. Print shops that asked for a press-ready PDF usually want fonts
        and vectors, not JPEGs of each page.
      </p>
      <p>
        Converting to images is also a poor way to shrink a file. Vector text becomes pixels, and the result is
        often larger. If a PDF is heavy, the weight is usually sitting in the photos inside it. Fix those, or
        use a compressor that understands PDF structure. A picture of the page is a different product.
      </p>
      <p>
        If what you really wanted was a product photo without its backdrop, start from the photo. Rendering a
        PDF of that photo first only adds another generation of pixels. The{' '}
        <Link href="/blog/remove-background-image">background removal notes</Link> cover that other job.
      </p>

      <h2>A short check before you hit send</h2>
      <p>
        Confirm the destination still wants pictures. Confirm the format. Confirm the smallest type is readable
        at the size they will see. Confirm you still have the PDF. If a page looked wrong, compare it with the
        same file in a normal reader. Missing fonts and odd color can be document problems, not a reason to
        upload the file to the first converter that promised “HD” in the title.
      </p>
      <p>
        And if the upload cap is still in the way after a sensible JPEG export, compress that JPEG once, from
        the converted file, and look at the type again. Do not convert, compress, convert, and compress. Each
        extra JPEG pass spends quality you cannot get back. There is a separate write-up on{' '}
        <Link href="/blog/compress-images-web">compressing images for a size cap</Link> if that is now the real
        problem.
      </p>
      <p>
        The converter is here when you want it:{' '}
        <Link href="/pdftools/pdf-to-image">toolioz.com/pdftools/pdf-to-image</Link>. Use 2x and PNG for a first pass
        on a text page. Change one thing at a time after you have looked at the result.
      </p>
    </HandwrittenArticle>
  );
}
