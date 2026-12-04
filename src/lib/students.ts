import { dateDifference } from './makers/planning';

export function creditWeightedGpa(courses: { credits: number; points: number }[], scale: number) {
  if (!courses.length || !Number.isFinite(scale) || scale <= 0 || scale > 100) return null;
  let credits = 0;
  let qualityPoints = 0;
  for (const course of courses) {
    if (!(course.credits > 0 && course.credits <= 1000 && course.points >= 0 && course.points <= scale)) return null;
    credits += course.credits;
    qualityPoints += course.credits * course.points;
  }
  return { gpa: qualityPoints / credits, credits, qualityPoints };
}

function basisPoints(value: number) {
  const rounded = Math.round(value * 100);
  return value >= 0 && value <= 100 && Math.abs(value * 100 - rounded) < 1e-8 ? rounded : null;
}

export function finalGrade(currentGrade: number, targetGrade: number, finalWeight: number) {
  const current = basisPoints(currentGrade);
  const target = basisPoints(targetGrade);
  const weight = basisPoints(finalWeight);
  if (current === null || target === null || weight === null || weight === 0) return null;

  const banked = current * (10_000 - weight);
  const gap = target * 10_000 - banked;
  return {
    required: Math.max(0, Math.ceil(gap / weight)) / 100,
    reachable: gap <= 10_000 * weight,
    minimumOverall: banked / 1_000_000,
    maximumOverall: (banked + 10_000 * weight) / 1_000_000,
  };
}

export function attendancePlan(attended: number, held: number, remaining: number, targetPercent: number) {
  const target = basisPoints(targetPercent);
  const termTotal = held + remaining;
  if (!Number.isSafeInteger(termTotal) || termTotal <= 0 || termTotal > 1_000_000) return null;
  if (![attended, held, remaining].every((value) => Number.isSafeInteger(value) && value >= 0) || attended > held) return null;
  if (target === null || target === 0) return null;

  const required = Math.max(0, Math.ceil(termTotal * target / 10_000) - attended);
  const gap = held * target - attended * 10_000;
  const catchUp = held === 0 ? 1 : gap <= 0 ? 0 : target === 10_000 ? null : Math.ceil(gap / (10_000 - target));
  return {
    current: held === 0 ? null : 100 * attended / held,
    required,
    canMiss: required > remaining ? null : remaining - required,
    bestPossible: 100 * (attended + remaining) / termTotal,
    catchUp,
  };
}

export function parseStudyTopics(text: string) {
  const topics = [];
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    if (!raw.trim()) continue;
    const match = /^([^|]+)\|\s*(\d{1,3})\s*$/.exec(raw);
    const name = match?.[1].trim();
    const minutes = Number(match?.[2]);
    if (!name || minutes < 1 || minutes > 720) return { error: `Line ${index + 1}: enter a topic, a |, and 1–720 minutes.` };
    topics.push({ name, minutes });
    if (topics.length > 40) return { error: 'Use up to 40 topics.' };
  }
  return topics.length ? { topics } : { error: 'Enter at least one topic.' };
}

export function studySchedule(start: string, exam: string, dailyMinutes: number, reviewMinutes: number, topics: { name: string; minutes: number }[]) {
  const range = dateDifference(start, exam, false);
  if (!range || range.days < 1 || range.days > 30) return null;
  if (!Number.isInteger(dailyMinutes) || dailyMinutes < 15 || dailyMinutes > 720) return null;
  if (!Number.isInteger(reviewMinutes) || reviewMinutes < 0 || reviewMinutes >= dailyMinutes) return null;
  if (!topics.length) return null;

  const queue = topics.map((topic) => ({ ...topic }));
  const first = Date.parse(`${start}T00:00:00Z`);
  let next = 0;
  let prepared = 0;
  const days = Array.from({ length: range.days }, (_, index) => {
    const date = new Date(first + index * 86_400_000).toISOString().slice(0, 10);
    const review = index > 0 || range.days === 1 ? reviewMinutes : 0;
    let capacity = dailyMinutes - review;
    const blocks: Array<{ name: string; minutes: number }> = [];
    while (capacity > 0 && next < queue.length) {
      const topic = queue[next];
      const minutes = Math.min(capacity, topic.minutes);
      blocks.push({ name: topic.name, minutes });
      capacity -= minutes;
      topic.minutes -= minutes;
      prepared += minutes;
      if (topic.minutes === 0) next++;
    }
    return { date, blocks, review };
  });
  return { days, prepared, unscheduled: queue.slice(next) };
}

export function parseFlashcards(text: string) {
  const cards = [];
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    if (!raw.trim()) continue;
    const split = raw.includes('\t') ? raw.indexOf('\t') : raw.indexOf('|');
    const question = split > 0 ? raw.slice(0, split).trim() : '';
    const answer = split >= 0 ? raw.slice(split + 1).trim() : '';
    if (!question || !answer) return { error: `Line ${index + 1}: enter a question and answer separated by a tab or |.` };
    cards.push({ question, answer });
    if (cards.length > 300) return { error: 'Use up to 300 cards.' };
  }
  return cards.length ? { cards } : { error: 'Enter at least one flashcard.' };
}
