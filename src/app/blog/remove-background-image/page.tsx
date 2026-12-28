import type { Metadata } from 'next';
import Link from 'next/link';
import { HandwrittenArticle } from '@/components/blog/HandwrittenArticle';
import { JSONLD } from '@/components/ui/JSONLD';
import { buildArticleMetadata } from '@/lib/seo';

export const metadata: Metadata = buildArticleMetadata({
  title: 'Remove a photo background locally',
  description:
    'When a local cutout is enough, when it is not, and how to finish a transparent PNG without sending the picture to a stranger’s server.',
  path: '/blog/remove-background-image',
  modifiedTime: '2026-12-28',
});

export default function RemoveBackgroundArticlePage() {
  return (
    <HandwrittenArticle>
      <JSONLD
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'I need the background gone, and I do not want to upload the photo',
          dateModified: '2026-12-28',
          author: { '@type': 'Organization', name: 'Toolioz', url: 'https://toolioz.com/about' },
          mainEntityOfPage: 'https://toolioz.com/blog/remove-background-image',
        }}
      />

      <h1>I need the background gone, and I do not want to upload the photo</h1>

      <p>
        You have a picture of a product, a logo, or a person against a wall, and the next place it needs to go
        wants the subject sitting on transparency. Then the search results fill up with one-click removers. Some
        of them are genuinely good. Many of them also want the file on their servers, shrink the free download
        to a thumbnail, or stamp a watermark across the thing you were trying to sell.
      </p>
      <p>
        If the photo is a holiday snap, maybe you do not care. If it is an unreleased product, a client’s
        packaging, or a portrait you would not post publicly, uploading it to a random cutout site is a real
        decision, not a tiny technical step. You are allowed to want the work to happen on your own machine.
      </p>
      <p>
        The honest version of this page: a local cutout is enough when the backdrop is simple. It is not a
        substitute for a portrait model when the photo is hair, glass, and a busy street. The Toolioz{' '}
        <Link href="/design/background-remover">background remover</Link> is the first kind of tool. It says so on
        the page. I would rather you know that before you spend twenty minutes fighting a photo it was never
        going to love.
      </p>

      <h2>What “remove the background” actually changes</h2>
      <p>
        The useful download is a PNG with transparency. In the preview, a checkerboard stands in for the pixels
        that will disappear. A white or black preview color is only there so you can see the edge. It is not
        painted into the file. If a shop listing later needs a white backdrop, put the PNG on white in the
        layout. Baking white in during export makes the next background change harder.
      </p>
      <p>
        JPEG cannot store that transparency. If you save the cutout as JPEG, the missing background fills with
        a solid color and the work is undone. Keep the PNG as the master. Make a JPEG copy only if a portal
        cannot read PNG.
      </p>
      <p>
        Toolioz does the first pass by looking at the colors on the border of the image and treating similar
        connected pixels as backdrop. That is why a bottle on seamless paper works, and why a patterned sofa
        does not. The analysis runs on a smaller copy so it stays responsive. The download is rebuilt at the
        original pixel size. Nothing about that pipeline needs your photo to leave the tab.
      </p>

      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/remove-background-simple-backdrop.svg"
          alt="Simple backdrop versus busy scene for cutout"
          width={800}
          height={420}
        />
        <figcaption>A plain field that reaches the edges is the easy case. Hair and clutter are not.</figcaption>
      </figure>

      <h2>Start with a photo this method can actually see</h2>
      <p>
        Before you upload anything, look at the edges. Does the subject clearly separate from a plain field?
        Does that field reach the border of the picture? Is the light even? If yes, continue. If the subject is
        standing in a crowd, or the hair is a cloud of flyaways against trees, stop. A brush can clean a corner.
        It cannot invent a studio shot you did not take.
      </p>
      <p>
        The file needs to be JPEG, PNG, or WebP, under 25 MB, and not enormous in pixels: 16 megapixels, and no
        side longer than 8192. HEIC from a phone often needs converting first. If a photo is too large, scale it
        down before the cutout. Keep the original in a folder. The cutout only needs the pixels the destination
        will show.
      </p>
      <p>
        JPEG blocks around a product on a white sweep make edges harder. If you can start from a PNG or a
        high-quality original, do that. Compressing first, then cutting out, is the wrong order. Cut out from
        the better file. Compress a separate opaque copy later if a size cap shows up. The{' '}
        <Link href="/blog/compress-images-web">image compression notes</Link> are about that later problem, not this
        one.
      </p>

      <h2>The first automatic pass is a draft</h2>
      <p>
        After the image opens, the page runs a first separation at strength 35. Toggle Cutout and Original. You
        are looking for holes in the subject, leftover corners, and a halo. If too much subject vanished, lower
        the strength and recalculate. If islands of wall remain, raise it and recalculate. The slider does
        nothing until you recalculate. That is easy to miss.
      </p>
      <p>
        Then paint. Remove erases leftover backdrop. Keep puts subject pixels back. Zoom in before the careful
        strokes. Fit-to-screen hides one-pixel mistakes that a dark website header will later reveal. Brush
        size is a percent of the image. Undo takes back the last stroke. You get 100 strokes, which is plenty
        if the automatic pass was close, and not plenty if you are trying to redraw a person by hand.
      </p>
      <p>
        Softness changes how harsh the outline feels. Graphics and type usually want a harder edge. A product
        photo can take a little softness. If letters look melted, turn softness down and export again.
      </p>

      <h2>When you should not force this tool</h2>
      <p>
        Hair, fur, glass, smoke, and motion blur are partial coverage. A hard mask cannot describe them well.
        Similar foreground and background colors are the other failure: a white shirt on a white wall, a black
        bag on a black floor. The page will warn you if almost nothing was kept, or if almost everything was
        kept. Believe the warning. Downloading anyway gives you either a PNG that still looks like the original,
        or a PNG that lost the product.
      </p>
      <p>
        A neural background remover is the better class of tool for a difficult portrait. Those models can also
        upload the file, which is the trade you were trying to avoid. If the photo is hard and the privacy
        concern is high, reshoot on a plain wall. That sounds old-fashioned. It still beats an hour of brushing.
      </p>
      <p>
        Already-transparent PNGs are a special case. If the borders are already empty, the automatic pass has
        less to learn. Use Remove to clean leftover bits. Do not expect a second miracle on a cutout that was
        already messy.
      </p>

      <h2>Check the PNG on the real destination</h2>
      <p>
        A checkerboard hides some halos. A dark header, a colored shop theme, or a printed catalog page will
        not. After download, place the PNG where it will actually live. If you see a pale fringe, paint it out
        and export again. If you see a dark fringe on a light page, same fix.
      </p>
      <p>
        Keep the original photo. If the mask was too aggressive, start over from the original, not from the
        cutout. Running a cutout on a cutout stacks mistakes. Closing the tab throws away the working mask and
        the brush strokes, so download before you leave. There is no cloud bin of unfinished work, which is
        the point.
      </p>
      <p>
        If the next step is a PDF of product shots, decide whether that PDF needs transparency. Most catalogs
        sit on white. A transparent PNG placed on white is fine. A later render of that PDF page will be opaque
        again, so keep the PNG if another layout will need the cutout.
      </p>

      <h2>A calm way through one photo</h2>
      <p>
        Pick a simple source. Open the <Link href="/design/background-remover">background remover</Link>. Wait for
        the first pass. Toggle original and cutout. Recalculate once if the strength is wrong. Brush only what
        is left. Export the PNG. Look at it on the destination color. If the photo was the wrong kind of photo,
        stop and change the photo or the tool. That is not failure. That is matching the job to the picture.
      </p>
      <p>
        The sample image on the tool is a generated product-style graphic on a plain field. Use it if you want
        to see the controls before you risk a real file. Then come back with the photo that actually matters,
        and keep that photo on your machine.
      </p>
    </HandwrittenArticle>
  );
}
