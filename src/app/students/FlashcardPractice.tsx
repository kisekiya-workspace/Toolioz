'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { downloadBlob } from '@/components/tool-workbench/ToolWorkbench';
import { calculatorPageStyles as styles } from '@/app/finance/compound-interest/page.styles';
import { parseFlashcards } from '@/lib/students';

type Flashcard = { question: string; answer: string };
type Round = { cards: Flashcard[]; index: number; missed: Flashcard[]; revealed: boolean };

const examples = 'What is the function of a cell membrane? | It regulates what enters and leaves the cell.\nWhat is a prime number? | A whole number greater than 1 with exactly two positive divisors.\nWhat is the SI unit of force? | The newton.';
const exampleDeck = parseFlashcards(examples).cards ?? [];

function startRound(cards: Flashcard[]): Round {
  return { cards, index: 0, missed: [], revealed: false };
}

export default function FlashcardPractice() {
  const [text, setText] = useState(examples);
  const [deck, setDeck] = useState(exampleDeck);
  const [round, setRound] = useState(() => startRound(exampleDeck));
  const [error, setError] = useState('');
  const card = round.cards[round.index];

  function buildDeck() {
    const parsed = parseFlashcards(text);
    if (!parsed.cards) {
      setError(parsed.error ?? 'Enter a deck.');
      return;
    }
    setDeck(parsed.cards);
    setRound(startRound(parsed.cards));
    setError('');
  }

  function grade(missed: boolean) {
    setRound((current) => {
      const active = current.cards[current.index];
      if (!active || !current.revealed) return current;
      return {
        ...current,
        index: current.index + 1,
        missed: missed ? [...current.missed, active] : current.missed,
        revealed: false,
      };
    });
  }

  function saveDeck() {
    const content = deck.map(({ question, answer }) => `${question}\t${answer.replaceAll('\t', ' ')}`).join('\n');
    downloadBlob(content, 'flashcards.txt', 'text/plain;charset=utf-8');
  }

  return (
    <div className={styles.grid}>
      <Card className={styles.inputCard}>
        <div className="space-y-4">
          <label htmlFor="flashcard-pairs" className="text-sm font-semibold">Question and answer pairs</label>
          <textarea id="flashcard-pairs" aria-describedby="flashcard-format" className="min-h-48 w-full resize-y rounded-lg border border-border bg-background p-3 text-sm" maxLength={60000} value={text} onChange={(event) => { setText(event.target.value); setError(''); }} />
          <p id="flashcard-format" className="text-xs text-muted-foreground">One card per line. Separate the question from its answer with a tab or |.</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={buildDeck}>Build deck</Button>
            <Button type="button" variant="outline" onClick={saveDeck}><Download size={16} aria-hidden="true" /> Download active deck</Button>
          </div>
          {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
        </div>
      </Card>
      <Card className="min-w-0 overflow-hidden p-0">
        <section className="min-h-52 bg-[#25214d] p-5 text-white sm:p-6" aria-live="polite">
          {card ? (
            <>
              <p className="text-sm text-purple-200">Card {round.index + 1} of {round.cards.length}</p>
              <p className="mt-4 break-words text-xl font-semibold">{card.question}</p>
              {round.revealed && <p className="mt-4 break-words border-t border-white/25 pt-4 text-base">{card.answer}</p>}
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold">Round complete</h2>
              <p className="mt-4">{round.cards.length - round.missed.length} recalled · {round.missed.length} to review</p>
            </>
          )}
        </section>
        <div className="flex flex-wrap gap-2 p-4">
          {card ? (
            round.revealed ? (
              <>
                <Button variant="outline" type="button" onClick={() => grade(true)}>Missed it</Button>
                <Button type="button" onClick={() => grade(false)}>Got it</Button>
              </>
            ) : (
              <Button type="button" onClick={() => setRound((current) => ({ ...current, revealed: true }))}>Reveal answer</Button>
            )
          ) : (
            <>
              {round.missed.length > 0 && <Button type="button" onClick={() => setRound(startRound(round.missed))}>Retry missed cards</Button>}
              <Button type="button" variant="outline" onClick={() => setRound(startRound(deck))}>Practice all cards</Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
