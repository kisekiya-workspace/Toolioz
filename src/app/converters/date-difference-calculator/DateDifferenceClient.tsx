'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ResultCard } from '@/components/tools/ResultCard';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import { calculatorPageStyles as styles } from '@/app/finance/compound-interest/page.styles';
import { dateDifference } from '@/lib/makers/planning';

export default function DateDifferenceClient() {
  const [start, setStart] = useState('2026-12-04');
  const [end, setEnd] = useState('2026-12-11');
  const [includeEnd, setIncludeEnd] = useState(false);
  const result = dateDifference(start, end, includeEnd);

  return (
    <ToolPageShell
      title="Date Difference Calculator"
      subtitle="Count calendar days, weekdays, and weekends between two dates."
      directAnswerTitle="Which dates are counted?"
      directAnswer="The calculator counts from the start date up to the end date. Switch on Count the end date to include it. With the same start and end date, the inclusive count is one day."
      takeaways={['Weekdays are Monday to Friday.', 'Holidays are counted according to their day of the week.']}
      categoryName="Converters"
      seoTitle="Calendar days and weekdays"
      seoDescription="The count uses calendar dates, so leap days count once and changes to local clocks have no effect."
      howToUse={['Enter a start date and an end date.', 'Choose whether to count the end date.', 'Read the calendar total and weekday breakdown.']}
      benefits={['Includes leap days.', 'Separates weekends from weekdays.']}
      faqs={[
        { question: 'How many days are there from February 28 to March 1 in 2024?', answer: 'There are two days when the end date is excluded. Counting March 1 as well gives three days.' },
        { question: 'Are public holidays excluded?', answer: 'Weekday counts use Monday to Friday, including public holidays that fall on those days.' },
      ]}
      currentToolId="date-difference"
      relatedIds={['time-duration', 'running-pace', 'trip-fuel-cost']}
      breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Converters', url: '/converters' }, { name: 'Date difference', url: '/converters/date-difference-calculator' }]}
    >
      <div className={styles.grid}>
        <Card className={styles.inputCard}>
          <div className={styles.inputGroup}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Start date" type="date" min="0001-01-01" max="9999-12-31" value={start} onChange={(event) => setStart(event.target.value)} />
              <Input label="End date" type="date" min="0001-01-01" max="9999-12-31" value={end} onChange={(event) => setEnd(event.target.value)} />
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 text-sm">
              <input type="checkbox" className="size-4 accent-blue-600" checked={includeEnd} onChange={(event) => setIncludeEnd(event.target.checked)} />
              Count the end date
            </label>
            {!result && <p role="status" className="text-sm text-muted-foreground">Enter two valid dates with the end on or after the start.</p>}
          </div>
        </Card>
        <div className={styles.resultCol} aria-live="polite">
          <ResultCard
            label="Calendar days"
            value={result ? result.days.toLocaleString('en-US') : '—'}
            gradient="linear-gradient(155deg,#134e4a,#042f2e 68%,#0f172a)"
            stats={result ? [
              ['Weekdays', result.weekdays.toLocaleString('en-US')],
              ['Weekend days', result.weekendDays.toLocaleString('en-US')],
            ] : undefined}
          />
        </div>
      </div>
    </ToolPageShell>
  );
}
