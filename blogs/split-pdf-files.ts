export const blog = {
  slug: 'split-pdf-files',
  title: 'Split PDF files and extract pages',
  description:
    'Explains how split PDF files copy selected pages, range syntax such as 1-3, 5, and printed versus file page numbers.',
  keywords: [
    'split pdf files',
    'extract pages from pdf',
    'split pdf by page range',
    'how to split pdf files',
    'split pdf in browser',
    'extract pdf pages 1-3',
    'split pdff',
    'splt pdf',
    'seperate pdf pages',
    'pdf page extractor',
  ],
  updated: 'November 2026',
  updatedIso: '2026-11-02',
  readTime: '20 min read',
  toolLabel: 'Open Split PDF',
  toolHref: '/pdftools/split-pdf',
  howTo: {
    name: 'How to split PDF files and extract a page range',
    description:
      'Split PDF files by copying a 1-based page range into a new document in the browser, without uploading the file.',
    steps: [
      {
        name: 'Open one PDF',
        text: 'Select a PDF. Toolioz loads it with pdf-lib, reports the page count, and fills the range box with 1 through that count. Encrypted files fail at load.',
      },
      {
        name: 'Type the pages to keep',
        text: 'Use commas and hyphens, such as 1-3, 5, 8-10. Numbers are file pages, starting at 1 for the first object, not printed chapter numbers.',
      },
      {
        name: 'Extract selected pages',
        text: 'The tool copies those page objects into a new PDF. Unselected pages stay only in the original. The original file is not rewritten.',
      },
      {
        name: 'Check the output',
        text: 'Open the download. Page count should match the range. Select text on a born-digital page. Then keep the original until that check passes.',
      },
    ],
  },
  sections: [
    {
      heading: 'What split PDF files actually copy',
      body: [
        '**Split PDF files** by copying selected page objects into a new document. The original file is left alone. Toolioz does that copy in the browser with [pdf-lib](https://pdf-lib.js.org/), from one PDF, into one extracted PDF. A range such as `1-3, 5, 8-10` keeps those pages in that order. Encrypted files must be unlocked first. The rest of this guide covers range syntax, printed versus file page numbers, why a split is not a ZIP of every page, and how split PDF files differ from [merge PDF files](/blog/merge-pdf-files).',
        'A split is the inverse of a merge. Merge concatenates several documents. Split lifts a subset of pages from one document. Both operations, when done as page copies, keep text as text and image bytes as they were. Quality does not drop because nothing is reprinted. The [ISO 32000](https://www.iso.org/standard/51502.html) page tree is rebuilt around the pages that were asked for.',
        'Toolioz writes **one** output file. It does not burst every page into a ZIP. If the job is "one PDF per invoice," run the tool once per range, or merge later only if those extracts need to travel together again. The download name is a sanitized `extracted_pages_` timestamp.',
        'The UI mentions files up to 200 MB. There is no second compressor hiding in the split. A 180 MB scan set will still be large after extracting 40 of 40 pages. Extracting 3 of 40 can be much smaller, because the unused scans never enter the new file.',
      ],
      image: {
        src: '/blog/split-pdf-page-range.svg',
        alt: 'Split PDF files copy range 1-3, 5, 8-10 into one file',
        caption: 'Grey pages remain only in the original. The extract is one PDF, not a ZIP.',
      },
    },
    {
      heading: 'How to split PDF files in the browser',
      body: [
        'Split PDF files in the browser by opening one PDF, typing a range, and running a local page copy. The document is read through the [File API](https://developer.mozilla.org/en-US/docs/Web/API/File). A network panel should not show the file being posted.',
        'On load, pdf-lib reports `getPageCount()`. The range field is prefilled with `1-{count}`. That default copies every page, which is only useful as a sanity check. Replace it with the pages a portal actually asked for. Uploading extra annexures is how personal data lands in the wrong inbox.',
        'The extract button copies `pageIndices` in sorted numeric order. Typing `10, 2, 5` still emits pages 2, 5, then 10. Order in the box is not reading order. If a pack must open with page 10, that is a different job: extract 10, extract 2-5, then [merge PDF files](/pdftools/merge-pdf) in the desired list order.',
      ],
      numbered: [
        'Open the [Split PDF](/pdftools/split-pdf) page.',
        'Select one PDF. Confirm the reported page count matches the viewer.',
        'Replace the default `1-N` range with the pages to keep, such as `2-5, 9`.',
        'Extract selected pages and wait for the download control.',
        'Open the result, count pages, and try selecting text on a born-digital sheet.',
      ],
      subheadings: [
        {
          heading: 'What happens if split PDF files hit an encrypted document?',
          body: [
            'Load fails with a password message. Unlock the file in the original viewer, save an open copy, then split that copy. The tool does not prompt for a password and does not guess a blank one.',
          ],
        },
      ],
    },
    {
      heading: 'Split PDF files page range syntax',
      body: [
        'Split PDF files with comma-separated parts. A hyphen means an inclusive run. `1-3, 5, 8-10` keeps seven pages: 1, 2, 3, 5, 8, 9, and 10. Spaces around commas are ignored.',
        'Page numbers are **1-based** in the box and **0-based** inside pdf-lib. The parser subtracts one when it calls `copyPages`. Typing `1` copies the first object. Typing `0` is ignored, because the parser only accepts values from 1 through the page count.',
        'Out-of-range ends are clamped. On a 12-page file, `1-20` copies 1 through 12. That is silent, not an error. Read the output page count. If 20 pages were expected, the source did not have 20 pages.',
        'A backwards run such as `5-3` copies nothing for that part. The loop only walks `start` while it is less than or equal to `end`. Swap it to `3-5`. Empty parts from extra commas are skipped. Letters such as `abc` produce no indices. If every part is empty or invalid, the page reports that the range is not valid.',
      ],
      table: {
        caption: 'How Toolioz parses split PDF files ranges on a 12-page document',
        headers: ['Typed range', 'Pages copied', 'Notes'],
        rows: [
          ['1-3, 5, 8-10', '1, 2, 3, 5, 8, 9, 10', 'Usual form-pack extract'],
          ['1-12', 'All 12', 'Default after load, a full copy'],
          ['1-20', '1 through 12', 'End is clamped, no error'],
          ['5-3', 'None from this part', 'Walks forward only'],
          ['10, 2', '2, then 10', 'Output is sorted, not typed order'],
          ['0, abc', 'None', 'Invalid parts are skipped'],
        ],
      },
    },
    {
      heading: 'File page numbers when split PDF files run',
      body: [
        'Split PDF files against the **file** page index. Page 1 is the first object in the PDF, which is often a cover. Printed "page 1" in a chapter can be file page 5. Typing the printed number extracts the wrong sheet.',
        'Open the source in a viewer that shows "4 / 40" in the chrome, not only the number drawn in the footer. The chrome count is the file index. Footers can use Roman numerals, skipped covers, or a restart at each chapter. Those decorations are ink. They are not the index `copyPages` uses.',
        'A common miss: a portal wants "degree certificate, pages 2-3 of the scan." If the scan starts with a blank camera frame, file page 1 is that blank. The certificate might be file pages 3-4. Look at thumbnails before typing.',
        'Another miss: extracting "the last page" by typing a remembered number from an older export. Re-check `getPageCount()` after load. Appendices grow. A range that used to mean the signature page can now mean a blank back sheet.',
      ],
      image: {
        src: '/blog/split-pdf-file-vs-printed.svg',
        alt: 'Split PDF files use file index not printed numbers',
        caption: 'Count from the first sheet in the viewer. Ignore numbers drawn on the page.',
      },
    },
    {
      heading: 'Does splitting PDF files reduce quality?',
      body: [
        'Splitting PDF files does not reduce quality when pages are copied as objects. Toolioz uses the same `copyPages` path as merge. Text stays selectable. JPEG scans stay at their original DPI. A quality slider is not part of this page.',
        'Quality drops only if a different tool reprints pages, flattens them to images, or compresses on the way out. If the extract looks soft, compare it with the same page in the source. Softness only in the extract means a reprint. Softness in both means the scan was already soft.',
        'Split does not add a text layer. A photographed marksheet remains an image of a marksheet. Optical character recognition is a different product. Extracting a blurry page isolates it. It does not sharpen it.',
        'File size of one extract is usually less than the source when pages are dropped. The parts of a full burst can add up to **more** than the original, because fonts and images that were shared once get copied into every new file. Toolioz avoids that trap by writing a single extract. Bursting 100 pages into 100 files is a different workflow and a different size curve.',
      ],
      bullets: [
        'Selectable text in the extract means the page stream was copied.',
        'A much smaller extract usually means pages were dropped, which is the point.',
        'A much larger extract of the same pages often means a reprint or a flatten.',
        'Shared fonts duplicated across many tiny files are why ZIP bursts bloat.',
      ],
    },
    {
      heading: 'Split PDF files versus merge PDF files',
      body: [
        'Split PDF files when one document has extra pages. [Merge PDF files](/blog/merge-pdf-files) when several documents must become one pack. They are inverse tools. Using the wrong one is the usual portal failure.',
        'A 40-page offer plus annexures is a merge job if those files are still separate. A portal that wants "degree only" is a split job on the scan that contains the degree and three other certificates. Splitting first, then uploading, leaks less than sending the whole bundle "just in case."',
        'Photos of pages are not PDFs. Convert them with [image to PDF](/pdftools/image-to-pdf) after [compressing images](/blog/compress-images-web) if a size cap exists. Then split only if that new PDF still has extra sheets. Split will reject a JPG because the name check and the PDF loader both fail.',
        'If a merged pack is too large to email, split out the pages the recipient needs instead of compressing a lossless merge into mush. Compression is a separate decision, described in the merge guide. Split is how unneeded scans leave the attachment.',
      ],
      table: {
        caption: 'Which Toolioz page matches which job',
        headers: ['Job', 'Page', 'Output'],
        rows: [
          ['Keep some pages of one PDF', '[Split PDF](/pdftools/split-pdf)', 'One extracted PDF'],
          ['Combine several PDFs', '[Merge PDF](/pdftools/merge-pdf)', 'One concatenated PDF'],
          ['Turn photos into a PDF', '[Image to PDF](/pdftools/image-to-pdf)', 'One PDF, one image per page'],
          ['Shrink camera JPEGs first', '[Image compressor](/pdftools/image-compressor)', 'A JPEG, then convert'],
        ],
      },
    },
    {
      heading: 'What split PDF files do not do',
      body: [
        'Split PDF files on Toolioz do not emit one file per page, do not pack a ZIP, do not split by bookmarks, and do not delete pages from the original. The original stays on disk exactly as it was. Only the new extract is downloaded.',
        'Bookmark or outline split is a different page in some suites. Toolioz copies numeric ranges, not chapter names. If the outline says "Chapter 4" starts on printed page 41, still type the **file** index for that start, after checking the viewer chrome.',
        'Delete-page mode in other tools writes a PDF minus the selection. Here, the inverse is used: type the pages to **keep**. To drop page 1, type `2-{count}`. To drop the last page, type `1-{count-1}`. There is no "every N pages" chunker on this screen.',
        'Form fields, links, and outlines can be incomplete after a page copy. A link that pointed at a page that was not copied goes nowhere useful. If the job is a fillable government form, type into the extract before sending it. Digital signatures on the source are not a reason to trust the extract as signed.',
      ],
    },
    {
      heading: 'How to check an extracted split of PDF files',
      body: [
        'Check split PDF files in four steps: page count, order, text selection, and whether the dropped pages are truly absent. If those pass, the extract is a page copy, not a reprint.',
        'Page count is arithmetic on the range. `2-5, 9` must produce 5 pages. If the file had 4 pages total, clamping will produce fewer. That is the clamped-range case, not a mysterious compressor.',
        'Order should be increasing file index. If the portal wants a different reading order, extract pieces and merge them. Do not expect the comma list to preserve typed order.',
        'Confirm the dropped content is gone. Open the last page of the extract. It should be the last page of the range, not a bonus sheet the parser clamped in. Keep the original until a portal accepts the extract. Portals reject files for filename rules that have nothing to do with split.',
      ],
      numbered: [
        'Count pages in the extract against the range.',
        'Check that order is sorted file-index order.',
        'Select text on a page that was exported from a word processor.',
        'Confirm extra certificates are not sitting after the last requested page.',
        'Keep the source PDF until the upload succeeds.',
      ],
    },
    {
      heading: 'Common split PDF files mistakes',
      body: [
        'The common split PDF files mistakes are typing printed numbers, leaving the default `1-N` range, expecting a ZIP of every page, and splitting photos that are not PDFs.',
        'Leaving `1-N` and downloading it produces a full copy with a new filename. That wastes time and does not remove annexures. Replace the box before extracting.',
        'Typing `5-3` then assuming the tool reversed the chapter is the backwards-range miss. Swap the numbers. The parser will not reverse a run.',
        'Deleting the original the same afternoon is the last mistake. A portal can still reject the extract for an unrelated cap. The source is the recovery path. Split is cheap to run again. A lost scan is not.',
      ],
      bullets: [
        'Use viewer chrome numbers, not footer numbers.',
        'Replace the default full-document range.',
        'Do not expect typed order to survive. Output is sorted.',
        'Photos need image to PDF first.',
        'Encrypted files need an unlocked copy first.',
      ],
    },
    {
      heading: 'When not to split PDF files',
      body: [
        'Do not split PDF files that already contain only the pages a recipient asked for. Extra encodes and extra copies are how catalogs drift. Send the original if it is already the right subset.',
        'Do not split as a substitute for compression. Dropping pages is the right size lever when the extra pages are unused. When every page is required and the file is still 18 MB, the work is upstream: recapture photos, compress images, or re-export a spreadsheet as a real PDF.',
        'Do not split a signed legal instrument if the recipient must verify the original signature. A page copy is a new document. It can be the right attachment for a portal. It is not the same bytes as the signed source.',
        'When the task is combining, go to merge. When the task is camera pages, go to image to PDF. Split is the middle of that pipeline: after conversion, before upload, when extra sheets must stay behind.',
      ],
    },
  ],
  faqs: [
    {
      question: 'How do split PDF files ranges such as 1-3, 5 work?',
      answer:
        'Commas separate parts. A hyphen is an inclusive run. 1-3, 5 keeps pages 1, 2, 3, and 5. Numbers are the file index starting at 1. Output order is sorted, not the order typed.',
    },
    {
      question: 'Do split PDF files upload the document?',
      answer:
        'No. pdf-lib copies pages in the browser. The File API reads the local file. The original on disk is not rewritten.',
    },
    {
      question: 'Can split PDF files open a password-protected PDF?',
      answer:
        'Not until it is unlocked. Load fails with a password message. Unlock in the original viewer, save an open copy, then split that copy.',
    },
    {
      question: 'Do split PDF files create one PDF per page?',
      answer:
        'No. Toolioz writes one extracted PDF with every selected page inside it. There is no ZIP burst on this page.',
    },
    {
      question: 'Why did split PDF files keep fewer pages than the range?',
      answer:
        'Ends past the last page are clamped. On a 12-page file, 1-20 copies 1 through 12. Backwards parts such as 5-3 copy nothing. Check the reported page count after load.',
    },
    {
      question: 'Do split PDF files follow printed page numbers?',
      answer:
        'No. Page 1 is the first object in the file. Covers and Roman numerals in the footer are ignored. Use the 4 / 40 style count in the viewer chrome.',
    },
    {
      question: 'Does splitting PDF files reduce quality?',
      answer:
        'No, when pages are copied as objects. Toolioz uses copyPages. Text stays selectable and image DPI stays the same. A quality slider is not part of split.',
    },
    {
      question: 'Should split PDF files run before or after merge?',
      answer:
        'Split a document that already has extra pages. Merge when several PDFs must become one pack. If photos are the source, convert to PDF first, then split if needed.',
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
  ],
};
