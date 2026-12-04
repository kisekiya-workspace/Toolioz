import type { Locale } from '@/lib/localized-routes';
import type { FinanceRoute } from '@/lib/localized-finance-routes';
import PercentageToolPage from '@/app/finance/percentage-tools/PercentageToolPage';
import FinancePage1 from '@/app/finance/compound-interest/page';
import FinancePage2 from '@/app/finance/mortgage-calculator/page';
import FinancePage3 from '@/app/finance/roi-calculator/page';
import FinancePage4 from '@/app/finance/lumpsum-calculator/page';
import FinancePage5 from '@/app/finance/fd-calculator/page';
import FinancePage6 from '@/app/finance/savings-goal/page';
import FinancePage7 from '@/app/finance/retirement-corpus/page';
import FinancePage8 from '@/app/finance/inflation-calculator/page';
import FinancePage9 from '@/app/finance/loan-prepayment/page';
import FinancePage10 from '@/app/finance/car-loan/page';

export const localizedFinancePages = {
  'finance/compound-interest': FinancePage1,
  'finance/mortgage-calculator': FinancePage2,
  'finance/roi-calculator': FinancePage3,
  'finance/lumpsum-calculator': FinancePage4,
  'finance/fd-calculator': FinancePage5,
  'finance/savings-goal': FinancePage6,
  'finance/retirement-corpus': FinancePage7,
  'finance/inflation-calculator': FinancePage8,
  'finance/loan-prepayment': FinancePage9,
  'finance/car-loan': FinancePage10,
  'finance/percentage-change-calculator': ({ locale }) => <PercentageToolPage kind="change" locale={locale} />,
  'finance/reverse-percentage-calculator': ({ locale }) => <PercentageToolPage kind="reverse" locale={locale} />,
  'finance/discount-calculator-after-tax': ({ locale }) => <PercentageToolPage kind="discount" locale={locale} />,
} satisfies Record<FinanceRoute, React.ComponentType<{ locale: Locale }>>;
