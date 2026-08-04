# AGENTS.md

Next.js 16 (App Router, Turbopack) + Auth.js v5 + Prisma v7 + Tailwind v4.

## Typography

Every piece of text gets **exactly one** typography utility from `app/globals.css` and
nothing else. These seven classes are the complete set:

| Class              | Use for                                            |
| ------------------ | -------------------------------------------------- |
| `text-title`       | Page / screen titles (playful, outlined)           |
| `text-subtitle`    | Section headings (playful)                         |
| `text-label`       | Buttons, form labels, chips (playful, body size)   |
| `text-label-invert`| Same as `text-label`, white — on dark surfaces     |
| `text-lyrics`      | Lyrics and anything read at length (large, legible)|
| `text-default`     | Regular body copy                                  |
| `text-description` | Secondary / helper copy (smaller, dimmer)          |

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

If a design needs a look none of the seven cover, add a **new** `@utility` to
`app/globals.css` (with family + size + weight + leading + color) and document it in the
table above — do not compose it inline in a component.

The gradient background (`from-primary to-secondary`) is bright, so all text colors are
dark ink by design. Light text will be unreadable on it.

## Surfaces

The screen is built from "stickers": a chunky ink outline plus a hard, unblurred
offset shadow, so every box reads as a solid object lying on the gradient. Four
utilities in `app/globals.css` cover it — use them instead of composing
border/radius/shadow inline:

| Class            | Use for                                              |
| ---------------- | ---------------------------------------------------- |
| `surface-screen` | The outer frame that holds the whole UI              |
| `surface-panel`  | A region inside the frame                            |
| `surface-card`   | A small tile inside a panel (library cards)          |
| `surface-inset`  | A recessed well (toggle tracks)                      |

Buttons carry the same look through the `raised` style in `components/button.tsx`.
If a surface needs a look these don't cover, add a new `@utility` and this row —
don't inline it.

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
