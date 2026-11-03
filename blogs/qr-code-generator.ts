export const blog = {
  slug: 'qr-code-generator',
  title: 'QR code generator for URLs and text',
  description:
    'Explains static QR code generator encoding, level H error correction, logo excavate, and why generated codes do not expire.',
  keywords: [
    'qr code generator',
    'qr code generator url',
    'static qr code generator',
    'how qr codes work',
    'qr code error correction',
    'qr code with logo',
    'qr code generater',
    'qrcode generator',
    'create qr code png',
    'wifi qr code text',
  ],
  updated: 'November 2026',
  updatedIso: '2026-11-02',
  readTime: '21 min read',
  toolLabel: 'Open QR Code Generator',
  toolHref: '/tools/qr-generator',
  howTo: {
    name: 'How to use a QR code generator for a URL or text',
    description:
      'A static QR code generator encodes the typed string into a grid, draws it on a canvas at error correction level H, and downloads a PNG.',
    steps: [
      {
        name: 'Enter the payload',
        text: 'Type the URL or text the scan should open. Toolioz encodes that string directly. It does not host a file and does not sit between the scan and the destination.',
      },
      {
        name: 'Set size and contrast',
        text: 'Size runs from 128 px to 1024 px in steps of 32. Keep dark modules on a light background. Low contrast is the usual print failure.',
      },
      {
        name: 'Optional logo',
        text: 'A center image is allowed at 10% to 40% of the code. Excavate clears modules behind the logo. Level H is always on, which is the setting meant to survive a modest logo.',
      },
      {
        name: 'Download PNG and scan it',
        text: 'Save the PNG, then scan it with a phone camera before printing. A code that fails on screen will not improve on paper.',
      },
    ],
  },
  sections: [
    {
      heading: 'What a QR code generator actually encodes',
      body: [
        'A **QR code generator** turns a string into a square grid of modules. Toolioz draws that grid in the browser with [qrcode.react](https://www.npmjs.com/package/qrcode.react) at error correction level **H**, then downloads a PNG from the canvas. The payload is whatever was typed: a URL, plain text, or a Wi-Fi config string. The code is **static**. It does not expire, is not tracked, and cannot be pointed at a new URL later without printing a new code. The rest of this guide covers finder patterns, why level H is on, logo excavate, and the difference between encoding a PDF URL and hosting a PDF.',
        'QR means Quick Response. The symbol was standardized in [ISO/IEC 18004](https://www.iso.org/standard/62021.html). Three finder patterns in the corners tell a camera how the grid is oriented. A quiet zone of empty modules around the square keeps the finder from blending into nearby art. Data modules carry the payload plus Reed-Solomon redundancy so a damaged region can still decode.',
        'Nothing on the Toolioz [QR code generator](/tools/qr-generator) is a short link. There is no click counter and no redirect. A scanner that reads `https://example.com/menu` opens that address. If that site later moves, the printed code still contains the old string. That is the contract of a static code, and it is also the reason static codes are simple to reason about.',
        'Default preview text is `https://toolioz.com/tools`. Replace it. Printing the default is a common first-run mistake.',
      ],
      image: {
        src: '/blog/qr-code-anatomy.svg',
        alt: 'QR code generator grid with finder patterns and quiet zone',
        caption: 'Finders sit in three corners. The dashed margin is the quiet zone.',
      },
    },
    {
      heading: 'How to use the QR code generator in the browser',
      body: [
        'Use the QR code generator by typing a payload, setting size and colors, optionally adding a logo, then downloading a PNG. All of that runs in the tab. The string is not sent to Toolioz as a tracking event.',
        'Size is a slider from 128 to 1024 pixels, in steps of 32. On-screen previews at 256 px are enough to test a scan. Print jobs need more physical millimetres, not only more pixels. A 128 px PNG stretched to a poster becomes blurry modules. Export closer to 512 or 1024 when the code will be printed large, then keep module size above about 0.4 mm on paper.',
        'Foreground defaults to black. Background defaults to white. Invert that pair only after scanning a test print. Pale grey on white is the failure mode that looks stylish in a mockup and silent in a camera.',
      ],
      numbered: [
        'Open the [QR code generator](/tools/qr-generator).',
        'Replace the default URL with the real payload.',
        'Set size. Keep high contrast between foreground and background.',
        'Add a logo only if a test scan still succeeds with excavate on.',
        'Download PNG and scan it on more than one phone before a print run.',
      ],
      subheadings: [
        {
          heading: 'Does the QR code generator store the destination?',
          body: [
            'No. The PNG contains the encoded string. After download, Toolioz is not in the path from camera to website. Changing the website later does not update codes that were already printed.',
          ],
        },
      ],
    },
    {
      heading: 'Static QR code generator codes do not expire',
      body: [
        'A static QR code generator writes the payload into the symbol. There is no account, no monthly plan, and no switch that turns the code off. The PNG works as long as a scanner can see the modules and the destination still exists.',
        'Dynamic codes, sold by many print shops, encode a short URL on the vendor. The vendor then redirects. That is how a poster can change destination without a reprint, and how scans get counted. It is also how a code dies when the vendor account lapses. Toolioz does not offer that layer. If a reprint-free edit is required, a self-owned redirect such as `https://example.com/q/spring` can be encoded instead, and that path can be changed on the example.com server.',
        'Commercial use of a generated PNG is a property of the payload and of local law, not of an expiry clock on this page. The FAQ on the tool states the code encodes the text that was entered. It does not grant rights to someone else\'s trademark in a logo.',
        'Because the code is static, treat the payload as public. Anyone who photographs the poster has the URL or the Wi-Fi string. Do not encode a password that should stay secret unless the physical copy is controlled.',
      ],
      bullets: [
        'Static: payload lives in the modules. No Toolioz redirect.',
        'Dynamic (elsewhere): payload is a vendor short link that can be edited or billed.',
        'Self-owned redirect: encode a URL on a domain that can change later.',
        'Printed static codes are a snapshot. They do not follow site moves.',
      ],
    },
    {
      heading: 'QR code generator error correction level H',
      body: [
        'The Toolioz QR code generator always uses error correction **level H**. ISO defines four levels: L about 7%, M about 15%, Q about 25%, and H about 30% of codewords recoverable. Those percentages are codewords, not a promise that a logo of any size will scan.',
        'Level H is the right default when a center logo will cover modules. It is heavier than L: the same URL can need a higher symbol version, so the grid is denser. On a phone screen that extra density rarely matters. On a 20 mm sticker it can matter a lot. If a dense H symbol fails at small print sizes, remove the logo and print larger, rather than hoping a different aesthetic color will help.',
        'Reed-Solomon redundancy is why a coffee stain can still leave a readable code. It is also why covering the finder patterns fails even at H. Finders are how the camera locates the symbol. A logo that eats a corner finder is not "using" H. It is removing the frame the decoder needs.',
        'Official background on the symbol, including error correction, is on the [QR Code.com overview](https://www.qrcode.com/en/about/). Denso Wave created the format. The percentages above match that four-level table.',
      ],
      image: {
        src: '/blog/qr-error-correction-levels.svg',
        alt: 'QR code generator uses error correction level H',
        caption: 'Toolioz locks level H so a modest center logo has redundant codewords to spare.',
      },
      table: {
        caption: 'Error correction levels and when each is used',
        headers: ['Level', 'About how much can be restored', 'Typical use'],
        rows: [
          ['L', '7% of codewords', 'Clean screens, no logo'],
          ['M', '15%', 'Office print, menus'],
          ['Q', '25%', 'Folded flyers, some wear'],
          ['H (Toolioz)', '30%', 'Center logo, outdoor, stickers'],
        ],
      },
    },
    {
      heading: 'QR code generator logos and excavate',
      body: [
        'A QR code generator logo sits in the center. Toolioz accepts an image, scales it from 10% to 40% of the code, and can **excavate**: clear the modules behind the logo so the mark is not a muddy overlay.',
        'Excavate on: the logo sits in a hole. Modules under it are gone, and level H is what pays for that hole. Excavate off: the logo is painted on top of live modules. That can look noisier and can confuse a decoder that tries to read dark pixels in the logo as data.',
        'Forty percent is the slider maximum and is often too large. The on-page warning exists because a logo that covers finders or timing patterns will not scan, H or not. Start near 20%, excavate on, and raise only while a phone camera still locks instantly.',
        'Use a high-contrast mark with a simple silhouette. A photograph of a storefront at 40% is a blur that costs codewords. A one-color SVG or PNG mark at 15% is the usual success case. Supported picks on the form are PNG, JPG, and SVG, read through a file input into a data URL.',
      ],
      bullets: [
        'Keep the logo away from the three finder squares.',
        'Leave excavate on unless a test scan is clearly better without it.',
        'Stay nearer 20% than 40% until several phones agree.',
        'Do not put important type in the logo. Cameras are reading modules, not the brand.',
      ],
    },
    {
      heading: 'Contrast and size for a printed QR code generator PNG',
      body: [
        'Print a QR code generator PNG with dark modules on a light field and a quiet zone of several modules of empty margin. The download is a canvas PNG. It is not an SVG, so scaling far beyond the exported pixel size softens edges.',
        'Foreground and background are color pickers. Avoid red modules on black, light grey on white, and any pair that fails WCAG-style contrast even if accessibility formulas are not the scanner\'s metric. Many cameras key on luminance. Yellow on white is a luminance miss.',
        'Test on the device class that will scan: older phones, outdoor glare, and a lock screen camera, not only the designer\'s flagship in a dark room. A code that needs three attempts on the designer\'s desk will fail on a poster at dusk.',
        'The PNG is named `qrcode.png`. It is a new file each download from `canvas.toDataURL("image/png")`. Transparent backgrounds are not the export path. The preview sits on a white padded board so a PNG viewer does not composite the code onto black.',
      ],
    },
    {
      heading: 'QR code generator payloads URLs text and Wi-Fi',
      body: [
        'A QR code generator payload is a string. URLs should include the scheme, `https://`, so scanners open a browser instead of a search. Text payloads show as text. Wi-Fi payloads use a documented `WIFI:` format that many camera apps understand. Toolioz does not build that string for the operator. It encodes whatever is in the box.',
        'A "PDF QR code" in marketing pages is almost always a URL that happens to point at a PDF on some host. Toolioz does not upload or host a PDF. Encode the public URL of the PDF after that file lives somewhere the scanner can fetch. For a private marksheet, that is often the wrong design: the URL is then as public as the poster.',
        'Long payloads make denser versions. A 2000-character JSON blob will produce a noisy grid that small print cannot carry. Prefer a short URL. Less data in the box usually means a more reliable scan at small print sizes.',
        'Unicode in the box follows the library\'s byte encoding. Test any non-Latin payload by scanning, not by trusting the preview art. If a scanner shows mojibake, shorten the string or keep to ASCII URLs.',
      ],
      table: {
        caption: 'What the Toolioz QR code generator encodes versus what it does not host',
        headers: ['Typed payload', 'What the PNG contains', 'What Toolioz does not do'],
        rows: [
          ['https://example.com/menu', 'That URL', 'No click tracking'],
          ['WIFI:T:WPA;S:Guest;P:secret;;', 'That Wi-Fi string', 'No password vault'],
          ['https://cdn.example.com/file.pdf', 'A URL to a PDF', 'No PDF hosting'],
          ['Hello from the front desk', 'Plain text', 'No message inbox'],
        ],
      },
    },
    {
      heading: 'How to test a QR code generator PNG before printing',
      body: [
        'Test a QR code generator PNG on the phone camera, at the real size, in the real lighting, with the logo on if a logo will print. A pass in the web preview is not a pass on a matte flyer.',
        'Hold the phone at the distance a customer will use. A table tent is scanned from 30 cm. A window sticker is scanned from the sidewalk. If the camera hunts, enlarge the print or simplify the payload.',
        'Print one copy. Laminate or gloss can flare. Matte often scans more reliably outdoors. If a logo was excavated, confirm the hole did not eat a finder. If colors were branded, confirm luminance still looks like black-on-white to the camera.',
        'Keep the original PNG and the exact payload string in a text file. A reprint six months later should encode the same bytes. Recreating from memory is how a slash goes missing and the code 404s.',
      ],
      numbered: [
        'Scan on-screen at the export size.',
        'Scan a test print at the real physical size.',
        'Scan with a second phone and with glare if the poster will sit in a window.',
        'Confirm the opened URL or text is the intended payload.',
        'Archive the PNG and the payload string together.',
      ],
    },
    {
      heading: 'Common QR code generator mistakes',
      body: [
        'Common QR code generator mistakes are printing the default Toolioz URL, low contrast, a 40% logo over a finder, encoding a URL without `https://`, and assuming the code can be retargeted after print.',
        'Another miss is encoding a file:// or localhost URL that only works on one laptop. Scanners on other phones cannot reach that machine. Use a public https URL, or plain text if no network is required.',
        'Storing a Wi-Fi password in a lobby poster is convenient and public. Anyone who photographs it has the guest network. That may be acceptable. It is still a disclosure.',
        'Replacing a site path after printing a static code is not a Toolioz setting. Change DNS or a redirect on the domain, or print again. There is no dashboard of deployed codes because the PNG does not call home.',
      ],
      bullets: [
        'Replace the default preview URL.',
        'Keep dark modules on a light quiet zone.',
        'Do not cover finder patterns with a logo.',
        'Include https:// on web addresses.',
        'Scan a real print, not only the canvas.',
      ],
    },
    {
      heading: 'When not to use this QR code generator',
      body: [
        'Do not use this QR code generator when the destination must change weekly without a reprint, unless a self-owned redirect URL is encoded. This page will not edit a PNG that already left the building.',
        'Do not use it to "put a PDF inside the square." Capacity is a few kilobytes of text, not a 2 MB document. Host the PDF, then encode the URL, and accept that the URL is as public as the print.',
        'Do not use it as a tracker. There are no scan analytics here. If campaign metrics are required, use UTM parameters on a URL that is still encoded statically, or a separate analytics stack on the destination page.',
        'Medical, legal, or credential documents that must stay off posters should not be turned into public URLs just to fill this box. A split of a private PDF, as in the [split PDF files](/blog/split-pdf-files) guide, is a different job: making a smaller file for a portal, not broadcasting it.',
      ],
    },
  ],
  faqs: [
    {
      question: 'Do QR code generator codes on Toolioz expire?',
      answer:
        'No. The PNG is static. It encodes the typed string and does not call Toolioz when scanned. It works until the modules are unreadable or the destination itself is gone.',
    },
    {
      question: 'Does the QR code generator track scans?',
      answer:
        'No. There is no redirect and no click counter. A camera that reads a URL opens that URL. Campaign counts have to live on the destination site.',
    },
    {
      question: 'What error correction does the QR code generator use?',
      answer:
        'Level H, about 30% of codewords recoverable. That setting is locked so a modest center logo has redundancy. It does not make a 40% logo that covers a finder scannable.',
    },
    {
      question: 'What does excavate do on the QR code generator?',
      answer:
        'Excavate clears modules behind the center logo so the mark sits in a hole instead of painting over live data. Level H is what pays for that hole. Leave it on unless a test scan is clearly better without it.',
    },
    {
      question: 'Can the QR code generator encode a PDF file itself?',
      answer:
        'No. Encode a URL that points at a hosted PDF. Toolioz does not upload or host the document. A PDF URL on a poster is as public as the poster.',
    },
    {
      question: 'What size should a QR code generator PNG use for print?',
      answer:
        'Export 512 or 1024 px for large print, and keep each module around 0.4 mm or larger on paper. A 128 px PNG stretched to a poster goes soft. Always scan a test print.',
    },
    {
      question: 'Can a printed QR code generator PNG change destination later?',
      answer:
        'Not without a reprint, unless the encoded URL is a redirect on a domain the operator controls. Toolioz cannot edit a PNG that already left the tab.',
    },
    {
      question: 'Which colors work on a QR code generator symbol?',
      answer:
        'Dark modules on a light background. Luminance matters more than brand hue. Pale grey on white and yellow on white are the usual camera misses.',
    },
  ],
  sources: [
    {
      label: 'ISO/IEC 18004: QR Code bar code symbology',
      href: 'https://www.iso.org/standard/62021.html',
    },
    {
      label: 'QR Code.com: about the symbol',
      href: 'https://www.qrcode.com/en/about/',
    },
    {
      label: 'QR Code.com: error correction',
      href: 'https://www.qrcode.com/en/about/error_correction.html',
    },
    {
      label: 'MDN: HTMLCanvasElement.toDataURL',
      href: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toDataURL',
    },
    {
      label: 'qrcode.react package',
      href: 'https://www.npmjs.com/package/qrcode.react',
    },
  ],
};
