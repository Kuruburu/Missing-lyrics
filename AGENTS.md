# AGENTS.md

Next.js 16 (App Router, Turbopack) + Auth.js v5 + Prisma v7 + Tailwind v4.

## Typography

Every piece of text gets **exactly one** typography utility from `app/globals.css` and
nothing else. These eight classes are the complete set:

| Class               | Use for                                             |
| ------------------- | --------------------------------------------------- |
| `text-title`        | Page / screen titles (playful, outlined)            |
| `text-subtitle`     | Section headings (playful)                          |
| `text-label`        | Buttons, form labels, chips (playful, body size)    |
| `text-label-invert` | Same as `text-label`, white — on dark surfaces      |
| `text-lyrics`       | Lyrics and anything read at length (large, legible) |
| `text-default`      | Regular body copy                                   |
| `text-description`  | Secondary / helper copy (smaller, dimmer)           |
| `text-error`        | Form field errors and failed submits (red)          |

Each one already sets font family, size, weight, line-height, letter-spacing **and
color**. Do not restate any of that at the call site.

**Never** put these in a component's `className`:

- font utilities — `font-sans`, `font-bold`, `font-medium`, `italic`, …
- size utilities — `text-sm`, `text-xl`, `text-[18px]`, …
- leading / tracking — `leading-*`, `tracking-*`
- **text color** — `text-white`, `text-gray-300`, `text-ink`, `text-[#fff]`, …
  Color comes from the typography class. Only add a color utility when the user
  explicitly asks for that specific element to be a different color.

Layout utilities are fine and expected alongside them: `text-center`, `mb-4`, `px-6`,
`truncate`, `flex`, `w-full`, etc.

```tsx
// good
<h1 className="text-title mb-4 text-center">{t("app.title")}</h1>
<p className="text-description">{t("auth.signedInAs")}</p>

// bad — restates the type scale, and hardcodes a color
<h1 className="text-title text-4xl font-bold text-white mb-4">…</h1>
<p className="text-sm text-gray-300">…</p>
```

If a design needs a look none of the eight cover, add a **new** `@utility` to
`app/globals.css` (with family + size + weight + leading + color) and document it in the
table above — do not compose it inline in a component.

The gradient background (`from-primary to-secondary`) is bright, so all text colors are
dark ink by design. Light text will be unreadable on it.

## Surfaces

The screen is built from "stickers": a chunky ink outline plus a hard, unblurred
offset shadow, so every box reads as a solid object lying on the gradient. Six
utilities in `app/globals.css` cover it — use them instead of composing
border/radius/shadow inline:

| Class            | Use for                                           |
| ---------------- | ------------------------------------------------- |
| `surface-screen` | The outer frame that holds the whole UI           |
| `surface-panel`  | A region inside the frame                         |
| `surface-card`   | A small tile inside a panel (library cards)       |
| `surface-inset`  | A recessed well (toggle tracks)                   |
| `surface-row`    | A flat row in a stacked list (setup list, picker) |
| `surface-slot`   | A dashed placeholder for an empty spot            |

Buttons carry the same look through the `raised` style in `components/button.tsx`.
If a surface needs a look these don't cover, add a new `@utility` and this row —
don't inline it.

Every page sits in `<Screen>` (`components/screen.tsx`), which draws the frame and
the game name straddling its top edge. Use `<ButtonLink>` rather than wrapping a
`<Button>` in a `<Link>` — both share `buttonClassName()`.

From `lg` up the frame is a **fixed box**: it fills the viewport left over by the
title, so it encloses the same area on every page and never resizes to fit its
contents. A page's root child must therefore take `lg:min-h-0 lg:flex-1`, every
flex column between it and the content needs `min-h-0`, and one region per column
takes `flex-1 overflow-y-auto` to absorb the overflow. Miss the `min-h-0` and the
column refuses to shrink below its content, which pushes the layout past the
frame's edge and gets clipped.

⚠ `surface-screen` sets `backdrop-filter`, which makes the frame a **containing
block for `position: fixed` descendants**. Anything fixed — drag overlays,
modals, toasts — must be `createPortal`'d to `document.body`, or it will render
offset by the frame's position instead of against the viewport.

## Search

`Song.searchText` and `Bundle.searchText` hold the row's title/artist (name/
description for bundles) folded to lower case with diacritics stripped by
`normalizeForSearch` in `lib/search.ts`. Queries are folded the same way, which
is what lets "pokaz" find "Pokaż" without the `unaccent` extension.

⚠ These columns are maintained by the application, not the database. **Every
create or update of a Song or Bundle must write `searchText: buildSearchText(…)`**
or the row becomes unfindable. If `normalizeForSearch` ever changes, every row
needs rebuilding: `pnpm db:backfill-search`.

Searching goes through `searchLibrary()` (`lib/library.ts`), exposed to Client
Components as the `searchLibraryAction` server action. Matching is `contains` per
query word, so it is a sequential scan — fine at this size, but the upgrade path
is a `pg_trgm` GIN index on `search_text` (a plain btree index cannot serve a
leading-wildcard LIKE).

## Accounts

Three ways in, all through Auth.js v5: Google, GitHub, and email/password. The
session is a **JWT** (`lib/auth.ts`) — that is what makes the Credentials
provider possible at all, since Auth.js does not support credentials with
database sessions. The Prisma adapter still holds users and accounts because
`Song.createdById` is a foreign key to `users.id`.

| File                     | Holds                                                     |
| ------------------------ | --------------------------------------------------------- |
| `lib/passwords.ts`       | scrypt hash + verify. The only place the format is parsed |
| `lib/accounts.ts`        | `signUp` / `verifyCredentials` — the domain logic         |
| `lib/validation/auth.ts` | The Yup schemas, shared by the form and the server        |
| `lib/actions/auth.ts`    | The server actions the form calls                         |
| `components/auth/`       | The Formik form                                           |

Rules that are easy to break:

- **`User.passwordHash` never leaves `lib/`.** `verifyCredentials` selects it
  and returns a user object without it; nothing else should `select` it at all.
- **Yup messages are i18n keys, not text** (`"login.errors.emailInvalid"`).
  Yup has no access to `t`, so whoever renders the error calls
  `t(error, { min: MIN_PASSWORD_LENGTH })`. A new message needs the key added to
  `login.errors` in **both** locale files.
- **`signIn()` throws on success.** It throws the redirect that navigates away,
  so code after it is the failure path — and a `catch` around it must re-throw
  anything that is not an `AuthError`, or the user ends up signed in on a page
  that never moves.
- **Signup refuses an email that already exists**, including one belonging to a
  Google/GitHub user with no password. Letting it set one would hand over that
  account to anyone who knows the address.
- **`?next=` goes through `safeRedirect`** (`lib/safe-redirect.ts`) before it
  reaches `signIn`. Note it is applied in `proxy.ts` too, not just the page.

Turning a signed-in visitor away from `/login` happens in `proxy.ts` rather than
the page, because `app/loading.tsx` means a Server Component's `redirect()` can
only manage a `<meta refresh>` by then — see the note there.

## Streaming

**No page waits on the database before it renders.** A page's chrome — heading,
back button, search field, toggles — is sent immediately and only the region
that actually needs a row streams in behind it. Two ways to draw that line,
depending on who owns the boundary:

- **The waiting region is a Server Component.** Move the `await` into a small
  child component and wrap that child in `<Suspense>`. It has to be its own
  component: awaiting in the page body blocks the whole page from returning, and
  a boundary around a child that never suspends streams nothing. See
  `app/browse/page.tsx`, `app/songs/[id]/page.tsx`, `app/bundles/[id]/page.tsx`
  — note that `params` is awaited inside the child too, for the same reason.
- **The waiting region is inside a Client Component** (because sibling state —
  a mode toggle, a search box — has to stay live while it loads). Call the
  loader **without awaiting** and pass the promise down as a prop; the client
  unwraps it with `use()` and puts its own `<Suspense>` around just that part.
  See `app/page.tsx` → `components/library/library-shelf.tsx` and
  `app/play/page.tsx` → `components/setup/setup-picker.tsx`.

Passing an unawaited promise across the boundary is only safe because
`getLibrary()` catches its own errors and resolves to empty shelves; a loader
that can reject would be an unhandled rejection.

Fallbacks use `<PanelFallback>` (`components/panel-fallback.tsx`), which draws
the panel's own box so the arriving content swaps the panel's _contents_ instead
of resizing the page. When the placeholder stands in for something taller than a
panel, lay out one real, `invisible` copy of it and float the spinner over it
rather than hard-coding a height — `ShelfFallback` in `library-shelf.tsx` is the
worked example. Two spinners on one screen read as two separate waits, so a
placeholder beside one that already spins gets no label.

`app/loading.tsx` is the backstop for the gap before a page's own shell exists.
Because it wraps every segment in a boundary, the response has already begun
streaming by the time a page runs, so `notFound()` renders the 404 UI under a
**200** status — true of these routes before and after any of this, and only
worth revisiting if a preview URL ever needs to be indexable.

## Client state

Cross-component client state goes in a zustand store under `lib/stores/`, one per
domain (`game-setup.ts` holds the play-setup line-up). See **@ZUSTAND.md** for the
store conventions — they are strict, and every store follows them: the `create()`
hook stays private, mutators live under `state.actions`, and each field gets both
a `use<Domain><Field>()` selector hook and a `get<Domain><Field>State()` getter.

Reordering uses **dnd-kit** (`@dnd-kit/core` + `sortable` + `modifiers`). Keep the
drag listeners on a dedicated handle rather than the whole row, so buttons inside
the row stay clickable and keyboard dragging still works, and register the handle
with `setActivatorNodeRef` or the collision rects come out offset.

## Internationalization

All user-facing strings go through **i18next** via **`next-i18next` v16** (App Router
mode). Never hardcode display text in a component.

### Structure — one namespace, one file per locale

```
app/i18n/
  config.ts            # i18nConfig — supported languages live here
  server.ts            # initServerI18next + getT/getResources re-export
  locales/
    en.json            # the ONLY English file
    pl.json            # the ONLY Polish file
```

**Do not** add namespaces or split translations across files. There is exactly one
namespace (`translation`, the default) and exactly one JSON file per locale. Adding
`ns: [...]` entries, a second namespace, or `locales/en/<ns>.json` subdirectories is a
regression — nest keys inside the single file instead:

```jsonc
{
  "auth": { "signOut": "Sign Out" }, // -> t("auth.signOut")
  "home": { "prismaData": "..." },
}
```

Every key added to `en.json` must be added to `pl.json` in the same commit. Keep the
two files structurally identical.

### Reading translations

- **Server Components / layouts / `generateMetadata`** — `const { t } = await getT()`
  imported from `@/app/i18n/server`. Import from there, never from
  `next-i18next/server` directly: `app/i18n/server.ts` runs `initServerI18next` on
  module load, and calling `getT()` without it throws.
- **Client Components** — `const { t } = useT()` from `next-i18next/client`
  (not `useTranslation` from `react-i18next`).
- Interpolate with i18next, not string concatenation: `t("auth.signInWith", { provider })`.

### Language detection

Detection is **server-side**, in `proxy.ts`: cookie (`i18next`) → `Accept-Language` →
`fallbackLng`. The resolved language reaches Server Components through the
`x-i18next-current-language` header and the client through `<I18nProvider language={lng}>`.

Do **not** wire up `i18next-browser-languagedetector` — client-side detection races the
server-rendered language and produces hydration mismatches.

`localeInPath` is `false`: the locale is **not** in the URL (`/`, not `/en/`). Routes stay
directly under `app/` with no `[lng]` segment. To switch language use `useChangeLanguage()`
(see `components/language-switcher.tsx`), which sets the cookie and refreshes the server tree.

### proxy.ts

`proxy.ts` (Next.js 16's renamed `middleware.ts`) composes Auth.js and i18n in one export:

```ts
export const proxy = auth((req) => i18nProxy(req));
```

Both must keep running — adding a second `proxy` export or replacing this one breaks
either sessions or language detection.

### Adding a language

1. Add the code to the `LangCodes` enum in `app/i18n/config.ts`.
2. Add `app/i18n/locales/<code>.json` with the full key set.
3. Add a `language.<code>` label to every locale file (the switcher renders it).

Nothing else — `supportedLngs`, the switcher, and the proxy all read the enum.

Stop adding random comments to the project.
only use comments for like architectual reasons or harder concepts to grasp, no need to explain everything in code with comments
