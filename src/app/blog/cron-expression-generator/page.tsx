import type { Metadata } from 'next';
import Link from 'next/link';
import { HandwrittenArticle } from '@/components/blog/HandwrittenArticle';
import { JSONLD } from '@/components/ui/JSONLD';
import { buildArticleMetadata } from '@/lib/seo';

export const metadata: Metadata = buildArticleMetadata({
  title: 'Read and write a cron expression',
  description:
    'How to read a five-field cron expression, catch the weekday trap, and check the next run times before a job goes live.',
  path: '/blog/cron-expression-generator',
  modifiedTime: '2026-12-28',
});

export default function CronExpressionArticlePage() {
  return (
    <HandwrittenArticle>
      <JSONLD
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'That cron line looks like noise until it runs at the wrong hour',
          dateModified: '2026-12-28',
          author: { '@type': 'Organization', name: 'Toolioz', url: 'https://toolioz.com/about' },
          mainEntityOfPage: 'https://toolioz.com/blog/cron-expression-generator',
        }}
      />

      <h1>That cron line looks like noise until it runs at the wrong hour</h1>

      <p>
        Nobody sits down hoping to become a cron poet. You have a backup, a digest email, a cache warm, or a
        certificate check, and the scheduler wants five fields that look like punctuation. You paste something
        from memory, the job runs, and three days later you discover it has been firing every minute of the
        nine o’clock hour because the minute field was still an asterisk.
      </p>
      <p>
        The fear is not the syntax. The fear is a quiet mistake that only shows up when the job touches real
        data, or when it does not run at all and nobody notices until Monday. A generator is useful if it
        shows you the next few run times. A generator that only emits a string still leaves the expensive
        bugs in place.
      </p>
      <p>
        This is a walk through five-field Unix cron, the kind crontab, many CI schedules, and Kubernetes
        CronJobs expect. The <Link href="/devtools/cron-generator">cron generator</Link> on Toolioz builds that
        string and lists the next five times in your browser’s time zone. It does not install the job. It
        does not SSH anywhere. It also does not write Quartz or AWS six-field cron. Those look similar and
        are not the same.
      </p>

      <h2>Read the five fields from left to right</h2>
      <p>
        A Unix cron expression is minute, hour, day of month, month, day of week. That order is the whole
        map. <code>30 2 * * 1</code> is minute 30, hour 2, any day of the month, any month, Monday. If you
        read it as “2:30 on the first,” you have already swapped fields.
      </p>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/cron-five-fields.svg"
          alt="Five field cron expression from minute to weekday"
          width={800}
          height={420}
        />
        <figcaption>Minute first. Then hour. Then the two day fields. Then month. Weekday last.</figcaption>
      </figure>
      <p>
        An asterisk means every allowed value. A comma is a list. A hyphen is a range, inclusive. A slash is
        a step. <code>*/15</code> in the minute field means 0, 15, 30, and 45. It does not mean “every 15
        minutes from whenever I saved the job.” Steps restart at the bottom of the field.
      </p>
      <p>
        The most common first-day mistake is leaving the minute as <code>*</code>.{' '}
        <code>* 9 * * *</code> runs every minute from 09:00 through 09:59. That is sixty runs, not one. A
        daily 09:00 job is <code>0 9 * * *</code>. Weekdays at 09:00 is <code>0 9 * * 1-5</code>. Write the
        minute as a number unless you truly want every minute.
      </p>
      <p>
        Steps also stay inside one field. <code>*/35</code> in minutes fires at :00 and :35, then waits for
        the next hour. It is not “every 35 minutes of elapsed time.” If you need that, cron is the wrong
        clock. The <a href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab manual</a> spells
        out the same trap.
      </p>

      <h2>A few expressions worth recognizing on sight</h2>
      <p>
        <code>0 0 * * *</code> is midnight every day, in the scheduler’s time zone. <code>0 * * * *</code> is
        the top of every hour. <code>*/5 * * * *</code> is every five minutes. <code>0 0 1 * *</code> is
        midnight on the first of the month. <code>0 0 * * 0</code> is midnight on Sunday. Toolioz treats 0 as
        Sunday and uses 0 through 6 for the weekday buttons. Some crons also accept 7 for Sunday. If you type
        7, confirm the target accepts it. Teams argue about this more than they should. Pick 0 and move on.
      </p>
      <p>
        The generator starts on <code>*/15 * * * *</code> and offers presets for midnight, every five minutes,
        top of the hour, weekdays at 09:00, the first of the month, and Sunday. Presets are starting points.
        After you click one, still read the English sentence and the next-run list. If those two disagree with
        what you meant, the string is wrong even if it looks official.
      </p>
      <p>
        Month and weekday names such as JAN or MON work in many crons. Numbers are safer on a minimal system.
        The Toolioz builder writes numbers. If you paste names, watch the next-run list. An error is better
        than a silent misread.
      </p>

      <h2>The day-of-month and weekday trap</h2>
      <p>
        This is the bug that pages people. In classic crontab, if both day of month and day of week are
        restricted, the job runs when <em>either</em> field matches. The manual’s example is{' '}
        <code>30 4 1,15 * 5</code>: 04:30 on the 1st and 15th, and also every Friday. People who wanted “the
        first Monday” or “Friday the 13th” get a pile of extra runs.
      </p>
      <p>
        The usual fix is to leave one of those day fields as <code>*</code> and, if you need the other
        condition, check it inside the script. Want the first Monday? Run every Monday, then exit unless the
        date is 1 through 7. Want Friday the 13th? Run on the 13th, then exit unless it is Friday. A
        generator cannot invent AND logic that classic cron does not have.
      </p>
      <p>
        Quartz and AWS EventBridge dodge this by requiring <code>?</code> in one of the two day fields. If
        you paste a Unix string into those systems without reading their rules, you get a second family of
        bugs. Sunday numbering changes too. On several of those systems, Sunday is 1, not 0. That is how a
        Monday job becomes a Sunday job.
      </p>

      <h2>The clock on the server is the clock that matters</h2>
      <p>
        Cron does not know your laptop’s idea of 9 a.m. It uses the machine’s zone, or the zone the service
        documents. A lot of cloud boxes are UTC. GitHub Actions schedules are UTC unless you set a timezone.{' '}
        <code>0 9 * * 1-5</code> on a UTC server is 09:00 UTC, which is 14:30 in India. The next-run list on
        Toolioz uses the browser zone. That can match your laptop and still not match the server.
      </p>
      <p>
        Convert the intended local time into the server zone, then write the hour and minute in that zone.
        If a log line is sitting in Unix time and you need a human clock, the{' '}
        <Link href="/devtools/timestamp-converter">timestamp converter</Link> helps with the reading. It does not
        rewrite cron.
      </p>
      <p>
        Daylight saving adds another wrinkle. A skipped hour may never fire. A repeated hour may fire twice.
        A 02:30 daily job in a zone that springs forward can vanish once a year. If the job has to be
        reliable, schedule it in UTC or pick an hour DST does not touch. Some crons support{' '}
        <code>CRON_TZ</code> in the file. That is a server setting, not a sixth field in the expression. The
        generator does not emit it.
      </p>

      <h2>Five-field cron is not every scheduler on earth</h2>
      <p>
        Unix cron cannot run every 30 seconds. The smallest unit is one minute. Sub-minute work needs a
        systemd timer or a loop inside the job. Nicknames such as <code>@daily</code> exist in some
        crontabs. Where they work, <code>@daily</code> is the same as <code>0 0 * * *</code>. If you are not
        sure the target accepts nicknames, write the five fields.
      </p>
      <p>
        Quartz often wants seconds. AWS wraps the expression in <code>cron()</code>. Spring has its own
        habits. Pasting a five-field string into a six-field box shifts every field. The job then runs at a
        time nobody intended, which is worse than a job that fails loudly.
      </p>
      <p>
        The expression is also not the whole crontab line. After the five fields comes the command, and on a
        system crontab, sometimes a user name. A perfect schedule with a wrong path still fails. Run the
        command by hand first. Comments in crontab belong on their own line. A comment on the same line as
        the command becomes part of the command.
      </p>

      <h2>Before the job is allowed to touch anything real</h2>
      <p>
        Read the five fields aloud. Confirm the minute is not an asterisk unless every minute is the point.
        Confirm weekday numbers. Confirm the server zone. Confirm you did not restrict both day fields
        unless OR is what you wanted. Look at the next five run times and ask whether those timestamps match
        the operational need.
      </p>
      <p>
        Then deploy a harmless command that writes a log line, wait for one real fire, and read the log. A
        schedule that looked right in a browser can still miss because the daemon uses another zone or
        another cron flavor. One observed run is worth more than a screenshot of a generator.
      </p>
      <p>
        Put the expression in version control with a comment that states the intended local time and zone.
        Future editors otherwise “fix” 09:00 UTC to 09:00 local and move the job. If the work is a backup or
        a billing close, add a check that complains when the job goes silent. Cron will not retry a missed
        minute because you hoped it would.
      </p>
      <p>
        When you want the builder, it is at{' '}
        <Link href="/devtools/cron-generator">toolioz.com/devtools/cron-generator</Link>. Start from a preset if
        one is close. Then distrust the string until the next-run list looks like the week you actually
        meant.
      </p>
    </HandwrittenArticle>
  );
}
