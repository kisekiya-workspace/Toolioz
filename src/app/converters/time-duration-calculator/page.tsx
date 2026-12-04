import { ToolJsonLd } from '@/components/tools/ToolJsonLd';
import { buildPageMetadata } from '@/lib/seo';
import TimeDurationClient from './TimeDurationClient';

const path = '/converters/time-duration-calculator';
const title = 'Time Duration Calculator';
const description = 'Find the hours and minutes between two clock times on the same day or across midnight.';

export const metadata = buildPageMetadata({ title, description, path });

export default function Page() {
  return (
    <>
      <ToolJsonLd
        name={title}
        description={description}
        path={path}
        steps={[
          { name: 'Enter two clock times', text: 'Set the start and end time.' },
          { name: 'Choose the end day', text: 'Select the next-day option if the end is on the following day.' },
        ]}
        faqs={[
          { question: 'How long is it from 10:30 PM to 6:15 AM the next day?', answer: 'The difference is 7 hours and 45 minutes, or 465 minutes.' },
        ]}
        breadcrumbs={[{ name: 'Converters', url: '/converters' }, { name: title, url: path }]}
      />
      <TimeDurationClient />
    </>
  );
}
