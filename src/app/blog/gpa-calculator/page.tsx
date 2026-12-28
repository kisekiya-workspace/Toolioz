import type { Metadata } from 'next';
import Link from 'next/link';
import { HandwrittenArticle } from '@/components/blog/HandwrittenArticle';
import { JSONLD } from '@/components/ui/JSONLD';
import { buildArticleMetadata } from '@/lib/seo';

export const metadata: Metadata = buildArticleMetadata({
  title: 'Calculate a credit-weighted GPA',
  description:
    'Credit-weighted GPA in plain language, with a worked example, plus the courses that should stay out of the average.',
  path: '/blog/gpa-calculator',
  modifiedTime: '2026-12-28',
});

export default function GpaCalculatorArticlePage() {
  return (
    <HandwrittenArticle>
      <JSONLD
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'My GPA is not the average of my letter grades',
          dateModified: '2026-12-28',
          author: { '@type': 'Organization', name: 'Toolioz', url: 'https://toolioz.com/about' },
          mainEntityOfPage: 'https://toolioz.com/blog/gpa-calculator',
        }}
      />

      <h1>My GPA is not the average of my letter grades</h1>

      <p>
        Everyone quotes a GPA. Far fewer people calculate it the way the registrar does. The usual mistake
        is to turn the letters into numbers, add them up, and divide by the number of courses. That feels
        fair. It is also wrong on any campus that weights by credits. A one-credit lab cannot move the
        average the way a four-credit lecture can. If you ignore that, you can spend a weekend worrying
        about a number that was never going to be your transcript.
      </p>
      <p>
        The other worry is quieter. You look at a 3.48 and a scholarship cutoff of 3.50 and start wondering
        whether the school rounded, truncated, dropped a pass/fail course, or counted a repeat. A web
        calculator cannot appeal a transcript. It can show you the arithmetic, so you know whether you are
        looking at a real gap or a mismatched rule.
      </p>
      <p>
        The Toolioz <Link href="/students/gpa-calculator">GPA calculator</Link> asks for the school’s maximum
        grade points, then credits and points for each counted course. It does not guess that A- means 3.7.
        Campuses disagree about plus-minus values. A 4.0 school, a 4.33 school, and a 10-point school
        cannot share one letter table. You look up the points. The calculator does the weighting.
      </p>

      <h2>Quality points first, then divide</h2>
      <p>
        For each counted course, multiply credits by grade points. That product is the quality points for
        the course. Add the quality points. Add the credits. Divide. That is the whole formula. A plain
        average of the grade points is only correct when every course has the same credits, which is the
        special case, not the rule.
      </p>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/gpa-quality-points.svg"
          alt="Credit weighted GPA from quality points"
          width={800}
          height={420}
        />
        <figcaption>
          A 3-credit course at 4.0 and a 1-credit course at 2.0 make 14 quality points over 4 credits. The
          GPA is 3.50, not 3.00.
        </figcaption>
      </figure>
      <p>
        Here is a slightly larger check. Chemistry, 4 credits, 3.3 points, quality points 13.2. English, 3
        credits, 4.0 points, quality points 12.0. Lab, 1 credit, 2.0 points, quality points 2.0. Totals:
        27.2 quality points and 8 credits. GPA = 27.2 / 8 = 3.40. If you had averaged 3.3, 4.0, and 2.0
        without credits, you would have gotten about 3.10 and scared yourself for no reason. The lab
        matters. It just does not matter as much as Chemistry.
      </p>
      <p>
        The Illinois registrar’s{' '}
        <a href="https://www.registrar.illinois.edu/courses-grades/calculate-your-gpa/">GPA guide</a> uses
        this quality-point method and notes that some transcripts truncate rather than round. Notre Dame
        describes semester and cumulative GPA with the same division. The formula travels. The inputs do
        not. Your handbook is the table that counts.
      </p>

      <h2>Letters are a lookup, not a calculation</h2>
      <p>
        On a simple 4.0 table, A is 4, B is 3, C is 2, D is 1, and F is 0. Plus-minus tables add steps
        such as 3.7 and 3.3, or campus-specific values such as 3.67. Some schools cap A+ at 4.0. Others
        award 4.3. If you type 3.7 for an A- on a campus that uses 3.67, you will drift from the
        transcript and then distrust the calculator. The drift was the table.
      </p>
      <p>
        A 10-point CGPA is still a credit-weighted average if the school multiplies course points by
        credits. Enter 10 as the maximum and type the points the school uses. Do not convert a 10-point
        CGPA to a 4.0 GPA with a homemade ratio unless the target institution publishes that conversion.
        Admissions offices often have their own tables, and they will not use yours.
      </p>
      <p>
        Percentage marks are not GPA. A 78% is not 3.12 unless a published mapping says so. If the school
        reports percentages, convert with the school’s table first. The{' '}
        <Link href="/students/final-grade-calculator">final grade calculator</Link> answers a different question:
        the exam score you need to hit a target course percentage. It does not compute GPA.
      </p>
      <p>
        Weighted high-school GPA, with extra points for honors or AP, is another local rule. If an honors
        A is 5.0, set the maximum high enough and type 5.0 for that course. The calculator will not add
        the honors bump because the course title looks advanced.
      </p>

      <h2>Leave out the courses the school leaves out</h2>
      <p>
        Pass/fail, credit/no credit, audits, and some withdrawals carry progress without carrying GPA
        hours. If a course is not in GPA hours, leave it off. Including a pass as 4.0 inflates the
        average. Including a pass as 0.0 deflates it. Both are inventions.
      </p>
      <p>
        Repeats follow campus policy. Some schools replace the first grade. Some average both attempts.
        Some count both. A calculator cannot know which rule applies. Read the handbook, then enter only
        the attempts that still count, with the credits that still count.
      </p>
      <p>
        Transfer credit may sit in a transfer GPA, an overall GPA, or neither. Illinois prints several
        GPAs on the transcript for that reason. Compute the GPA the question asks for. A scholarship that
        wants institution GPA should not silently include transfer rows. Incomplete grades are not yet
        points. Leave them out until they convert. A hoped-for A is a projection. Label it as one.
      </p>

      <h2>Semester, cumulative, and major are different lists</h2>
      <p>
        Semester GPA uses only that term’s counted courses. Cumulative GPA uses every counted course so
        far. A strong new term moves cumulative GPA less as the credit total grows. After 90 credits, one
        3-credit A cannot lift the average the way it could after 12 credits. That is arithmetic, not a
        judgment on the A.
      </p>
      <p>
        Averaging term GPAs without weighting by term credits is wrong when one semester had 12 credits
        and another had 18. Add quality points and credits, then divide once. To project a future
        cumulative GPA, you can treat current credits and current GPA as one row, then add the planned
        courses. That shortcut is only as good as the current GPA. If the published number was truncated,
        the reconstructed quality points are an approximation.
      </p>
      <p>
        Major GPA uses only courses in the major. Compute it separately. A high major GPA and a lower
        overall GPA can both be true. Mixing the lists answers a question nobody asked. Attendance and
        study plans do not enter the formula either. Those have their own student tools. GPA still comes
        from counted credits and points.
      </p>

      <h2>Using the calculator without fooling yourself</h2>
      <p>
        Open the <Link href="/students/gpa-calculator">GPA calculator</Link>. Set the maximum from the handbook.
        Enter credits and points for each counted course. Names are optional labels. If a row is
        incomplete, the result stays blank rather than guessing. Read GPA, credits counted, and total
        quality points. Divide the quality points by the credits yourself if you want the check. Up to 30
        courses fit. A longer transcript can be summed in parts: quality points and credits for each year,
        then one final division.
      </p>
      <p>
        Do not type credits as 0 to ignore a course. Remove the row. Do not round each course to a whole
        number before adding. Keep the decimals, then divide. Toolioz shows two decimal places. If your
        registrar truncates, a hand value of 2.1875 can appear as 2.18 on that transcript. If a cutoff is
        strict, read the rounding rule before you celebrate a displayed 3.00.
      </p>
      <p>
        Planning is a fair use: what happens if the remaining 3-credit course is a B instead of an A, or
        whether a summer course can lift a cumulative average over a cutoff. Enter current totals plus the
        planned course. Read the new GPA. That is a scenario, not a posted grade. If a posted GPA
        disagrees with a careful worksheet, ask the registrar with the course list you used. Do not
        “correct” a transcript from a web page.
      </p>
      <p>
        If the same week also has an essay cap, keep that measurement separate. Length and GPA do not
        share a formula. The <Link href="/blog/word-counter">word-count notes</Link> are for the essay. This
        page is for the average.
      </p>
    </HandwrittenArticle>
  );
}
