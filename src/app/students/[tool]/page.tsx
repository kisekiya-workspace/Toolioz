import { notFound } from 'next/navigation';
import { ToolJsonLd } from '@/components/tools/ToolJsonLd';
import { ToolPageShell } from '@/components/tools/ToolPageShell';
import { buildPageMetadata } from '@/lib/seo';
import { isStudentTool, studentTools, studentToolSlugs, type StudentToolSlug } from '@/lib/student-tools';
import { AttendanceCalculator, FinalGradeCalculator, GpaCalculator } from '../GradeTools';
import ExamStudyPlanner from '../ExamStudyPlanner';
import FlashcardPractice from '../FlashcardPractice';

type Props = { params: Promise<{ tool: string }> };
const workspaces = {
  'gpa-calculator': GpaCalculator,
  'final-grade-calculator': FinalGradeCalculator,
  'attendance-calculator': AttendanceCalculator,
  'exam-study-planner': ExamStudyPlanner,
  'flashcard-practice': FlashcardPractice,
} satisfies Record<StudentToolSlug, React.ComponentType>;

export function generateStaticParams() {
  return studentToolSlugs.map((tool) => ({ tool }));
}

export const dynamicParams = false;

async function resolveTool(params: Props['params']) {
  const { tool: slug } = await params;
  if (!isStudentTool(slug)) notFound();
  return { slug, tool: studentTools[slug], path: `/students/${slug}` };
}

export async function generateMetadata({ params }: Props) {
  const { tool, path } = await resolveTool(params);
  return buildPageMetadata({ title: tool.title, description: tool.description, path });
}

export default async function StudentToolPage({ params }: Props) {
  const { slug, tool, path } = await resolveTool(params);
  const Workspace = workspaces[slug];
  const breadcrumbs = [{ name: 'Student Tools', url: '/students' }, { name: tool.title, url: path }];
  const faqs = [{ question: 'What should I check before using this tool?', answer: tool.limits }];

  return (
    <>
      <ToolJsonLd
        name={tool.title}
        description={tool.description}
        path={path}
        applicationCategory="EducationalApplication"
        steps={tool.steps.map((step, index) => ({ name: `Step ${index + 1}`, text: step }))}
        faqs={faqs}
        breadcrumbs={breadcrumbs}
      />
      <ToolPageShell
        title={tool.title}
        subtitle={tool.description}
        directAnswerTitle={tool.question}
        directAnswer={tool.answer}
        takeaways={[]}
        categoryName="Student Tools"
        seoTitle={tool.title}
        seoDescription={tool.limits}
        howToUse={tool.steps}
        benefits={[]}
        faqs={faqs}
        currentToolId={slug}
        relatedCategoryId="students"
        breadcrumbs={breadcrumbs}
        accuracyNote={false}
      >
        <Workspace />
        <p className="mx-auto mt-5 max-w-7xl px-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
          Reference <a className="underline underline-offset-2" href={tool.source.url}>{tool.source.name}</a>
        </p>
      </ToolPageShell>
    </>
  );
}
