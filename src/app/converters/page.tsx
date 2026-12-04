import { JSONLD } from '@/components/ui/JSONLD';
import { buildCollectionPageJsonLd, buildPageMetadata } from '@/lib/seo';
import { ClusterHub } from '@/components/hub/ClusterHub';

export const metadata = buildPageMetadata({
  title: 'Converters',
  description:
    'Count days, estimate trip fuel cost, calculate running pace and transfer time, and convert number bases or Morse code.',
  path: '/converters',
  keywords: ['date difference calculator', 'running pace calculator', 'trip fuel cost calculator', 'data transfer time calculator', 'time duration calculator', 'number base converter', 'roman numeral date converter', 'morse code translator', 'plate calculator'],
});

export default function Page() {
  return (
    <>
      <JSONLD
        data={buildCollectionPageJsonLd({
          name: 'Converters',
          description: 'Date and time, running pace, trip fuel cost, data transfer, number bases, Roman dates, Morse audio, and barbell plates.',
          path: '/converters',
        })}
      />
      <ClusterHub
        prefix="/converters"
        eyebrow="Everyday converters"
        title="Converters"
        highlight="and calculators"
        subtitle="Count days, find your running pace, estimate fuel cost, or convert time, data units, and number bases."
        groupTitle="Everyday tools"
        groupDescription="Convert values and check the result in your browser."
        searchPlaceholder="Search date difference, running pace, fuel cost…"
      />
    </>
  );
}
