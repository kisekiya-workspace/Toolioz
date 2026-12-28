import type { Metadata } from 'next';
import Link from 'next/link';
import { HandwrittenArticle } from '@/components/blog/HandwrittenArticle';
import { JSONLD } from '@/components/ui/JSONLD';
import { buildArticleMetadata } from '@/lib/seo';

export const metadata: Metadata = buildArticleMetadata({
  title: 'Word limits and character limits',
  description:
    'How to tell a word limit from a character limit, count the same text the form will count, and stop guessing from a page estimate.',
  path: '/blog/word-counter',
  modifiedTime: '2026-12-28',
});

export default function WordCounterArticlePage() {
  return (
    <HandwrittenArticle>
      <JSONLD
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'The form says 650 words, or maybe 4,000 characters',
          dateModified: '2026-12-28',
          author: { '@type': 'Organization', name: 'Toolioz', url: 'https://toolioz.com/about' },
          mainEntityOfPage: 'https://toolioz.com/blog/word-counter',
        }}
      />

      <h1>The form says 650 words, or maybe 4,000 characters</h1>

      <p>
        You are not looking for a lecture on writing. You are looking at a box with a number on it, and a
        draft that might be over. Sometimes the number is words. Sometimes it is characters. Sometimes the
        assignment says “two pages” and everyone pretends that means the same thing in every font. The first
        useful question is not “how long is this?” It is “which unit is this form actually counting?”
      </p>
      <p>
        A word count groups letters that sit between spaces. A character count counts letters, punctuation,
        spaces, and usually the line breaks you cannot see. Those two numbers are not interchangeable. A
        draft that looks short in words can still blow a character cap if the sentences are full of long
        terms. A draft that looks fine in characters can still fail a word cap. Guessing from the look of
        the page is how people paste, get rejected, and then cut the wrong paragraph.
      </p>
      <p>
        On Toolioz the counting lives on the <Link href="/tools/text-tools">text tools</Link> page. The older
        address <code>/tools/word-counter</code> just points there. You paste the draft, and the page shows
        words, characters, characters without spaces, sentences, lines, paragraphs, and a rough reading
        time. The text stays in the tab. That matters if the draft is a personal statement or unpublished
        client copy. You should not have to upload an essay to learn how long it is.
      </p>

      <h2>Count the same span of text the form will see</h2>
      <p>
        A counter cannot decide whether the title, the quotations, or the reference list are inside the
        limit. The assignment decides that. If the bibliography is excluded, leave it out of the box. If
        the form only stores the answer field, do not count the whole document around that field. A precise
        number for the wrong span of text is still the wrong number.
      </p>
      <p>
        Paste, then read the figure that matches the rule. Word limit: look at Words. Character limit that
        includes spaces: look at Characters. Character limit that excludes spaces: look at the no-spaces
        figure, and only if the rule actually says so. When a form says “characters” and nothing else, it
        almost always includes spaces, because the box is counting keys.
      </p>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/blog/word-counter-vs-characters.svg"
          alt="Word count and character count for one sentence"
          width={800}
          height={420}
        />
        <figcaption>
          “Count the draft before the form does.” is 7 words, 36 characters, and 30 characters without
          spaces.
        </figcaption>
      </figure>
      <p>
        English prose often lands around five or six characters per word once you count the space after
        the word. That is a planning hint, not a conversion rule. A 4,000-character cap is not “about 800
        words” in any official sense. Count the actual draft.
      </p>

      <h2>How the Toolioz counter is counting</h2>
      <p>
        Words are counted after trim. Empty text is zero. Otherwise the text is split on whitespace. Extra
        spaces between words do not add words. Leading and trailing spaces do not add words. They do add
        characters in the with-spaces total. A hyphenated compound with no spaces, like well-known, counts
        as one word. A contraction counts as one word. A year like 2026 counts as one word.
      </p>
      <p>
        Characters use the full pasted string, including spaces and line breaks. A blank line between
        paragraphs adds newline characters. If you are under a character cap, those invisible breaks still
        spend budget. Word count does not care about blank lines except as separators.
      </p>
      <p>
        Sentence count is an estimate. It splits on periods, question marks, and exclamation marks.
        Abbreviations can fool it. Paragraphs are blocks separated by blank lines. A poem with single line
        breaks may show as one paragraph and many lines. Reading time divides words by 200 and rounds up.
        A 201-word draft shows two minutes. That is a planning aid, not a promise about how fast you read.
      </p>
      <p>
        The same page can change case or collapse extra spaces. Those buttons rewrite the draft. Count the
        version you will actually submit. If you clean the spaces, count after cleaning. If you copy the
        text out before experimenting, you can get the original back. Closing the tab is a poor undo.
      </p>

      <h2>Application limits are not all the same kind of limit</h2>
      <p>
        Limits change by year and by form. Open the current official page, not a memory of last cycle.{' '}
        <a href="https://www.ucas.com/undergraduate/applying-university/writing-your-personal-statement">
          UCAS
        </a>{' '}
        talks about making the most of 4,000 characters in the personal statement. That is a character cap.
        Count characters, including spaces, then confirm in the UCAS box. A word counter alone will not
        save you there.
      </p>
      <p>
        Common App’s member support page says there is no minimum word count for the essay and asks for a
        complete answer. The live application still enforces whatever maximum the current cycle uses. Count
        words while you draft, then paste and read the form counter. The box that can reject the paste is
        the official counter. A blog, including this one, is not.
      </p>
      <p>
        Classroom rules are messier. Some teachers exclude the title. Some include quotations. Some count
        footnotes. If the rubric is silent, ask. And if the rule is pages, a word counter cannot certify
        it. Font, size, margins, and line spacing move a page count. Check the layout you will actually
        submit.
      </p>

      <h2>Why Word and a website sometimes disagree</h2>
      <p>
        Two counters can both be “right” and still differ by a word or two. Hyphens, dashes with spaces
        around them, slashes, emoji, and text boxes are the usual reasons. Microsoft Word can include or
        exclude footnotes depending on a setting. A web form counts only what sits in its box. Chinese or
        Japanese text without spaces will not follow the same whitespace rule Toolioz uses. For those
        scripts, use a counter that documents its word-break rules, and still confirm in the submission
        system.
      </p>
      <p>
        When the limit is tight, keep a small margin. If the form counter comes back higher, trust the form
        and cut. If it comes back lower, you may have counted a title the form ignored. Align the spans,
        then recount. Do not submit on a hope that “close enough” will pass.
      </p>

      <h2>Cutting and adding without wrecking the draft</h2>
      <p>
        If you are over a word limit, cut examples that repeat the same point. Do not cut the sentence that
        actually answers the question. If you are under a minimum, add evidence, not a pile of adjectives.
        The counter shows the gap. It does not write the missing argument.
      </p>
      <p>
        Character limits punish long words. A thesaurus pass can blow a character cap while the word count
        stays flat. The reverse is also true: a shorter phrase can save characters without changing the
        word count much. Watch the unit you are actually fighting.
      </p>
      <p>
        Emoji are a separate rule from length. Some admissions pages forbid them. A counter will still
        count them. Permission and length are different checks.
      </p>

      <h2>Before you submit</h2>
      <p>
        Write down the unit, the maximum, and which sections count. Paste only that span into{' '}
        <Link href="/tools/text-tools">text tools</Link>. Read Words or Characters as the rule requires. Leave a
        margin. Paste into the form. Read the form counter. Save the final text with the final count, so
        the next college or the next class starts from a known version instead of “about 600 words.”
      </p>
      <p>
        Length is one constraint. It is not a grade, a plagiarism check, or a substitute for answering the
        prompt. Get the number right so the writing can be judged on the writing. If you are also trying
        to work out a term average in the same week, that is a different measurement. The{' '}
        <Link href="/blog/gpa-calculator">GPA notes</Link> cover that one.
      </p>
    </HandwrittenArticle>
  );
}
