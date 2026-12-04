import { ToolJsonLd } from '@/components/tools/ToolJsonLd';
import { buildPageMetadata } from '@/lib/seo';
import NumberBaseClient from './NumberBaseClient';

const path = '/converters/number-base-converter';
const title = 'Number Base Converter';
const description = 'Convert signed whole numbers between binary, octal, decimal, and hexadecimal without losing digits.';

export const metadata = buildPageMetadata({ title, description, path });

export default function Page() {
  return (
    <>
      <ToolJsonLd
        name={title}
        description={description}
        path={path}
        steps={[
          { name: 'Choose the input base', text: 'Select binary, octal, decimal, or hexadecimal.' },
          { name: 'Enter a whole number', text: 'Copy the value in the base you need.' },
        ]}
        faqs={[
          { question: 'What are FF and 11111111 in decimal?', answer: 'Hexadecimal FF and binary 11111111 both equal decimal 255.' },
        ]}
        breadcrumbs={[{ name: 'Converters', url: '/converters' }, { name: title, url: path }]}
      />
      <NumberBaseClient />
    </>
  );
}
