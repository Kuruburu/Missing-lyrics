"use client";

import { useT } from "next-i18next/client";
import { ButtonLink } from "@/components/button";
import { useGameActions, useGameResults, useGameRounds } from "@/lib/stores/game";

/**
 * End of the game: what was played, and what it was worth. One gap is one
 * point, so the totals are just sums over the marked rounds.
 */
export function GameSummary() {
  const { t } = useT();

  const rounds = useGameRounds();
  const results = useGameResults();
  const { reset } = useGameActions();

  const score = results.reduce((sum, result) => sum + result.score, 0);
  const total = results.reduce((sum, result) => sum + result.total, 0);

  return (
    <section className="surface-panel flex min-h-0 flex-col gap-4 p-4 sm:p-5 lg:h-full">
      <div className="text-center">
        <h2 className="text-subtitle">{t("game.summary.title")}</h2>
        <p className="text-title">{t("game.summary.score", { score, total })}</p>
        <p className="text-description">{t("game.summary.scoreHint")}</p>
      </div>

      <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        {rounds.map((round, index) => {
          const result = results[index];
          if (!result) return null;

          return (
            <li key={round.songId} className="surface-row flex items-center gap-3 p-3">
              <span className="text-label w-5 shrink-0 text-center tabular-nums">{index + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-label truncate">{round.title}</p>
                <p className="text-description truncate">
                  {round.artist}
                  {round.section ? ` — ${round.section}` : ""}
                </p>
              </div>
              <span className="text-label shrink-0 tabular-nums">
                {t("game.roundScore", { score: result.score, total: result.total })}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Both routes leave the game behind, so both clear it on the way out. */}
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/play" size="lg" onClick={reset}>
          {t("game.summary.playAgain")}
        </ButtonLink>
        <ButtonLink href="/" variant="secondary" size="lg" onClick={reset}>
          {t("game.summary.home")}
        </ButtonLink>
      </div>
    </section>
  );
}

export default GameSummary;
