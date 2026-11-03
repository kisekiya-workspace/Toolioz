export const blog = {
  slug: 'merge-pdf-files',
  title: 'Merge PDF files without quality loss',
  description:
    'Explains how PDF merge copies pages without re-encoding and why print-to-PDF lowers quality. Covers order, passwords, and size.',
  keywords: [
    'merge pdf files',
    'combine pdf files',
    'merge pdf without losing quality',
    'how to merge pdf files',
    'merge pdf in browser',
    'does merging pdf reduce quality',
    'merge pdff',
    'merg pdf',
    'combine pdfs',
    'join pdf pages',
  ],
  updated: 'November 2026',
  updatedIso: '2026-11-02',
  readTime: '22 min read',
  toolLabel: 'Open Merge PDF',
  toolHref: '/pdftools/merge-pdf',
  howTo: {
    name: 'How to merge PDF files in the browser',
    description:
      'Merge PDF files by copying pages into one document in the chosen list order, without uploading the files to a server.',
    steps: [
      {
        name: 'Add at least two PDF files',
        text: 'Select two or more PDF files. Toolioz accepts up to 30 files, 75 MB each, and 200 MB combined. Each file must start with a %PDF- signature.',
      },
      {
        name: 'Put the list in the output order',
        text: 'The merged document follows the list from top to bottom. File one becomes the opening pages. File two is appended after those pages.',
      },
      {
        name: 'Run the merge in the browser',
        text: 'Start merge. pdf-lib copies each page object into a new document on the device. The files are not uploaded.',
      },
      {
        name: 'Check page count and text selection',
        text: 'Open the result. Page count should equal the sum of the source page counts. Drag-select a paragraph. Selectable text means the pages were copied, not printed to a bitmap.',
      },
      {
        name: 'Download the merged file',
        text: 'Save the merged PDF and keep the sources until that check passes. If a source is password-protected, unlock it before merging.',
      },
    ],
  },
  sections: [
    {
      heading: 'What merge PDF files actually do to pages',
      body: [
        '**Merge PDF files** by copying each source page into a new document. A correct merge does not reprint, rasterize, or recompress those pages, so text stays selectable and image DPI stays the same. Toolioz runs that copy in the browser with [pdf-lib](https://pdf-lib.js.org/), with a cap of 30 files, 75 MB per file, and 200 MB combined. Password-protected PDFs must be unlocked first. The rest of this guide explains page order, mixed sizes, why print-to-PDF damages quality, and how merge PDF files differ from an [image to PDF](/pdftools/image-to-pdf) workflow.',
        'A PDF page is not a screenshot. It is a content stream plus resources: fonts, images, color spaces, and optional form fields. The [ISO 32000](https://www.iso.org/standard/51502.html) model treats those objects as named pieces that a viewer draws. When software **merges PDF files** by copying pages, it copies those objects into a new page tree. The JPEG that sat on page 4 of a scan is the same JPEG bytes in the output.',
        'That is why a lossless merge cannot shrink a bundle. The output is roughly the sum of the inputs, minus a little duplicate catalog data. If a tool returns a merged file that is much smaller than the sources, it did extra work, usually compression or rasterizing. Merge and compress are different jobs. Keep them separate.',
        'Toolioz loads each file, checks for a `%PDF-` signature in the first 1024 bytes, then calls `copyPages` for every page index. Metadata on the sources is not copied into a new information dictionary. The download name is a sanitized `merged_` timestamp. Those limits are the contract of the [Merge PDF](/pdftools/merge-pdf) page, not marketing claims.',
      ],
      image: {
        src: '/blog/merge-pdf-page-copy.svg',
        alt: 'PDF merge copies page objects without re-encoding images',
        caption: 'A page-copy merge appends source page objects. It does not reprint the files.',
      },
    },
    {
      heading: 'How to merge PDF files in the browser',
      body: [
        'Merge PDF files in the browser by adding two or more PDFs, ordering the list, and running a local page copy. The files stay in tab memory. A network panel should not show the documents being posted to a server.',
        'Browser merge uses the [File API](https://developer.mozilla.org/en-US/docs/Web/API/File) to read bytes that the operating system already has. There is no queue on someone else\'s disk and nothing to delete later. That matters for contracts, marksheets, medical scans, and identity documents, which are the files people most often want to combine.',
        'Local merge still has memory limits. Thirty files and 200 MB combined is a practical ceiling for a tab on a laptop. A phone with a 180 MB scan set can stall even under that cap. If the tab freezes, split the set into two batches, merge each batch, then merge the two outputs.',
      ],
      numbered: [
        'Open the [Merge PDF](/pdftools/merge-pdf) page.',
        'Add at least two PDF files. Skip Word, images, and `.doc` exports that are not already PDF.',
        'Arrange the list in the order the pages should appear in the final document.',
        'Start merge and wait until the page reports a result.',
        'Open the download, confirm page count, and try selecting text on a born-digital page.',
      ],
      subheadings: [
        {
          heading: 'What counts as a valid file when merge PDF files run?',
          body: [
            'A valid input is a PDF with a `%PDF-` signature. A file renamed from `.docx` to `.pdf` fails that check. An empty 0-byte file fails too. Encrypted files fail at load with a password message. Unlock those files in the original viewer, then merge the unlocked copies.',
          ],
        },
      ],
    },
    {
      heading: 'Does merging PDF files reduce quality?',
      body: [
        'Merging PDF files does not reduce quality when the tool copies page objects. Quality drops when the tool prints, flattens, or recompresses pages on the way out. Toolioz copies pages and does not expose a quality slider on merge.',
        'Quality loss is a property of extra processing. Printing several PDFs to a new PDF sends every page through a print pipeline. That pipeline often rasterizes text, re-encodes images, and flattens transparency. The file can look slightly soft and sometimes gets larger. People then blame "the merge." The merge was a reprint.',
        'A second failure mode is a merger that compresses by default. If the control labeled merge includes a quality slider, it is not only merging. Compression belongs on a separate pass, and only on a copy, after the lossless combine is checked.',
        'Born-digital PDFs exported from a word processor or spreadsheet keep text as text after a page copy. Scanned PDFs are already images of pages. Merging those scans does not create searchable text and does not make them smaller. Optical character recognition is a different tool. Merge PDF files will not invent a text layer that the sources never had.',
      ],
      image: {
        src: '/blog/merge-pdf-print-vs-copy.svg',
        alt: 'Print to PDF rasterizes pages, page copy keeps vectors',
        caption: 'Page copy keeps searchable text. Print-to-PDF can turn pages into pictures.',
      },
      bullets: [
        'Selectable text after merge means the page stream was copied.',
        'A zoom to 400% that matches the source image means the JPEG was not re-encoded.',
        'A much smaller output usually means silent compression or rasterizing.',
        'A much larger output often means print-to-PDF or a page flattened to a high-resolution bitmap.',
      ],
    },
    {
      heading: 'Merge PDF files page order and mixed page sizes',
      body: [
        'Merge PDF files in list order: the first file in the list becomes the first pages of the output. Mixed A4 and Letter pages stay at their original sizes unless a tool normalizes them, which is a lossy resize.',
        'Page order is the most common user error and the easiest to fix. People attach files from a folder sort that does not match reading order: `scan-2.pdf` before `scan-10.pdf` in lexicographic sorts, or a covering letter sitting under the annexures. The merge does not guess intent. It follows the list.',
        'A PDF can hold mixed page sizes in one file. Copying pages keeps each page\'s media box. An A4 certificate followed by a US Letter form is valid. Forcing every page onto one sheet requires rendering and fitting, which is not a lossless merge. Toolioz keeps original sizes.',
        'Rotation is stored on the page. A scan that looks sideways in one viewer may already have a rotate flag. Copying the page copies that flag. If a page still looks wrong after merge, the source was stored that way. Rotate in a dedicated editor, then merge again.',
      ],
      table: {
        caption: 'What a page-copy merge keeps, and what it does not rewrite',
        headers: ['Property', 'After a page-copy merge', 'After print-to-PDF'],
        rows: [
          ['Page order', 'Same as the file list', 'Same as the print job order'],
          ['Text', 'Selectable if the source had text', 'Often flattened to pixels'],
          ['Image DPI', 'Unchanged', 'Often resampled'],
          ['Page size', 'Each source size is kept', 'Often one paper size'],
          ['File size', 'Near the sum of inputs', 'Unpredictable'],
        ],
      },
    },
    {
      heading: 'Password-protected files and merge PDF files limits',
      body: [
        'Merge PDF files that are encrypted only after they are unlocked. Toolioz rejects password-protected files at load. Other hard limits are 30 files, 75 MB per file, and 200 MB combined.',
        'Encryption is not a sticker on the filename. The PDF trailer points to an encryption dictionary. pdf-lib throws when that dictionary is present and no password is supplied. The Toolioz message asks for unlock first. That is the correct failure: merging should not silently drop security or guess a blank password.',
        'Size limits exist because the whole document set sits in browser memory as typed arrays, then again as a saved output. A 75 MB file is already large for a tab. Two hundred megabytes combined is enough for most form packs and too much for a low-memory phone. If a single scan is 80 MB, compress or split that scan before merge. The [Split PDF](/pdftools/split-pdf) page extracts page ranges from one document. It is the inverse operation, not a substitute for merge.',
        'The signature check stops obvious non-PDFs. It does not prove the file is a perfect ISO document. A truncated download that still contains `%PDF-` can fail later in `PDFDocument.load`. The error then is that the file could not be read, which is more honest than producing a partial merge.',
      ],
      bullets: [
        'Unlock protected PDFs in the original viewer, save an unlocked copy, then merge.',
        'Stay under 30 files per run. Merge batches, then merge the batch outputs.',
        'Stay under 75 MB per file and 200 MB combined.',
        'Do not rename Office files to `.pdf` and expect merge to convert them.',
      ],
    },
    {
      heading: 'Merge PDF files versus print to PDF',
      body: [
        'Merge PDF files with a page copy. Print to PDF is a reprint: the operating system draws each page and writes a new PDF from that drawing. Use print-to-PDF only when a reprint is the goal, such as flattening a form that must become a static sheet.',
        'Windows and macOS both offer "print" to a PDF printer. It is a reasonable way to capture a web page. It is a poor way to combine existing PDFs. Text that was selectable becomes an image of text. Vector logos become pixels. A second print of that result gets softer still, the same way a photocopy of a photocopy degrades.',
        'Some desktop suites merge by printing under the hood. A clue is a progress spinner that says "rendering pages" and an output that no longer allows copy-paste. Another clue is every page snapping to A4. If the job is an archive of original certificates, that is the wrong pipeline.',
        'Toolioz does not print. It copies. That is a smaller feature set than a full PDF editor, and that is the point. There is no watermark, no account, and no quality slider pretending to be merge. For the ISO object model itself, the [PDF Association](https://www.pdfa.org/resource/iso-32000-2-pdf-2-0/) tracks the current specification work.',
      ],
    },
    {
      heading: 'Merge PDF files versus image to PDF',
      body: [
        'Merge PDF files when the sources are already PDFs. Use [image to PDF](/pdftools/image-to-pdf) when the sources are JPG, PNG, WebP, or BMP photos. Combining photos with a PDF merger will fail the `%PDF-` signature check.',
        'Phone photos of marksheets are images. Putting those images into one PDF is conversion, not merge. Toolioz embeds JPEG bytes with `embedJpg` and PNG bytes with `embedPng`. WebP and BMP are drawn to a canvas and embedded as PNG. The page size becomes the pixel size of the image. That is the right tool for a stack of camera pages.',
        'Order of operations matters for size. Compress a camera JPEG first with the [image compressor](/pdftools/image-compressor), confirm the digits are still readable, then convert to PDF. A PDF cannot be smaller than the images inside it if those images are stored as-is. Merging five 8 MB photo-PDFs produces an 40 MB-class file. Compressing the photos to 400 KB each, then converting, produces a file a portal can accept.',
        'Do not convert PDFs to images and back in order to merge them. [PDF to image](/pdftools/pdf-to-image) is for exporting pages as PNG or JPEG. Running that export, then image-to-PDF, then merge, rasterizes text on purpose. Use that path only when a portal demands images, not when the goal is one PDF.',
      ],
      table: {
        caption: 'Which Toolioz page matches which source files',
        headers: ['Source files', 'Page to use', 'What the output is'],
        rows: [
          ['Two or more PDFs', '[Merge PDF](/pdftools/merge-pdf)', 'One PDF, pages copied'],
          ['JPG, PNG, WebP, BMP', '[Image to PDF](/pdftools/image-to-pdf)', 'One PDF, one image per page'],
          ['One PDF, too many pages', '[Split PDF](/pdftools/split-pdf)', 'A smaller PDF or page set'],
          ['Photos that are too heavy', '[Image compressor](/pdftools/image-compressor)', 'A JPEG, then convert if needed'],
        ],
      },
    },
    {
      heading: 'File size after merge PDF files',
      body: [
        'File size after merge PDF files is usually close to the sum of the inputs. Object streams can save a little. They cannot turn 80 MB of scans into a 2 MB email attachment without throwing information away.',
        'pdf-lib is told to `useObjectStreams: true` on save. That packs objects more tightly. The saving is catalog overhead, not image recompression. Treat any claim of "merge and shrink" as two features glued together.',
        'When a portal cap is 2 MB and the merged file is 18 MB, the work is upstream of merge. Re-export a spreadsheet as a real PDF instead of scanning the printout. Photograph pages in even light, crop, and compress the images, then convert. Split a 40-page pack into the pages the portal actually asked for.',
        'Email systems also cap attachments. Merging everything into one file is convenient for the sender and painful for the recipient if the result is 60 MB. Two 8 MB merged packs can be easier to send than one 16 MB file that a mailbox rejects. Convenience is not the same as a smaller byte count.',
      ],
    },
    {
      heading: 'How to check a lossless PDF merge',
      body: [
        'Check a lossless PDF merge in five steps: page count, text selection, zoom, file size, and interactive fields. If those pass, merge PDF files did not quietly reprint the sources.',
        'Page count is arithmetic. Three files of 2, 5, and 3 pages must produce 10 pages. A missing page is almost always an omitted file or a source that failed to load, not a mysterious compressor.',
        'Text selection is the fastest quality test on a born-digital page. Highlight a paragraph and paste it into a notes app. If paste is empty, that page was an image before merge, or the merge rasterized it. Compare with the same page in the source file. If the source was selectable and the output is not, the merge was a reprint.',
        'Zoom a detailed region of a scan to 400% in the source and in the output. Identical grain means identical image data. Softness only in the output means a re-encode. File size should not collapse. Forms and bookmarks are the weak spot of many mergers, including simple page copies: field name collisions and outline trees are easy to drop. Toolioz does not promise a perfect interactive form after merge. If the job is a fillable government form, test typing in the output before sending it.',
      ],
      numbered: [
        'Sum the source page counts and compare with the output.',
        'Select text on a page that was exported from a word processor.',
        'Zoom a signature or stamp to 400% and compare with the source.',
        'Compare file size with the sum of inputs. A collapse needs an explanation.',
        'If a source was fillable, type into the merged copy before filing it.',
      ],
    },
    {
      heading: 'Common merge PDF files mistakes',
      body: [
        'The common merge PDF files mistakes are print-to-PDF, wrong list order, merging photos as if they were PDFs, ignoring encryption, and compressing in the same step as merge.',
        'Wrong order is fixable: rebuild the list. Print-to-PDF is not fixable after the fact without going back to the real sources. Keep the original files until the merged copy has been opened and checked. A merge is cheap to run again. A lost original scan is not.',
        'Another mistake is merging a PDF that is already a merge of merges of scans, then wondering why the file is huge. Each generation can add wrapper objects. Start from the smallest set of original files that contain the pages needed.',
        'Do not send a merged file and delete the sources the same afternoon. Portals reject files for reasons that have nothing to do with merge: wrong filename pattern, old PDF version rumors, or a cap the sender did not read. The sources are the recovery path.',
      ],
      bullets: [
        'Printing several files to one PDF is not a merge.',
        'Photos need [image to PDF](/pdftools/image-to-pdf), not merge.',
        'Encrypted files need an unlocked copy first.',
        'A quality slider on a merge page is a compression step.',
        'Folder name order is not reading order. Check the list.',
      ],
    },
    {
      heading: 'When to split PDF files instead of merge',
      body: [
        'Split PDF files when a portal wants pages 2 to 5 of an existing document, or when a merged pack is too large to send. Merge concatenates. Split extracts. They are inverse tools, not competitors inside the same job. Range syntax and file-versus-printed page numbers are in [split PDF files and extract pages](/blog/split-pdf-files).',
        'A 40-page offer letter plus annexures is a merge job. A portal that asks for "degree certificate only" is a split job on that merged file, or better, a split on the original certificate PDF so the annexures never enter the upload. Uploading extra pages is how personal data leaks into the wrong inbox.',
        'If the only copy is a single scan of a whole file, split after checking that the scan is readable. Splitting does not improve a blurry page. It only isolates it.',
        'For long-term storage, keep original certificates as separate PDFs and merge only when a specific recipient asks for a pack. A merge is a derived file. The separate originals remain the canonical copies.',
      ],
    },
  ],
  faqs: [
    {
      question: 'Does merging PDF files reduce quality?',
      answer:
        'No, not when pages are copied as objects. Quality drops if the tool prints to PDF, flattens pages to images, or recompresses JPEGs. Toolioz copies pages with pdf-lib and does not apply a quality slider during merge.',
    },
    {
      question: 'How to merge PDF files without uploading them?',
      answer:
        'Use a browser merge that reads files through the File API and writes the result in the same tab. Toolioz merge runs in the browser, with limits of 30 files, 75 MB each, and 200 MB combined.',
    },
    {
      question: 'Can merge PDF files include password-protected documents?',
      answer:
        'Not until those documents are unlocked. Encrypted PDFs fail at load. Unlock them in the original viewer, save an open copy, then merge that copy.',
    },
    {
      question: 'Why is a merged PDF still large after merge PDF files?',
      answer:
        'A lossless merge is close to the sum of the inputs. Object streams save a little catalog overhead. Image bytes are copied. To hit a 2 MB cap, compress or recapture the sources, then merge, or split out unneeded pages.',
    },
    {
      question: 'How many files can merge PDF files combine at once on Toolioz?',
      answer:
        'Up to 30 PDF files in one run, each up to 75 MB, totaling at most 200 MB. Larger sets should be merged in batches, then those outputs merged.',
    },
    {
      question: 'Should photos be merged with merge PDF files?',
      answer:
        'No. JPG, PNG, WebP, and BMP files are not PDFs. Convert them with image to PDF, after compressing camera photos if a size cap applies. Merge is for files that are already PDF.',
    },
    {
      question: 'Do merge PDF files keep mixed A4 and Letter sizes?',
      answer:
        'Yes, on a page-copy merge. Each page keeps its media box. Forcing one paper size requires rendering and fitting, which is not lossless. Toolioz keeps original sizes.',
    },
    {
      question: 'Is print to PDF a valid way to merge PDF files?',
      answer:
        'It produces one PDF, but it is a reprint. Text can become pixels and images can be re-encoded. Use print-to-PDF to flatten a live page. Use page copy to combine existing PDFs.',
    },
  ],
  sources: [
    {
      label: 'ISO 32000-1: PDF 1.7',
      href: 'https://www.iso.org/standard/51502.html',
    },
    {
      label: 'PDF Association: ISO 32000-2',
      href: 'https://www.pdfa.org/resource/iso-32000-2-pdf-2-0/',
    },
    {
      label: 'MDN: File API',
      href: 'https://developer.mozilla.org/en-US/docs/Web/API/File',
    },
    {
      label: 'pdf-lib documentation',
      href: 'https://pdf-lib.js.org/',
    },
    {
      label: 'W3C File API',
      href: 'https://www.w3.org/TR/FileAPI/',
    },
    {
      label: 'Adobe PDF 1.7 reference (ISO 32000-1 text)',
      href: 'https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/PDF32000_2008.pdf',
    },
  ],
};
