import { create } from "zustand";
import type { LibraryMode } from "@/lib/library";

export interface BrowseActions {
  setMode: (mode: LibraryMode) => void;
  setQuery: (query: string) => void;
  reset: () => void;
}

interface BrowseStore {
  mode: LibraryMode;
  /** What the results are filtered by, searched in the database. */
  query: string;
  actions: BrowseActions;
}

const useBrowseStore = create<BrowseStore>()((set) => ({
  mode: "bundles",
  query: "",
  actions: {
    // Bundles and songs are searched separately, so a query typed against one
    // list would silently filter the other.
    setMode: (mode) => set({ mode, query: "" }),
    setQuery: (query) => set({ query }),
    reset: () => set({ mode: "bundles", query: "" }),
  },
}));

export const useBrowseMode = () => useBrowseStore((store) => store.mode);
export const useBrowseQuery = () => useBrowseStore((store) => store.query);
export const useBrowseActions = () => useBrowseStore((store) => store.actions);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getBrowseModeState = () => useBrowseStore.getState().mode;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getBrowseQueryState = () => useBrowseStore.getState().query;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getBrowseActionsState = () => useBrowseStore.getState().actions;
