# Zustand store conventions

Applies to every store file in `lib/stores/`.

## Reference implementation

`lib/stores/game-setup.ts` is the canonical example — read it alongside this doc:

```ts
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

export interface GameSetupActions {
  setMode: (mode: SetupMode) => void;
  addSong: (song: SetupItem) => void;
  removeSong: (id: string) => void;
  moveSong: (from: number, to: number) => void;
  selectBundle: (bundle: SetupItem) => void;
  clearBundle: () => void;
  reset: () => void;
}

interface GameSetupStore {
  mode: SetupMode;
  songs: SetupItem[];
  bundle: SetupItem | null;
  actions: GameSetupActions;
}

const useGameSetupStore = create<GameSetupStore>()((set) => ({
  mode: "songs",
  songs: [],
  bundle: null,
  actions: {
    setMode: (mode) => set({ mode }),
    addSong: (song) =>
      set((state) =>
        state.songs.length >= MAX_SONGS ||
        state.songs.some((existing) => existing.id === song.id)
          ? state
          : { songs: [...state.songs, song] },
      ),
    // …
  },
}));

export const useGameSetupMode = () => useGameSetupStore((store) => store.mode);
export const useGameSetupSongs = () =>
  useGameSetupStore((store) => store.songs);
export const useGameSetupBundle = () =>
  useGameSetupStore((store) => store.bundle);
export const useGameSetupActions = () =>
  useGameSetupStore((store) => store.actions);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupModeState = () => useGameSetupStore.getState().mode;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupSongsState = () => useGameSetupStore.getState().songs;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupBundleState = () => useGameSetupStore.getState().bundle;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupActionsState = () => useGameSetupStore.getState().actions;
```

## Naming

For a store about `<Domain>` (e.g. `game-setup`), file `lib/stores/<domain>.ts`:

| Thing             | Name                                                               |
| ----------------- | ------------------------------------------------------------------ |
| File              | `lib/stores/<domain>.ts` (e.g. `game-setup.ts`, kebab-case)        |
| Actions type      | `<Domain>Actions` (e.g. `GameSetupActions`)                        |
| Store type        | `<Domain>Store` (e.g. `GameSetupStore`)                            |
| `create()` result | `use<Domain>Store` (e.g. `useGameSetupStore`) — **never exported** |

## File layout, top to bottom

1. **Imports.**
2. **Local types and constants**, at the top of the file — e.g. `SetupMode`,
   `SetupItem`, `MAX_SONGS`. Only add a comment above one when the concept it
   encodes is genuinely non-obvious (e.g. that `MAX_SONGS` mirrors a rule in the
   Prisma schema); otherwise leave it uncommented. Don't write explanatory prose
   for a type whose name and shape already say everything.
3. **`<Domain>Actions` type** — every method that will live on `state.actions`,
   i.e. all the mutators for this store.
4. **`<Domain>Store` type** — every state field, plus `actions: <Domain>Actions`
   as the last field.
5. **`create<...>()`** building the store from the two types above.
6. **Selector hooks** (see below).
7. **Non-reactive getters** (see below).

## The store hook is private

`use<Domain>Store` (the `create(...)` result) is **never exported and never
imported anywhere outside this file** — not even within `lib/stores/`. Every
external read goes through the selector hooks and getters described below.

## Selector hooks — one per state field

For every field in `<Domain>Store` except `actions`, export a singular selector
hook, prefixed with `use<Domain>`:

```ts
export const useGameSetupMode = () => useGameSetupStore((store) => store.mode);
export const useGameSetupSongs = () =>
  useGameSetupStore((store) => store.songs);
```

One field per hook, never a selector returning a new object or array — zustand v5
dropped the default shallow compare, so `(store) => ({ a, b })` re-renders on
every write to the store.

`actions` is the one exception: it is exported **as a whole**, not split into
per-method hooks. It is a stable object that is never replaced, so destructuring
it costs nothing:

```ts
export const useGameSetupActions = () =>
  useGameSetupStore((store) => store.actions);
```

## Non-reactive getters — for reads outside React

For every field, also generate a `get<Domain><Field>State` function, reading
through `.getState()` instead of the hook. Use these anywhere a value is needed
outside a component render (an event handler that shouldn't subscribe, a server
action's client-side caller, a non-React module):

```ts
export const getGameSetupSongsState = () => useGameSetupStore.getState().songs;
```

Same exception for `actions` — exported as a whole via `get<Domain>ActionsState`.

## Always generate the full set, export only what's used

When creating or extending a store, generate **both** the selector hook and the
getter for **every** field, even ones nothing currently calls. If a given
hook/getter has no caller yet:

- Don't `export` it — declare it as a plain `const`.
- Put `// eslint-disable-next-line @typescript-eslint/no-unused-vars` directly
  above it.

```ts
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const getGameSetupModeState = () => useGameSetupStore.getState().mode;
```

This keeps the store's public surface complete and ready to use the moment a
caller needs a field, without a half-finished API.

## Client Components only

Stores are browser state. A file that imports from `lib/stores/` must be a
Client Component (`"use client"`), and a Server Component must never read one —
it would read the module-level store shared by every request on the server.
Anything the server knows (session, database rows) is passed in as props and
lands in the store from the client side.

## Persistence

When a store's state should survive a reload, wrap the state creator in `persist`
(from `zustand/middleware`) with `createJSONStorage(() => localStorage)`. List
every field that should be persisted explicitly in `partialize` — never persist
the whole state object, and never persist `actions`.

```ts
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const useGameSetupStore = create<GameSetupStore>()(
  persist((set) => ({/* … */}), {
    name: "game-setup",
    storage: createJSONStorage(() => localStorage),
    partialize: (state) => ({ mode: state.mode, songs: state.songs }),
  }),
);
```

Persisted state and server-rendered HTML disagree on the first paint, so a
persisted store needs `skipHydration: true` plus a `rehydrate()` call in an
effect, or the component that reads it must not render its persisted parts until
mounted. Don't reach for `persist` unless the state is genuinely worth that.
