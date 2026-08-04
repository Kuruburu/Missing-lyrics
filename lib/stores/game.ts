import { create } from "zustand";
import type { GameRound, RoundResult } from "@/lib/game";

interface GameActions {
  /** Begins a game with the rounds the server built. */
  start: (rounds: GameRound[]) => void;
  setGuess: (index: number, value: string) => void;
  /** Files the marked round; the player then moves on with `nextRound`. */
  recordResult: (result: RoundResult) => void;
  nextRound: () => void;
  reset: () => void;
}

interface GameStore {
  rounds: GameRound[];
  /** Which round is on screen. Equal to rounds.length once the game is over. */
  roundIndex: number;
  /** Current round's answers, keyed by blank index. */
  guesses: Record<number, string>;
  /** One per round already marked, in playing order. */
  results: RoundResult[];
  actions: GameActions;
}

const useGameStore = create<GameStore>()((set) => ({
  rounds: [],
  roundIndex: 0,
  guesses: {},
  results: [],
  actions: {
    start: (rounds) => set({ rounds, roundIndex: 0, guesses: {}, results: [] }),

    setGuess: (index, value) =>
      set((state) => ({
        guesses: { ...state.guesses, [index]: value },
      })),

    recordResult: (result) =>
      set((state) => ({
        results: [...state.results, result],
      })),

    // Guesses are per round, so they go with it.
    nextRound: () => set((state) => ({ roundIndex: state.roundIndex + 1, guesses: {} })),

    reset: () => set({ rounds: [], roundIndex: 0, guesses: {}, results: [] }),
  },
}));

export const useGameRounds = () => useGameStore((store) => store.rounds);
export const useGameRoundIndex = () => useGameStore((store) => store.roundIndex);
export const useGameGuesses = () => useGameStore((store) => store.guesses);
export const useGameResults = () => useGameStore((store) => store.results);
export const useGameActions = () => useGameStore((store) => store.actions);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameRoundsState = () => useGameStore.getState().rounds;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameRoundIndexState = () => useGameStore.getState().roundIndex;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameGuessesState = () => useGameStore.getState().guesses;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameResultsState = () => useGameStore.getState().results;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameActionsState = () => useGameStore.getState().actions;
