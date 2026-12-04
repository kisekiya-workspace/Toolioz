import { CalendarCheck2, CalendarRange, GraduationCap, Layers, Target, type LucideIcon } from 'lucide-react';

export const studentTools = {
  'gpa-calculator': {
    title: "GPA Calculator",
    description: "Calculate a credit-weighted GPA on your school’s grading scale.",
    icon: GraduationCap,
    color: '#1d4ed8',
    question: "How is a credit-weighted GPA calculated?",
    answer: "Multiply each grade point value by its credits. Add those products and divide by the total credits. A 3-credit course at 4.0 and a 1-credit course at 2.0 give a GPA of 3.50.",
    steps: ["Enter the maximum grade points on your school’s scale.", "Add the credits and grade points for each course counted toward your GPA."],
    limits: "Schools may apply different rules for repeats, pass/fail courses, and rounding. Use the points and courses your school counts.",
    source: { name: "University of Illinois GPA calculation guide", url: "https://www.registrar.illinois.edu/courses-grades/calculate-your-gpa/" },
  },
  'final-grade-calculator': {
    title: "Final Grade Calculator",
    description: "Find the final exam score you need and see the range of possible course grades.",
    icon: Target,
    color: '#b45309',
    question: "What final exam score do I need for an 85% overall?",
    answer: "If your pre-final average is 82% and the final is worth 25%, you need 94% on the final to reach 85% overall.",
    steps: ["Enter your average for the coursework that comes before the final.", "Enter the final weight and your target overall grade."],
    limits: "This model assumes one remaining weighted final and scores from 0 to 100%. Use your syllabus for curves, extra credit, or any other ungraded work.",
    source: { name: "RogerHub final grade formula reference", url: "https://rogerhub.com/~r/final/formula.pdf" },
  },
  'attendance-calculator': {
    title: "Class Attendance Calculator",
    description: "See how many remaining classes you need to attend to finish at your attendance target.",
    icon: CalendarCheck2,
    color: '#0f766e',
    question: "If I attended 28 of 40 classes, how many more do I need for 75%?",
    answer: "With 20 classes remaining, you need to attend 17 to finish at 75%. Attending the next eight in a row would bring your current rate to 75% before then.",
    steps: ["Enter the classes held, the number you attended, and the classes left.", "Enter your course’s target and compare it with the best possible final attendance."],
    limits: "Each class counts once. Enter your course’s threshold and account for any excused absences or weighted sessions separately.",
    source: { name: "OpenWorkstand attendance calculation guide", url: "https://www.openworkstand.com/attendance-calculator" },
  },
  'exam-study-planner': {
    title: "Exam Study Planner",
    description: "Turn a topic list and daily time budget into a study schedule with review time and a list of work that still needs a slot.",
    icon: CalendarRange,
    color: '#0369a1',
    question: "What happens if my topics need more time than I have?",
    answer: "The planner fills the available preparation time and lists any unfinished topics. It excludes exam day and keeps the review time you reserved.",
    steps: ["Choose a first study day, exam date, and daily time budget.", "List topics in priority order with a time estimate and reserve time for recall or practice."],
    limits: "Update the plan when topic estimates change or you need to work around other commitments.",
    source: { name: "Cornell Learning Strategies Center study plan", url: "https://lsc.cornell.edu/how-to-study/studying-for-and-taking-exams/the-five-day-study-plan/" },
  },
  'flashcard-practice': {
    title: "Flashcard Practice",
    description: "Paste question and answer pairs, test yourself one card at a time, and retry the cards you missed.",
    icon: Layers,
    color: '#6d28d9',
    question: "How do I practice only the flashcards I missed?",
    answer: "Try to answer the question before revealing it. Mark the cards you missed, then select Retry missed cards at the end of the round.",
    steps: ["Paste one question and answer per line, separated by a tab or a | character.", "Reveal each answer after trying to recall it. Mark missed cards and retry them at the end."],
    limits: "Decks and review rounds stay in the current tab. Download the deck as text to reuse it later.",
    source: { name: "Anki documentation on studying cards", url: "https://docs.ankiweb.net/manual/studying" },
  },
} satisfies Record<string, {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  question: string;
  answer: string;
  steps: string[];
  limits: string;
  source: { name: string; url: string };
}>;

export type StudentToolSlug = keyof typeof studentTools;
export const studentToolSlugs = Object.keys(studentTools) as StudentToolSlug[];

export function isStudentTool(slug: string): slug is StudentToolSlug {
  return Object.hasOwn(studentTools, slug);
}
