import { ToolJsonLd } from '@/components/tools/ToolJsonLd';
import { buildPageMetadata } from '@/lib/seo';
import TripFuelCostClient from './TripFuelCostClient';

const path = '/converters/trip-fuel-cost-calculator';
const title = 'Trip Fuel Cost Calculator';
const description = 'Estimate the fuel needed for a drive and split the cost. Use liters per 100 km or miles per US gallon.';

export const metadata = buildPageMetadata({ title, description, path });

export default function Page() {
  return (
    <>
      <ToolJsonLd
        name={title}
        description={description}
        path={path}
        steps={[
          { name: 'Select a unit system', text: 'Use kilometers and liters, or miles and US gallons.' },
          { name: 'Enter your trip details', text: 'Enter the distance, fuel economy, and fuel price. Choose the trip direction and the number of people sharing the cost.' },
        ]}
        faqs={[
          { question: 'What does a 300 km trip cost at 7 L/100 km and 1.60 per liter?', answer: 'The trip uses 21 liters and costs 33.60 in the currency used for the price.' },
        ]}
        breadcrumbs={[{ name: 'Converters', url: '/converters' }, { name: title, url: path }]}
      />
      <TripFuelCostClient />
    </>
  );
}
