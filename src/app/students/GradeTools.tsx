'use client';

import { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ResultCard } from '@/components/tools/ResultCard';
import { calculatorPageStyles as styles } from '@/app/finance/compound-interest/page.styles';
import { attendancePlan, creditWeightedGpa, finalGrade } from '@/lib/students';

type Course = { id: number; name: string; credits: string; points: string };

const format = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });
const percent = (amount: number) => `${amount.toFixed(2)}%`;
const readNumber = (value: string) => value.trim() === '' ? NaN : Number(value);

export function GpaCalculator() {
  const nextId = useRef(3);
  const [scale, setScale] = useState('4');
  const [courses, setCourses] = useState<Course[]>([
    { id: 1, name: '', credits: '3', points: '4' },
    { id: 2, name: '', credits: '1', points: '2' },
  ]);
  const active = courses.filter((course) => course.name || course.credits || course.points);
  const result = creditWeightedGpa(active.map((course) => ({
    credits: readNumber(course.credits),
    points: readNumber(course.points),
  })), readNumber(scale));

  function edit(id: number, field: 'name' | 'credits' | 'points', value: string) {
    setCourses((current) => current.map((course) => course.id === id ? { ...course, [field]: value } : course));
  }

  function add() {
    const blank = { id: nextId.current++, name: '', credits: '', points: '' };
    setCourses((current) => [...current, blank]);
  }

  return (
    <div className={styles.grid}>
      <Card className={styles.inputCard}>
        <div className="space-y-5">
          <div className="max-w-xs">
            <Input label="Maximum grade points" type="number" min="0.01" max="100" step="any" value={scale} onChange={(event) => setScale(event.target.value)} helperText="Enter your school’s scale, such as 4, 4.33, or 10." />
          </div>
          {courses.map((course, index) => (
            <fieldset key={course.id} className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,5rem)_minmax(0,6rem)_auto] sm:items-end">
              <legend className="px-1 text-sm font-semibold">Course {index + 1}</legend>
              <Input label="Name (optional)" value={course.name} maxLength={80} onChange={(event) => edit(course.id, 'name', event.target.value)} />
              <Input label="Credits" type="number" min="0.01" max="1000" step="any" value={course.credits} onChange={(event) => edit(course.id, 'credits', event.target.value)} />
              <Input label="Grade points" type="number" min="0" max={scale} step="any" value={course.points} onChange={(event) => edit(course.id, 'points', event.target.value)} />
              <Button variant="outline" size="sm" type="button" aria-label={`Remove course ${index + 1}`} disabled={courses.length === 1} onClick={() => setCourses((current) => current.filter((row) => row.id !== course.id))}>
                <Trash2 size={16} aria-hidden="true" />
              </Button>
            </fieldset>
          ))}
          <Button variant="outline" onClick={add} type="button" disabled={courses.length >= 30}><Plus size={16} aria-hidden="true" /> Add course</Button>
          {!result && <p role="status" className="text-sm text-muted-foreground">Enter a valid scale, positive credits, and grade points within the scale for each course.</p>}
        </div>
      </Card>
      <div className={styles.resultCol} aria-live="polite">
        <ResultCard label="Estimated GPA" value={result ? result.gpa.toFixed(2) : '—'} gradient="linear-gradient(155deg,#1e3a8a,#172554 70%,#0f172a)" stats={result ? [
          ['Credits counted', format.format(result.credits)],
          ['Total quality points', format.format(result.qualityPoints)],
          ['Scale maximum', format.format(Number(scale))],
        ] : undefined} />
      </div>
    </div>
  );
}

export function FinalGradeCalculator() {
  const [current, setCurrent] = useState('82');
  const [weight, setWeight] = useState('25');
  const [target, setTarget] = useState('85');
  const result = finalGrade(readNumber(current), readNumber(target), readNumber(weight));

  return (
    <div className={styles.grid}>
      <Card className={styles.inputCard}>
        <div className={styles.inputGroup}>
          <Input label="Current grade (%)" type="number" min="0" max="100" step="0.01" value={current} onChange={(event) => setCurrent(event.target.value)} helperText="Use your average before the final." />
          <Input label="Final exam weight (%)" type="number" min="0.01" max="100" step="0.01" value={weight} onChange={(event) => setWeight(event.target.value)} />
          <Input label="Target course grade (%)" type="number" min="0" max="100" step="0.01" value={target} onChange={(event) => setTarget(event.target.value)} />
          {!result && <p role="status" className="text-sm text-muted-foreground">Use percentages from 0 to 100 with up to two decimal places. The final weight must be above zero.</p>}
        </div>
      </Card>
      <div className={styles.resultCol} aria-live="polite">
        <ResultCard label="Score needed on the final" value={result ? percent(result.required) : '—'} gradient="linear-gradient(155deg,#78350f,#451a03 70%,#0f172a)" stats={result ? [
          ['Course grade with zero on final', percent(result.minimumOverall)],
          ['Course grade with full marks', percent(result.maximumOverall)],
        ] : undefined} />
        {result && !result.reachable && <p className="text-sm font-medium text-muted-foreground">Even full marks on the final would fall short of the target.</p>}
        {result?.required === 0 && <p className="text-sm text-muted-foreground">Your completed coursework already covers the target under this weighting.</p>}
      </div>
    </div>
  );
}

export function AttendanceCalculator() {
  const [held, setHeld] = useState('40');
  const [attended, setAttended] = useState('28');
  const [remaining, setRemaining] = useState('20');
  const [target, setTarget] = useState('75');
  const result = attendancePlan(readNumber(attended), readNumber(held), readNumber(remaining), readNumber(target));

  return (
    <div className={styles.grid}>
      <Card className={styles.inputCard}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Classes held" type="number" min="0" step="1" value={held} onChange={(event) => setHeld(event.target.value)} />
          <Input label="Classes attended" type="number" min="0" max={held} step="1" value={attended} onChange={(event) => setAttended(event.target.value)} />
          <Input label="Classes remaining" type="number" min="0" step="1" value={remaining} onChange={(event) => setRemaining(event.target.value)} />
          <Input label="Attendance target (%)" type="number" min="0.01" max="100" step="0.01" value={target} onChange={(event) => setTarget(event.target.value)} />
          {!result && <p role="status" className="text-sm text-muted-foreground sm:col-span-2">Enter whole class counts and a positive target up to 100%. Attended classes must be at most the number held.</p>}
        </div>
      </Card>
      <div className={styles.resultCol} aria-live="polite">
        <ResultCard label="Current attendance" value={result?.current == null ? '—' : percent(result.current)} gradient="linear-gradient(155deg,#134e4a,#042f2e 70%,#0f172a)" stats={result ? [
          ['Must attend before term ends', format.format(result.required)],
          ['Remaining classes you can miss', result.canMiss === null ? '—' : format.format(result.canMiss)],
          ['Best possible final attendance', percent(result.bestPossible)],
          ['Consecutive classes to reach target', result.catchUp === null ? 'Unreachable' : format.format(result.catchUp)],
        ] : undefined} />
        {result && result.canMiss === null && <p className="text-sm font-medium text-muted-foreground">Even attending every remaining class would fall short of the target.</p>}
      </div>
    </div>
  );
}
