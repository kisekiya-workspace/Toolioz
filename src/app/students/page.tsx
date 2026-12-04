import { ClusterHub } from '@/components/hub/ClusterHub';
import { JSONLD } from '@/components/ui/JSONLD';
import { buildCollectionPageJsonLd, buildPageMetadata } from '@/lib/seo';

const path = '/students';
const title = 'Student Tools';
const description = 'Calculate GPA, final grades, and attendance. Build an exam study plan and practice with your own flashcards.';

export const metadata = buildPageMetadata({ title, description, path });

export default function StudentsPage() {
  return (
    <>
      <JSONLD data={buildCollectionPageJsonLd({ name: title, description, path })} />
      <ClusterHub
        prefix="/students/"
        eyebrow="School and college"
        title="Student"
        highlight="tools"
        subtitle={description}
        groupTitle="Grades, exam prep, and practice"
        groupDescription="Five tools for planning your classes and studying."
        searchPlaceholder="Search GPA, attendance, flashcards…"
      />
    </>
  );
}
