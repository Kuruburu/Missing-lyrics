import { create } from "zustand";

// Mirrors the "up to 10 songs" rule documented on the Bundle model.
export const MAX_SONGS = 10;

export type SetupMode = "songs" | "bundle";

export interface SetupItem {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
}

// How a round is played. The three `show*` flags are hints shown alongside the
// lyrics, so turning them off is what makes a round harder; `fullSong` changes
// how much of the song a round covers in the first place.
export interface GameOptions {
  fullSong: boolean;
  showCover: boolean;
  showTitle: boolean;
  showArtist: boolean;
}

export type GameOptionKey = keyof GameOptions;

export const GAME_OPTION_KEYS = [
  "fullSong",
  "showCover",
  "showTitle",
  "showArtist",
] as const satisfies readonly GameOptionKey[];

const DEFAULT_OPTIONS: GameOptions = {
  // Off by default: one part is a couple of minutes, a whole song is a sitting.
  fullSong: false,
  showCover: true,
  showTitle: true,
  showArtist: true,
};

export interface GameSetupActions {
  setMode: (mode: SetupMode) => void;
  setQuery: (query: string) => void;
  setOption: (key: GameOptionKey, value: boolean) => void;
  addSong: (song: SetupItem) => void;
  removeSong: (id: string) => void;
  moveSong: (from: number, to: number) => void;
  selectBundle: (bundle: SetupItem) => void;
  clearBundle: () => void;
  reset: () => void;
}

interface GameSetupStore {
  mode: SetupMode;
  /** What the picker is filtered by. */
  query: string;
  songs: SetupItem[];
  bundle: SetupItem | null;
  options: GameOptions;
  actions: GameSetupActions;
}

const useGameSetupStore = create<GameSetupStore>()((set) => ({
  mode: "songs",
  query: "",
  songs: [],
  bundle: null,
  options: DEFAULT_OPTIONS,
  actions: {
    // Switching mode swaps the picker's contents wholesale, so a query typed
    // against the old list would silently filter the new one.
    setMode: (mode) => set({ mode, query: "" }),

    setQuery: (query) => set({ query }),

    setOption: (key, value) =>
      set((state) => ({
        options: { ...state.options, [key]: value },
      })),

    addSong: (song) =>
      set((state) => {
        if (state.songs.length >= MAX_SONGS || state.songs.some((existing) => existing.id === song.id)) {
          return state;
        }
        return { songs: [...state.songs, song] };
      }),

    removeSong: (id) =>
      set((state) => ({
        songs: state.songs.filter((song) => song.id !== id),
      })),

    moveSong: (from, to) =>
      set((state) => {
        if (from === to || from < 0 || to < 0 || from >= state.songs.length || to >= state.songs.length) {
          return state;
        }

        const songs = [...state.songs];
        const [moved] = songs.splice(from, 1);
        songs.splice(to, 0, moved);
        return { songs };
      }),

    selectBundle: (bundle) => set({ bundle }),
    clearBundle: () => set({ bundle: null }),
    reset: () => set({ query: "", songs: [], bundle: null, options: DEFAULT_OPTIONS }),
  },
}));

export const useGameSetupMode = () => useGameSetupStore((store) => store.mode);
export const useGameSetupQuery = () => useGameSetupStore((store) => store.query);
export const useGameSetupSongs = () => useGameSetupStore((store) => store.songs);
export const useGameSetupBundle = () => useGameSetupStore((store) => store.bundle);
export const useGameSetupOptions = () => useGameSetupStore((store) => store.options);
export const useGameSetupActions = () => useGameSetupStore((store) => store.actions);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupModeState = () => useGameSetupStore.getState().mode;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupQueryState = () => useGameSetupStore.getState().query;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupOptionsState = () => useGameSetupStore.getState().options;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupSongsState = () => useGameSetupStore.getState().songs;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupBundleState = () => useGameSetupStore.getState().bundle;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupActionsState = () => useGameSetupStore.getState().actions;
