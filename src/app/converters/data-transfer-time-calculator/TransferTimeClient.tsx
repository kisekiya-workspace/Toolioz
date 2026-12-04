'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ResultCard } from '@/components/tools/ResultCard';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import { calculatorPageStyles as styles } from '@/app/finance/compound-interest/page.styles';
import { estimateTransferSeconds, fileSizeUnits, transferRateUnits } from '@/lib/makers/converters';

type FileUnit = keyof typeof fileSizeUnits;
type RateUnit = keyof typeof transferRateUnits;

function formatTransferDuration(seconds: number) {
  if (seconds < 1) return '<1 second';
  const rounded = Math.round(seconds);
  const days = Math.floor(rounded / 86400);
  const hours = Math.floor((rounded % 86400) / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const parts = [
    days && `${days.toLocaleString('en-US')}d`,
    hours && `${hours}h`,
    minutes && `${minutes}m`,
    (rounded % 60) && `${rounded % 60}s`,
  ];
  return parts.filter(Boolean).join(' ');
}

export default function TransferTimeClient() {
  const [size, setSize] = useState('10');
  const [sizeUnit, setSizeUnit] = useState<FileUnit>('GB');
  const [speed, setSpeed] = useState('100');
  const [rateUnit, setRateUnit] = useState<RateUnit>('Mbps');

  const seconds = estimateTransferSeconds(Number(size), sizeUnit, Number(speed), rateUnit);
  const isIncomplete = size === '' || speed === '';
  const number = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 6 });
  const transferTime = seconds !== null ? formatTransferDuration(seconds) : '—';

  return (
    <ToolPageShell
      title="Data Transfer Time Calculator"
      subtitle="Estimate how long a download, upload, or file copy will take at a steady transfer speed."
      directAnswerTitle="How long does a 10 GB download take at 100 Mbps?"
      directAnswer="A 10 GB download takes 13 minutes and 20 seconds at a steady 100 Mbps. Multiply the size in bytes by eight to convert it to bits, then divide by the speed in bits per second."
      takeaways={['Mbps measures megabits per second.', 'MB/s measures megabytes per second.', 'Use a measured speed for a closer estimate.']}
      categoryName="Converters"
      seoTitle="Data transfer time"
      seoDescription="The estimate assumes a constant transfer rate. Real transfers can take longer because of protocol overhead, congestion, or the performance of the source and destination."
      howToUse={['Enter the file size and choose its unit.', 'Enter the transfer speed and choose its unit.', 'Read the estimate and the converted throughput.']}
      benefits={['Supports decimal and binary file sizes.', 'Shows the corresponding speed in MB/s.']}
      formula="Seconds = file size in bytes × 8 ÷ speed in bits per second"
      faqs={[
        { question: 'How long does 10 GB take at 100 Mbps?', answer: 'At a steady 100 Mbps, 10 GB takes 800 seconds, or 13 minutes and 20 seconds.' },
        { question: 'What is the difference between MB and MiB?', answer: 'MB is 1,000,000 bytes. MiB is 1,048,576 bytes. Use whichever unit your device shows.' },
      ]}
      currentToolId="data-transfer-time"
      relatedIds={['time-duration', 'number-base-converter']}
      breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Converters', url: '/converters' }, { name: 'Data transfer time', url: '/converters/data-transfer-time-calculator' }]}
    >
      <div className={styles.grid}>
        <Card className={styles.inputCard}>
          <div className={styles.inputGroup}>
            <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-end gap-3">
              <Input label="File size" type="number" min="0" step="any" value={size} onChange={(event) => setSize(event.target.value)} />
              <select className={styles.select} aria-label="File size unit" value={sizeUnit} onChange={(event) => setSizeUnit(event.target.value as FileUnit)}>
                {Object.keys(fileSizeUnits).map((unit) => <option key={unit}>{unit}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-end gap-3">
              <Input label="Transfer speed" type="number" min="0" step="any" value={speed} onChange={(event) => setSpeed(event.target.value)} />
              <select className={styles.select} aria-label="Transfer speed unit" value={rateUnit} onChange={(event) => setRateUnit(event.target.value as RateUnit)}>
                {Object.keys(transferRateUnits).map((unit) => <option key={unit}>{unit}</option>)}
              </select>
            </div>
            {seconds === null && <p role="status" className="text-sm text-muted-foreground">{isIncomplete ? 'Enter a file size and transfer speed.' : 'Enter positive values within the supported range.'}</p>}
          </div>
        </Card>
        <div className={styles.resultCol} aria-live="polite">
          <ResultCard
            label="Estimated transfer time"
            value={transferTime}
            gradient="linear-gradient(155deg,#0c4a6e,#082f49 68%,#0f172a)"
            stats={seconds === null ? undefined : [
              ['Total seconds', number.format(seconds)],
              ['Throughput', `${number.format(Number(speed) * (transferRateUnits[rateUnit] / 8_000_000))} MB/s`],
            ]}
          />
        </div>
      </div>
    </ToolPageShell>
  );
}
