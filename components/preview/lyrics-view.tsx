"use client";

import type { LyricsLine } from "@/lib/lyrics";

/**
 * Lyrics, read rather than played: every `{{n}}` is either a covered gap or
 * the word that was taken out, underlined so you can still see where the gaps
 * fall. Nothing here is editable — <LyricsGaps> is the version you type into.
 */

interface LyricsViewProps {
  lines: LyricsLine[];
  /** False fills every gap back in with its answer. */
  showBlanks: boolean;
  /** Read out for a covered gap, which has no text of its own. */
  blankLabel: string;
}

export function LyricsView({ lines, showBlanks, blankLabel }: LyricsViewProps) {
  return (
    <div className="flex flex-col gap-1">
      {lines.map((line, lineIndex) => {
        if (line.kind === "break") return <span key={lineIndex} className="h-4" />;

        if (line.kind === "section") {
          return (
            <p key={lineIndex} className="text-label mt-3 first:mt-0">
              {line.label}
            </p>
          );
        }

        return (
          <p key={lineIndex} className="text-lyrics">
            {line.tokens.map((token, tokenIndex) => {
              if (token.kind === "text") return <span key={tokenIndex}>{token.value}</span>;

              // A gap with no Blank row behind it can only ever be covered.
              if (showBlanks || token.answer === null) {
                return (
                  <span
                    key={tokenIndex}
                    aria-label={blankLabel}
                    className="mx-1 inline-block w-24 rounded-lg border-2 border-ink bg-white/60 px-2 py-0.5 align-baseline"
                  >
                    {/* Keeps the chip on the line's baseline when it is empty. */}
                    <span aria-hidden className="invisible">
                      .
                    </span>
                  </span>
                );
              }

              return (
                <span key={tokenIndex} className="mx-0.5 rounded-md bg-action-from/40 px-1 underline decoration-2">
                  {token.answer}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
}

export default LyricsView;
