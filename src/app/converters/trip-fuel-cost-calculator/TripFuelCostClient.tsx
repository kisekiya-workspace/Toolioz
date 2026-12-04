'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ResultCard } from '@/components/tools/ResultCard';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import { calculatorPageStyles as styles } from '@/app/finance/compound-interest/page.styles';
import { tripFuelCost, type FuelUnits } from '@/lib/makers/planning';

type TripInputs = { distance: string; efficiency: string; price: string };

const initialInputs: Record<FuelUnits, TripInputs> = {
  metric: { distance: '300', efficiency: '7', price: '1.60' },
  us: { distance: '300', efficiency: '30', price: '3.50' },
};

export default function TripFuelCostClient() {
  const [units, setUnits] = useState<FuelUnits>('metric');
  const [inputs, setInputs] = useState(initialInputs);
  const [riders, setRiders] = useState('1');
  const [roundTrip, setRoundTrip] = useState(false);
  const { distance, efficiency, price } = inputs[units];
  const result = tripFuelCost(Number(distance), Number(efficiency), Number(price), Number(riders), units, roundTrip);
  const metric = units === 'metric';
  const amount = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  const cost = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function update(field: keyof TripInputs, value: string) {
    setInputs((current) => ({ ...current, [units]: { ...current[units], [field]: value } }));
  }

  return (
    <ToolPageShell
      title="Trip Fuel Cost Calculator"
      subtitle="Estimate trip fuel use and the total cost, then split it among the people sharing the ride."
      directAnswerTitle="What does a 300 km trip cost at 7 L/100 km?"
      directAnswer="The drive uses 21 liters of fuel. With a price of 1.60 per liter, the total is 33.60 in that currency."
      takeaways={['Use liters per 100 km or miles per US gallon.', 'Enter the one-way distance for the round-trip option.', 'The result uses the currency of the fuel price.']}
      categoryName="Converters"
      seoTitle="Trip fuel and cost"
      seoDescription="Estimate fuel cost using your vehicle’s fuel economy. Actual fuel use varies with traffic, route, vehicle load, and driving conditions. Tolls and parking are separate costs."
      howToUse={['Choose kilometers and liters, or miles and US gallons.', 'Enter the one-way distance, fuel economy, and price per unit.', 'Choose a round trip or enter the number of people sharing the fuel cost.']}
      benefits={['Shows total fuel required and cost per person.', 'Keeps separate inputs for metric and US units.']}
      formula="Fuel cost = fuel used × price per liter or gallon"
      faqs={[
        { question: 'What does a 300 km trip cost at 7 L/100 km and 1.60 per liter?', answer: 'The trip uses 21 liters and costs 33.60 in the currency used for the price.' },
        { question: 'Does the round-trip option include both legs?', answer: 'Yes. It doubles the entered one-way distance and uses the same fuel economy and price for both legs.' },
      ]}
      currentToolId="trip-fuel-cost"
      relatedIds={['date-difference', 'time-duration', 'running-pace']}
      breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Converters', url: '/converters' }, { name: 'Trip fuel cost', url: '/converters/trip-fuel-cost-calculator' }]}
    >
      <div className={styles.grid}>
        <Card className={styles.inputCard}>
          <div className={styles.inputGroup}>
            <label className={styles.selectGroup}>
              <span className={styles.label}>Unit system</span>
              <select className={styles.select} value={units} onChange={(event) => setUnits(event.target.value as FuelUnits)}>
                <option value="metric">Metric (km, liters)</option>
                <option value="us">US (miles, US gallons)</option>
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={metric ? 'One-way distance (km)' : 'One-way distance (mi)'} type="number" min="0" step="any" value={distance} onChange={(event) => update('distance', event.target.value)} />
              <Input label={metric ? 'Fuel economy (L/100 km)' : 'Fuel economy (US mpg)'} type="number" min="0" step="any" value={efficiency} onChange={(event) => update('efficiency', event.target.value)} />
              <Input label={metric ? 'Price per liter' : 'Price per US gallon'} type="number" min="0" step="any" value={price} onChange={(event) => update('price', event.target.value)} />
              <Input label="People sharing the cost" type="number" min="1" step="1" value={riders} onChange={(event) => setRiders(event.target.value)} />
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 text-sm">
              <input type="checkbox" className="size-4 accent-blue-600" checked={roundTrip} onChange={(event) => setRoundTrip(event.target.checked)} />
              Round trip
            </label>
            {!result && <p role="status" className="text-sm text-muted-foreground">Enter positive distance, fuel economy, and price values within the supported range. Use a whole number of people.</p>}
          </div>
        </Card>
        <div className={styles.resultCol} aria-live="polite">
          <ResultCard
            label="Estimated fuel cost"
            value={result ? cost.format(result.total) : '—'}
            gradient="linear-gradient(155deg,#78350f,#451a03 68%,#0f172a)"
            stats={result ? [
              ['Total distance', `${amount.format(result.totalDistance)} ${metric ? 'km' : 'mi'}`],
              ['Fuel used', `${amount.format(result.fuel)} ${metric ? 'L' : 'US gal'}`],
              ['Cost per person', cost.format(result.perPerson)],
            ] : undefined}
          />
        </div>
      </div>
    </ToolPageShell>
  );
}
