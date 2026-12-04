import { ToolJsonLd } from '@/components/tools/ToolJsonLd';
import { buildPageMetadata } from '@/lib/seo';
import TransferTimeClient from './TransferTimeClient';

const path = '/converters/data-transfer-time-calculator';
const title = 'Data Transfer Time Calculator';
const description = 'Estimate download or upload time from file size and transfer speed. Compare MB, MiB, Mbps, and MB/s.';

export const metadata = buildPageMetadata({ title, description, path });

export default function Page() {
  return (
    <>
      <ToolJsonLd
        name={title}
        description={description}
        path={path}
        steps={[
          { name: 'Enter the file size', text: 'Choose the size unit shown for the file.' },
          { name: 'Enter the transfer speed', text: 'Choose the unit shown for your download or upload rate.' },
        ]}
        faqs={[
          { question: 'How long does 10 GB take at 100 Mbps?', answer: 'At a steady 100 Mbps, 10 GB takes 800 seconds, or 13 minutes and 20 seconds.' },
        ]}
        breadcrumbs={[{ name: 'Converters', url: '/converters' }, { name: title, url: path }]}
      />
      <TransferTimeClient />
    </>
  );
}
