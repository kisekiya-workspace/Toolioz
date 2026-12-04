'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ResultCard } from '@/components/tools/ResultCard';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import { calculatorPageStyles as styles } from '@/app/finance/compound-interest/page.styles';
import { runningPace } from '@/lib/makers/planning';

function formatDuration(seconds: number) {
  if (seconds < 1) return '<1 sec';
  const rounded = Math.round(seconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const remainder = String(rounded % 60).padStart(2, '0');
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${remainder}` : `${minutes}:${remainder}`;
}

export default function RunningPaceClient() {
  const [distance, setDistance] = useState('5');
  const [unit, setUnit] = useState<'km' | 'mi'>('km');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('25');
  const [seconds, setSeconds] = useState('0');
  const result = runningPace(Number(distance), unit, Number(hours), Number(minutes), Number(seconds));
  const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

  return (
    <ToolPageShell
      title="Running Pace Calculator"
      subtitle="Find your average pace and speed in kilometers and miles."
      directAnswerTitle="What pace is a 25-minute 5K?"
      directAnswer="A 25-minute 5K averages 5 minutes per kilometer, or about 8 minutes and 3 seconds per mile."
      takeaways={['Pace is time per unit of distance.', 'Average speed is distance per hour.', 'Finish times assume the pace stays constant.']}
      categoryName="Converters"
      seoTitle="Average running pace"
      seoDescription="Divide the elapsed time by the distance to find average pace. At the same pace, doubling the distance doubles the finish time."
      howToUse={['Enter a distance in kilometers or miles.', 'Enter the elapsed time.', 'Read your pace, average speed, and finish times at that pace.']}
      benefits={['Shows pace in both distance units.', 'Estimates 5K and 10K times at the entered pace.']}
      formula="Average pace = elapsed time ÷ distance"
      faqs={[
        { question: 'What pace is a 25-minute 5K?', answer: 'It is 5 minutes per kilometer, or about 8 minutes and 3 seconds per mile.' },
        { question: 'Will the finish-time estimate account for hills or fatigue?', answer: 'It assumes the same average pace for the whole distance.' },
      ]}
      currentToolId="running-pace"
      relatedIds={['time-duration', 'date-difference', 'trip-fuel-cost']}
      breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Converters', url: '/converters' }, { name: 'Running pace', url: '/converters/running-pace-calculator' }]}
    >
      <div className={styles.grid}>
        <Card className={styles.inputCard}>
          <div className={styles.inputGroup}>
            <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-end gap-3">
              <Input label="Distance" type="number" min="0" max="100000" step="any" value={distance} onChange={(event) => setDistance(event.target.value)} />
              <select className={styles.select} aria-label="Distance unit" value={unit} onChange={(event) => setUnit(event.target.value as 'km' | 'mi')}>
                <option value="km">Kilometers</option>
                <option value="mi">Miles</option>
              </select>
            </div>
            <fieldset className="grid grid-cols-3 gap-3">
              <legend className="mb-2 text-sm font-semibold">Elapsed time</legend>
              <Input label="Hours" type="number" min="0" max="999" step="1" value={hours} onChange={(event) => setHours(event.target.value)} />
              <Input label="Minutes" type="number" min="0" max="59" step="1" value={minutes} onChange={(event) => setMinutes(event.target.value)} />
              <Input label="Seconds" type="number" min="0" max="59" step="1" value={seconds} onChange={(event) => setSeconds(event.target.value)} />
            </fieldset>
            {!result && <p role="status" className="text-sm text-muted-foreground">Enter a positive distance up to 100,000 and a positive time. Use whole minutes and seconds from 0 to 59.</p>}
          </div>
        </Card>
        <div className={styles.resultCol} aria-live="polite">
          <ResultCard
            label="Average pace"
            value={result ? (unit === 'km' ? `${formatDuration(result.secondsPerKm)} /km` : `${formatDuration(result.secondsPerMile)} /mi`) : '—'}
            gradient="linear-gradient(155deg,#1e3a8a,#172554 68%,#0f172a)"
            stats={result ? [
              [unit === 'km' ? 'Pace per mile' : 'Pace per kilometer', formatDuration(unit === 'km' ? result.secondsPerMile : result.secondsPerKm)],
              ['Average speed', unit === 'km' ? `${number.format(result.kmPerHour)} km/h` : `${number.format(result.milesPerHour)} mph`],
              ['5K at this pace', formatDuration(result.secondsPerKm * 5)],
              ['10K at this pace', formatDuration(result.secondsPerKm * 10)],
            ] : undefined}
          />
        </div>
      </div>
    </ToolPageShell>
  );
}
