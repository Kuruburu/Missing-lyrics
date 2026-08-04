"use client";

import { useTransition } from "react";
import Image from "next/image";
import { useT } from "next-i18next/client";
import { Button, ButtonLink } from "@/components/button";
import { checkRoundAction } from "@/lib/actions/game";
import { useGameSetupOptions } from "@/lib/stores/game-setup";
import { useGameActions, useGameGuesses, useGameResults, useGameRoundIndex, useGameRounds } from "@/lib/stores/game";
import { GameSummary } from "./game-summary";
import { LyricsGaps } from "./lyrics-gaps";

/**
 * One round at a time: the song's header, the part to fill in, and a button
 * that checks the round and then moves on to the next one.
 */
export function GameScreen() {
  const { t } = useT();

  const rounds = useGameRounds();
  const roundIndex = useGameRoundIndex();
  const guesses = useGameGuesses();
  const results = useGameResults();
  const { setGuess, recordResult, nextRound } = useGameActions();
  const options = useGameSetupOptions();

  const [isChecking, startCheck] = useTransition();

  // The store is client-only, so a reload lands here with nothing to play.
  if (rounds.length === 0) {
    return (
      <section className="surface-panel flex flex-col items-center gap-4 p-8 text-center">
        <h2 className="text-subtitle">{t("game.noRounds.title")}</h2>
        <p className="text-description">{t("game.noRounds.hint")}</p>
        <ButtonLink href="/play">{t("game.noRounds.action")}</ButtonLink>
      </section>
    );
  }

  if (roundIndex >= rounds.length) return <GameSummary />;

  const round = rounds[roundIndex];
  // A round is marked once its result has been filed; results are in playing
  // order, so the current one is simply the last.
  const result = results.length > roundIndex ? results[roundIndex] : null;
  const isLastRound = roundIndex === rounds.length - 1;

  function handleCheck() {
    startCheck(async () => {
      // Send every gap, empty ones included, so they count against the total.
      const answers = Object.fromEntries(round.blankIndexes.map((index) => [String(index), guesses[index] ?? ""]));
      recordResult(await checkRoundAction(round.songId, answers));
    });
  }

  return (
    <section className="surface-panel flex min-h-0 flex-col gap-4 p-4 sm:p-5 lg:h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-description tabular-nums">
          {t("game.progress", { current: roundIndex + 1, total: rounds.length })}
        </span>
        {result ? (
          <span className="text-label tabular-nums">
            {t("game.roundScore", { score: result.score, total: result.total })}
          </span>
        ) : null}
      </div>

      {/* What the player is told about the song is the setup screen's call. */}
      {options.showCover || options.showTitle || options.showArtist ? (
        <div className="flex items-center gap-3">
          {options.showCover ? (
            <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-linear-to-br from-action-from to-action-to">
              {round.imageUrl ? (
                <Image src={round.imageUrl} alt="" fill sizes="56px" className="object-cover" />
              ) : (
                <span aria-hidden className="text-subtitle absolute inset-0 flex items-center justify-center">
                  ♪
                </span>
              )}
            </div>
          ) : null}

          <div className="min-w-0">
            {options.showTitle ? <p className="text-subtitle truncate">{round.title}</p> : null}
            {options.showArtist ? <p className="text-description truncate">{round.artist}</p> : null}
          </div>
        </div>
      ) : null}

      {round.section ? <p className="text-label">{round.section}</p> : null}

      <div className="min-h-0 flex-1 overflow-y-auto">
        <LyricsGaps
          text={round.text}
          guesses={guesses}
          onGuess={setGuess}
          results={result?.blanks ?? null}
          answerLabel={t("game.correctAnswer")}
        />
      </div>

      {result ? (
        <Button size="lg" className="w-full" onClick={nextRound}>
          {isLastRound ? t("game.seeResults") : t("game.nextSong")}
        </Button>
      ) : (
        <Button size="lg" className="w-full" onClick={handleCheck} disabled={isChecking}>
          {isChecking ? t("game.checking") : t("game.check")}
        </Button>
      )}
    </section>
  );
}

export default GameScreen;
