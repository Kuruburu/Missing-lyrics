import { create } from "zustand";

/** The Genius track being cut up, with its lyrics already fetched. */
export interface DraftSource {
  title: string;
  artist: string;
  imageUrl: string | null;
  geniusUrl: string;
  /** As fetched — placeholders are only written when the draft is saved. */
  lyrics: string;
}

export interface SongDraftActions {
  setQuery: (query: string) => void;
  setSource: (source: DraftSource) => void;
  clearSource: () => void;
  toggleBlank: (id: string) => void;
  clearBlanks: () => void;
  setMarking: (isMarking: boolean) => void;
  reset: () => void;
}

interface SongDraftStore {
  /** What the Genius search box holds. */
  query: string;
  source: DraftSource | null;
  /** Word ids from `tokenizeForEditing`, in click order. */
  blankIds: string[];
  /** True while clicking a word blanks it, rather than doing nothing. */
  isMarking: boolean;
  actions: SongDraftActions;
}

const useSongDraftStore = create<SongDraftStore>()((set) => ({
  query: "",
  source: null,
  blankIds: [],
  isMarking: true,
  actions: {
    setQuery: (query) => set({ query }),

    // Word ids are positions within one lyrics string, so a selection made
    // against the previous song would land on unrelated words in this one.
    setSource: (source) => set({ source, blankIds: [], isMarking: true }),

    clearSource: () => set({ source: null, blankIds: [] }),

    toggleBlank: (id) =>
      set((state) => ({
        blankIds: state.blankIds.includes(id)
          ? state.blankIds.filter((existing) => existing !== id)
          : [...state.blankIds, id],
      })),

    clearBlanks: () => set({ blankIds: [] }),
    setMarking: (isMarking) => set({ isMarking }),
    reset: () => set({ query: "", source: null, blankIds: [], isMarking: true }),
  },
}));

export const useSongDraftQuery = () => useSongDraftStore((store) => store.query);
export const useSongDraftSource = () => useSongDraftStore((store) => store.source);
export const useSongDraftBlankIds = () => useSongDraftStore((store) => store.blankIds);
export const useSongDraftIsMarking = () => useSongDraftStore((store) => store.isMarking);
export const useSongDraftActions = () => useSongDraftStore((store) => store.actions);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getSongDraftQueryState = () => useSongDraftStore.getState().query;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getSongDraftSourceState = () => useSongDraftStore.getState().source;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getSongDraftBlankIdsState = () => useSongDraftStore.getState().blankIds;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getSongDraftIsMarkingState = () => useSongDraftStore.getState().isMarking;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getSongDraftActionsState = () => useSongDraftStore.getState().actions;
