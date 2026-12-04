import { ToolJsonLd } from '@/components/tools/ToolJsonLd';
import { buildPageMetadata } from '@/lib/seo';
import RunningPaceClient from './RunningPaceClient';

const path = '/converters/running-pace-calculator';
const title = 'Running Pace Calculator';
const description = 'Calculate average running pace per kilometer and mile, average speed, and 5K and 10K finish times at the same pace.';

export const metadata = buildPageMetadata({ title, description, path });

export default function Page() {
  return (
    <>
      <ToolJsonLd
        name={title}
        description={description}
        path={path}
        steps={[
          { name: 'Enter your distance', text: 'Use kilometers or miles.' },
          { name: 'Enter your elapsed time', text: 'Enter hours, minutes, and seconds to see average pace and speed.' },
        ]}
        faqs={[
          { question: 'What pace is a 25-minute 5K?', answer: 'It is 5 minutes per kilometer, or about 8 minutes and 3 seconds per mile.' },
        ]}
        breadcrumbs={[{ name: 'Converters', url: '/converters' }, { name: title, url: path }]}
      />
      <RunningPaceClient />
    </>
  );
}
