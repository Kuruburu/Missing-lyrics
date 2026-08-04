"use client";

import type { BlankResult } from "@/lib/game";
import { matchSectionLabel } from "@/lib/lyrics";

/**
 * The part being guessed: its lines, with every {{n}} rendered as a gap.
 *
 * Before marking, a gap is an input. After marking it becomes the guess with a
 * tick, or the guess struck through with a cross and the real word beside it.
 */

/** Splits a line into text and {{n}} markers, keeping both. */
const TOKEN_RE = /(\{\{\d+\}\})/;
const INDEX_RE = /^\{\{(\d+)\}\}$/;

interface LyricsGapsProps {
  text: string;
  guesses: Record<number, string>;
  onGuess: (index: number, value: string) => void;
  /** Set once the round has been checked; until then the gaps are editable. */
  results: BlankResult[] | null;
  answerLabel: string;
}

export function LyricsGaps({ text, guesses, onGuess, results, answerLabel }: LyricsGapsProps) {
  const resultFor = (index: number) => results?.find((result) => result.index === index) ?? null;

  return (
    <div className="flex flex-col gap-1">
      {text.split("\n").map((line, lineIndex) => {
        // Blank lines separate stanzas — keep them as breathing room.
        if (!line.trim()) return <span key={lineIndex} className="h-4" />;

        // A part played on its own has had its header stripped by
        // `splitIntoParts`; a whole song still carries them.
        const section = matchSectionLabel(line);
        if (section !== null) {
          return (
            <p key={lineIndex} className="text-label mt-3 first:mt-0">
              {section}
            </p>
          );
        }

        return (
          <p key={lineIndex} className="text-lyrics">
            {line.split(TOKEN_RE).map((token, tokenIndex) => {
              const marker = token.match(INDEX_RE);
              if (!marker) return <span key={tokenIndex}>{token}</span>;

              const index = Number(marker[1]);
              const result = resultFor(index);

              if (result) return <MarkedGap key={tokenIndex} result={result} answerLabel={answerLabel} />;

              return (
                <input
                  key={tokenIndex}
                  value={guesses[index] ?? ""}
                  onChange={(event) => onGuess(index, event.target.value)}
                  aria-label={`${index}`}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="text-lyrics mx-1 w-32 rounded-lg border-2 border-ink bg-white/80 px-2 py-0.5 align-baseline outline-none focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                />
              );
            })}
          </p>
        );
      })}
    </div>
  );
}

function MarkedGap({ result, answerLabel }: { result: BlankResult; answerLabel: string }) {
  if (result.isCorrect) {
    return (
      <span className="mx-1 inline-flex items-baseline gap-1 rounded-lg border-2 border-correct bg-correct/10 px-2 py-0.5 text-correct">
        <span aria-hidden>✓</span>
        {result.guess}
      </span>
    );
  }

  return (
    <span className="mx-1 inline-flex items-baseline gap-1 rounded-lg border-2 border-wrong bg-wrong/10 px-2 py-0.5">
      <span aria-hidden className="text-wrong">
        ✗
      </span>
      {/* An empty gap has nothing to strike through, so only the answer shows. */}
      {result.guess ? <s className="text-wrong">{result.guess}</s> : null}
      <span className="text-correct" title={answerLabel}>
        {result.answer}
      </span>
    </span>
  );
}

export default LyricsGaps;
