"use server";

import {
  buildRounds,
  bundleSongIds,
  checkRound,
  type GameRound,
  type RoundResult,
  type StartGameInput,
} from "@/lib/game";

/**
 * Server actions for playing. Answers are only ever produced by
 * `checkRoundAction`, i.e. after a guess has been committed.
 *
 * This file may only export async functions — that is what "use server" means —
 * so the types live in lib/game.ts.
 */

export async function startGameAction(input: StartGameInput): Promise<GameRound[]> {
  const songIds = input.mode === "bundle" ? await bundleSongIds(input.bundleId) : input.songIds;
  return buildRounds(songIds, { fullSong: input.fullSong });
}

export async function checkRoundAction(songId: string, guesses: Record<string, string>): Promise<RoundResult> {
  return checkRound(songId, guesses);
}
