'use client';

import { useRef, useState } from 'react';
import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import { calculatorPageStyles as styles } from '@/app/finance/compound-interest/page.styles';
import { integerBases, maxIntegerDigits, parseIntegerBase, type IntegerBase } from '@/lib/makers/converters';

export default function NumberBaseClient() {
  const [input, setInput] = useState('255');
  const [inputBase, setInputBase] = useState<IntegerBase>(10);
  const [status, setStatus] = useState('');
  const latestCopy = useRef(0);
  const value = parseIntegerBase(input, inputBase);

  function clearCopyStatus() {
    latestCopy.current += 1;
    setStatus('');
  }

  async function copy(name: string, output: string) {
    const request = ++latestCopy.current;
    try {
      await navigator.clipboard.writeText(output);
      if (latestCopy.current === request) setStatus(`${name} copied.`);
    } catch {
      if (latestCopy.current === request) setStatus('Could not copy. Select the value to copy it manually.');
    }
  }

  return (
    <ToolPageShell
      title="Number Base Converter"
      subtitle="Convert whole numbers between binary, octal, decimal, and hexadecimal."
      directAnswerTitle="What is 255 in binary, octal, and hexadecimal?"
      directAnswer="Decimal 255 is 11111111 in binary, 377 in octal, and FF in hexadecimal."
      takeaways={['Choose the input base before pasting.', 'Matching 0b, 0o, and 0x prefixes are optional.', 'Negative results are written with a minus sign.']}
      categoryName="Converters"
      seoTitle="Number base conversion"
      seoDescription="Each position represents a power of the selected base. The converter accepts signed integers and shows the same value in four bases."
      howToUse={['Select the base of the value you want to convert.', 'Enter a whole number using digits valid for that base.', 'Copy the converted value you need.']}
      benefits={['Preserves all digits through exact integer arithmetic.', 'Displays all four bases together.']}
      faqs={[
        { question: 'What are FF and 11111111 in decimal?', answer: 'Hexadecimal FF and binary 11111111 both equal decimal 255.' },
        { question: 'Does it show negative numbers in two’s complement?', answer: 'It uses a minus sign, so you can convert a signed value without choosing a fixed bit width.' },
      ]}
      currentToolId="number-base-converter"
      relatedIds={['data-transfer-time', 'time-duration']}
      breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Converters', url: '/converters' }, { name: 'Number base converter', url: '/converters/number-base-converter' }]}
    >
      <div className={styles.grid}>
        <Card className={styles.inputCard}>
          <div className={styles.inputGroup}>
            <label className={styles.selectGroup}>
              <span className={styles.label}>Input base</span>
              <select className={styles.select} value={inputBase} onChange={(event) => {
                setInputBase(Number(event.target.value) as IntegerBase);
                clearCopyStatus();
              }}>
                {integerBases.map(({ base, name }) => <option key={base} value={base}>{name} (base {base})</option>)}
              </select>
            </label>
            <label className={styles.selectGroup}>
              <span className={styles.label}>Integer to convert</span>
              <textarea
                className="min-h-28 w-full resize-y rounded-lg border border-border bg-background p-3 font-mono text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                dir="ltr"
                spellCheck={false}
                maxLength={maxIntegerDigits + 3}
                value={input}
                aria-invalid={Boolean(input.trim()) && value === null}
                aria-describedby="integer-hint"
                onChange={(event) => {
                  setInput(event.target.value);
                  clearCopyStatus();
                }}
              />
            </label>
            <p id="integer-hint" className="text-sm text-muted-foreground">
              {input.trim() && value === null ? 'Enter a valid integer for the selected base.' : `Use up to ${maxIntegerDigits.toLocaleString('en-US')} digits.`}
            </p>
          </div>
        </Card>
        <Card className="min-w-0 overflow-hidden p-0">
          <dl className="divide-y divide-border">
            {integerBases.map(({ base, name }) => {
              const output = value?.toString(base).toUpperCase();
              return (
                <div key={base} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-sm font-semibold">{name} <span className="text-xs font-normal text-muted-foreground">base {base}</span></dt>
                    <Button type="button" size="sm" variant="outline" disabled={output === undefined} onClick={() => output !== undefined && void copy(name, output)}>
                      <Copy size={14} aria-hidden="true" /> Copy {name}
                    </Button>
                  </div>
                  <dd className="mt-2 break-all font-mono text-sm text-foreground" dir="ltr">{output ?? '—'}</dd>
                </div>
              );
            })}
          </dl>
          <p role="status" className="border-t border-border px-4 py-2 text-xs text-muted-foreground">{status || 'Results update as you type.'}</p>
        </Card>
      </div>
    </ToolPageShell>
  );
}
