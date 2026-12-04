'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { downloadBlob } from '@/components/tool-workbench/ToolWorkbench';
import { calculatorPageStyles as styles } from '@/app/finance/compound-interest/page.styles';
import { parseStudyTopics, studySchedule } from '@/lib/students';

const exampleTopics = 'Algebra equations | 55\nFunctions and graphs | 65\nQuadratic word problems | 50\nPractice questions | 70';

function localDateInput(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export default function ExamStudyPlanner() {
  const [start, setStart] = useState('');
  const [exam, setExam] = useState('');
  const [daily, setDaily] = useState('60');
  const [review, setReview] = useState('15');
  const [topicText, setTopicText] = useState(exampleTopics);
  const parsed = parseStudyTopics(topicText);
  const dailyMinutes = daily === '' ? NaN : Number(daily);
  const reviewMinutes = review === '' ? NaN : Number(review);
  const plan = parsed.topics ? studySchedule(start, exam, dailyMinutes, reviewMinutes, parsed.topics) : null;

  function fillExample() {
    const today = new Date();
    const examDay = new Date(today);
    examDay.setDate(examDay.getDate() + 5);
    setStart(localDateInput(today));
    setExam(localDateInput(examDay));
    setDaily('60');
    setReview('15');
    setTopicText(exampleTopics);
  }

  function savePlan() {
    if (!plan) return;
    const lines = [`Exam date: ${exam}`, ''];
    for (const day of plan.days) {
      lines.push(day.date);
      for (const block of day.blocks) lines.push(`  ${block.minutes} min — ${block.name}`);
      if (day.review) lines.push(`  ${day.review} min — Recall or practice questions`);
      if (!day.blocks.length && !day.review) lines.push('  No work scheduled');
      lines.push('');
    }
    if (plan.unscheduled.length) {
      lines.push('Time still needed');
      for (const topic of plan.unscheduled) lines.push(`  ${topic.minutes} min — ${topic.name}`);
    }
    downloadBlob(lines.join('\n'), 'exam-study-plan.txt', 'text/plain;charset=utf-8');
  }

  return (
    <div className={styles.grid}>
      <Card className={styles.inputCard}>
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="First study day" type="date" value={start} onChange={(event) => setStart(event.target.value)} />
            <Input label="Exam date" type="date" value={exam} onChange={(event) => setExam(event.target.value)} />
            <Input label="Minutes available per day" type="number" min="15" max="720" step="1" value={daily} onChange={(event) => setDaily(event.target.value)} />
            <Input label="Minutes reserved for review" type="number" min="0" max="719" step="1" value={review} onChange={(event) => setReview(event.target.value)} helperText="Daily after the first day. Included on day one for a one-day plan." />
          </div>
          <label className={styles.selectGroup} htmlFor="study-topics"><span className={styles.label}>Topics and minutes</span></label>
          <textarea id="study-topics" aria-describedby="study-topics-format" className="min-h-36 w-full resize-y rounded-lg border border-border bg-background p-3 font-mono text-sm" maxLength={6000} value={topicText} onChange={(event) => setTopicText(event.target.value)} />
          <p id="study-topics-format" className="text-xs text-muted-foreground">One topic per line, in priority order. Format: Fractions | 30</p>
          <Button type="button" variant="outline" onClick={fillExample}>Load five-day example</Button>
        </div>
      </Card>
      <Card className="min-w-0 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-semibold">Daily study plan</h2>
            {plan && <p className="mt-1 text-sm text-muted-foreground">{plan.days.length} study {plan.days.length === 1 ? 'day' : 'days'} · {plan.prepared} min of preparation</p>}
          </div>
          <Button type="button" size="sm" variant="outline" disabled={!plan} onClick={savePlan}><Download size={16} aria-hidden="true" /> Download plan</Button>
        </div>
        {!plan ? (
          <p role="status" className="pt-4 text-sm text-muted-foreground">
            {parsed.error ?? (!start || !exam ? 'Choose a first study day and exam date.' : 'Use 1–30 study days, 15–720 minutes per day, and a review time smaller than your daily budget.')}
          </p>
        ) : (
          <>
            {plan.unscheduled.length > 0 && (
              <section className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
                <h3 className="font-semibold">Time still needed</h3>
                <ul className="mt-1 space-y-1">
                  {plan.unscheduled.map((topic, index) => <li className="break-words" key={index}>{topic.name} · {topic.minutes} min</li>)}
                </ul>
              </section>
            )}
            <ol className="divide-y divide-border">
              {plan.days.map((day) => (
                <li className="py-3" key={day.date}>
                  <h3 className="text-sm font-semibold"><time dateTime={day.date}>{day.date}</time></h3>
                  <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                    {day.blocks.map((block, index) => <li className="break-words" key={index}>{block.name} · {block.minutes} min</li>)}
                    {day.review > 0 && <li>Recall or practice questions · {day.review} min</li>}
                    {!day.blocks.length && !day.review && <li>No work scheduled</li>}
                  </ul>
                </li>
              ))}
            </ol>
          </>
        )}
      </Card>
    </div>
  );
}
