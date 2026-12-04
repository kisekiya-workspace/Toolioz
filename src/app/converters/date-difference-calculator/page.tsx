import { ToolJsonLd } from '@/components/tools/ToolJsonLd';
import { buildPageMetadata } from '@/lib/seo';
import DateDifferenceClient from './DateDifferenceClient';

const path = '/converters/date-difference-calculator';
const title = 'Date Difference Calculator';
const description = 'Count calendar days, weekdays, and weekend days between two dates. Choose whether to include the end date.';

export const metadata = buildPageMetadata({ title, description, path });

export default function Page() {
  return (
    <>
      <ToolJsonLd
        name={title}
        description={description}
        path={path}
        steps={[
          { name: 'Choose the dates', text: 'Enter a start date and an end date in calendar order.' },
          { name: 'Choose whether to count the end date', text: 'The start date is included in a nonempty interval. Turn on the end-date option to count both dates.' },
        ]}
        faqs={[
          { question: 'How many days are there from February 28 to March 1 in 2024?', answer: 'There are two days when the end date is excluded. Counting March 1 as well gives three days.' },
        ]}
        breadcrumbs={[{ name: 'Converters', url: '/converters' }, { name: title, url: path }]}
      />
      <DateDifferenceClient />
    </>
  );
}
