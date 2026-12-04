'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ResultCard } from '@/components/tools/ResultCard';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import { calculatorPageStyles as styles } from '@/app/finance/compound-interest/page.styles';
import { elapsedClockMinutes } from '@/lib/makers/converters';

export default function TimeDurationClient() {
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('17:30');
  const [endsNextDay, setEndsNextDay] = useState(false);
  const elapsed = elapsedClockMinutes(start, end, endsNextDay);

  return (
    <ToolPageShell
      title="Time Duration Calculator"
      subtitle="Find the hours and minutes between two clock times, including overnight intervals."
      directAnswerTitle="How do you calculate time across midnight?"
      directAnswer="Treat the end as being on the following day. From 10:30 PM to 6:15 AM the next day is 7 hours and 45 minutes."
      takeaways={['Choose the end day explicitly.', 'Results include total minutes and decimal hours.']}
      categoryName="Converters"
      seoTitle="Elapsed clock time"
      seoDescription="The calculator subtracts two clock times. It treats every day as 24 hours. Use a date and time zone for elapsed time across a daylight-saving change."
      howToUse={['Enter the start and end times.', 'Select the next-day option if the interval crosses midnight.', 'Read the hours, minutes, or decimal hours.']}
      benefits={['Handles overnight intervals.', 'Distinguishes zero hours from a full day at the same clock time.']}
      formula="Elapsed minutes = end minutes − start minutes + 1,440 when the end is the next day"
      faqs={[
        { question: 'How long is it from 10:30 PM to 6:15 AM the next day?', answer: 'The difference is 7 hours and 45 minutes, or 465 minutes.' },
        { question: 'What if the start and end time are identical?', answer: 'The result is zero on the same day and 24 hours if you select the next-day option.' },
      ]}
      currentToolId="time-duration"
      relatedIds={['data-transfer-time', 'number-base-converter']}
      breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Converters', url: '/converters' }, { name: 'Time duration', url: '/converters/time-duration-calculator' }]}
    >
      <div className={styles.grid}>
        <Card className={styles.inputCard}>
          <div className={styles.inputGroup}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Start time" type="time" value={start} onChange={(event) => setStart(event.target.value)} />
              <Input label="End time" type="time" value={end} onChange={(event) => setEnd(event.target.value)} />
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 text-sm">
              <input type="checkbox" className="size-4 accent-blue-600" checked={endsNextDay} onChange={(event) => setEndsNextDay(event.target.checked)} />
              End time is on the next day
            </label>
            {elapsed === null && <p role="status" className="text-sm text-muted-foreground">
              {!start || !end ? 'Enter a start and end time.' : 'The end comes before the start. Select the next-day option for an overnight interval.'}
            </p>}
          </div>
        </Card>
        <div className={styles.resultCol} aria-live="polite">
          <ResultCard
            label="Elapsed time"
            value={elapsed === null ? '—' : `${Math.floor(elapsed / 60)}h ${elapsed % 60}m`}
            gradient="linear-gradient(155deg,#134e4a,#042f2e 68%,#0f172a)"
            stats={elapsed === null ? undefined : [
              ['Total minutes', String(elapsed)],
              ['Decimal hours', (elapsed / 60).toLocaleString('en-US', { maximumFractionDigits: 3 })],
            ]}
          />
        </div>
      </div>
    </ToolPageShell>
  );
}
