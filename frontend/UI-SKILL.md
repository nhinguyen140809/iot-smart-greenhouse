# LeafyGreen UI — Authoring Conventions

Conventions for writing/editing React components in this project. The base setup
(LeafyGreenProvider, Tailwind, fonts, dedupe) is **already done** — this file is
the guide for ongoing work. Project-specific decisions are in
[Project conventions](#project-conventions) at the bottom; semantic design
guidance (color roles, type hierarchy, do/don't) lives in [DESIGN.md](./DESIGN.md).

## Prefer LeafyGreen components over plain HTML

When adding any UI element, check for a LeafyGreen equivalent first. Never use a
plain `<button>`, `<input>`, `<select>`, etc. when an `@leafygreen-ui` component
exists. Installed packages cover most needs:

| Need | Use |
|------|-----|
| Button, CTA | `@leafygreen-ui/button` → `Button` |
| Text input | `@leafygreen-ui/text-input` → `TextInput` |
| Password | `@leafygreen-ui/password-input` → `PasswordInput` |
| Dropdown / select | `@leafygreen-ui/select` → `Select`, `Option` |
| Number field | `@leafygreen-ui/number-input` → `NumberInput` |
| Radio | `@leafygreen-ui/radio-box-group` → `RadioBoxGroup` |
| Toggle, switch | `@leafygreen-ui/toggle` → `Toggle` |
| Icon / icon button | `@leafygreen-ui/icon` → `Icon`, `@leafygreen-ui/icon-button` → `IconButton` |
| Heading / body / label | `@leafygreen-ui/typography` → `H1`–`H3`, `Body`, `Label`, `Subtitle` |
| Modal / dialog | `@leafygreen-ui/modal`, `@leafygreen-ui/confirmation-modal` |
| Tabs | `@leafygreen-ui/tabs` → `Tabs`, `Tab` |
| Table | `@leafygreen-ui/table` → `Table`, `Row`, `Cell` |
| Badge / tag | `@leafygreen-ui/badge` → `Badge` |
| Toast | `@leafygreen-ui/toast` → `useToast` |
| Card | `@leafygreen-ui/card` → `Card` |
| Loading | `@leafygreen-ui/skeleton-loader` → `CardSkeleton`, `ParagraphSkeleton` |
| Date | `@leafygreen-ui/date-picker` → `DatePicker` |

If a package isn't installed yet, install it before writing the component:
`npm install @leafygreen-ui/[package-name]`.

## Imports

Use **named imports** for most components; a few are **default exports**:

```tsx
import { H1, Body } from '@leafygreen-ui/typography'   // named
import Button from '@leafygreen-ui/button'             // default
import Icon from '@leafygreen-ui/icon'                 // default
import LeafyGreenProvider, { useDarkMode } from '@leafygreen-ui/leafygreen-provider'
```

## Styling & tokens

Colors are the **single source of truth** in the design system — never hard-code
hex values. Three consumption paths depending on context:

### 1 — LG semantic tokens (JS) for non-component color values

`@leafygreen-ui/tokens` exposes `color.light` / `color.dark` — semantic JS objects
that map to the exact palette LeafyGreen components use internally. Use these
whenever you need a color value **in JS** (Recharts strokes, inline styles, canvas):

```tsx
import { color } from '@leafygreen-ui/tokens'
import { useDarkMode } from '@leafygreen-ui/leafygreen-provider'

const { theme } = useDarkMode()           // 'light' | 'dark'
const c = color[theme]

// background
c.background.primary.default             // #FFFFFF / #001E2B
c.background.secondary.default           // #F9FBFA / #112733
c.background.disabled.default            // #E8EDEB / #1C2D38

// text
c.text.primary.default                   // #001E2B / #E8EDEB
c.text.secondary.default                 // #5C6C75 / #C1C7C6
c.text.disabled.default                  // #889397 / #5C6C75
c.text.error.default                     // #DB3030 / #FF6960
c.text.success.default                   // #00684A / #C0FAE6
c.text.warning.default                   // #944F01 / #FFC010
c.text.link.default                      // #016BF8 / #0498EC

// border
c.border.primary.default                 // #889397 / #889397
c.border.secondary.default               // #E8EDEB / #3D4F58
c.border.error.default                   // #DB3030 / #FF6960
c.border.success.default                 // #00A35C / #00A35C

// icon
c.icon.primary.default                   // #5C6C75 / #C1C7C6
c.icon.secondary.default                 // #889397 / #889397
c.icon.error.default                     // #DB3030 / #FF6960
c.icon.success.default                   // #00A35C / #00ED64
c.icon.disabled.default                  // #C1C7C6 / #5C6C75
```

Each entry has `.default`, `.hover`, `.focus` states.

> **Note:** these are JS values only — LeafyGreen does **not** inject CSS custom
> properties. The `darkMode` prop on `LeafyGreenProvider` is React context, not a
> CSS variable toggle. LG components pick the right token via JS at render time.

### 2 — LG palette for raw brand colors

For fixed brand colors that don't flip (chart lines, brand accents):

```tsx
import { palette } from '@leafygreen-ui/palette'

palette.green.base     // #00ED64  (MongoDB Green)
palette.green.dark2    // #00684A  (Dark Green)
palette.red.base       // #CF4A22
palette.blue.base      // #016BF8
palette.yellow.base    // #FFC010
palette.gray.dark1     // #3D4F58
palette.gray.light2    // #E8EDEB
palette.white          // #FFFFFF
```

### 3 — Tailwind utilities for layout / custom surfaces

For `div`, `section`, and other non-LG elements use the brand + semantic
utilities. Brand colors are in [src/styles/global.css](./src/styles/global.css);
theme-aware tokens are **generated** into
[src/styles/lg-tokens.css](./src/styles/lg-tokens.css) (see below).

- **Brand (fixed, don't flip):** `bg-forest-black`, `text-mongo-green`, `text-dark-green`, `border-teal-gray`, `text-silver-teal` — sourced from `@leafygreen-ui/palette` via the same codegen (also in `lg-tokens.css`). They paint the fixed dark brand surfaces (hero/header/footer) and the green accent. For muted text **on those dark surfaces** use `text-silver-teal` (not `text-content-secondary`, which would turn dark in light mode).
- **Theme-aware (flips light/dark):** named `{prefix}-{variant}` after the LG token:
  - background → `bg-surface-primary`, `bg-surface-secondary`, `bg-surface-error`, …
  - text → `text-content-primary`, `text-content-secondary`, `text-content-error`, …
  - border → `border-edge-primary`, `border-edge-secondary`, …
  - icon → `text-icon-primary`, `text-icon-success`, …

These resolve via the `.theme-dark` class on `<html>` (toggled by
`ThemeProvider`). LeafyGreen exposes **no** CSS vars of its own — `lg-tokens.css`
mirrors `color` from `@leafygreen-ui/tokens` into CSS vars so Tailwind can build
utilities from them.

---

Radius, font-size and shadow use Tailwind's **size scale** (`rounded-sm/lg/xl`,
`text-sm/lg/4xl`, `shadow-sm/md/lg`) — not semantic names. The Tailwind radius
scale already matches `@leafygreen-ui/tokens` `borderRadius` (sm 4 · lg 8 · xl 12
· 2xl 16). See [Project conventions](#project-conventions).

## Shared layout components

Recurring layouts/atoms are extracted into components — reuse them instead of
re-pasting utility strings. There are no `page-container`/`tech-label`/`pulse-dot`
CSS utilities anymore; use the components.

[shared/components/layout/](./src/shared/components/layout/):

| Component | Use for |
|-----------|---------|
| `PageContainer` | Centered max-width (1200px) page wrapper. Optional `className` for extra layout (e.g. a flex header row). |
| `PageHero` | The dark forest-black page banner (`label` eyebrow + `title` + `subtitle`). Top of feature pages. |
| `SectionHeader` | Title + subtitle row with bottom rule; optional `actions` (badges/buttons) on the right. |

[shared/components/ui/](./src/shared/components/ui/):

| Component | Use for |
|-----------|---------|
| `TechLabel` | Monospace uppercase eyebrow. `variant`: `default` (green tint), `accent` (mongo-green, for dark surfaces), `bare` (text only). |
| `PulseDot` | Green "live" realtime indicator dot (glowing pulse). |
| `EmptyState` | Centered empty/zero-state with optional icon + action. |

```tsx
import { PageContainer, PageHero, SectionHeader } from '../../shared/components/layout'
import { TechLabel, PulseDot } from '../../shared/components/ui'
```

When a class-string pattern repeats across pages, add a component rather than
duplicating it.

## TypeScript & structure

- Define prop types explicitly with interfaces; never use `any`.
- One component per file, PascalCase filenames (`ProjectCard.tsx`).
- Keep components focused — split anything doing more than one thing.

## Gotchas still worth knowing

- **`LeafyGreenProvider` is a default export** — `import LeafyGreenProvider from …`,
  not `{ LeafyGreenProvider }`.
- **Polymorphic components + React 19**: `Button`/`IconButton` can throw a
  type-only `TS2786` under React 19's JSX types. This project pins React 18, so
  it doesn't apply — if upgrading, add `{/* @ts-ignore - React 19 polymorphic */}`
  above the offending JSX. Runtime is unaffected.
- **`MongoDBLogoMark` has no `darkMode` prop** — control it with `color`
  (`"white"`, `"black"`, `"green-dark-2"`, `"green-base"`).
- **Icon glyph names** match Figma exactly: `<Icon glyph="Bell" size={16} />`
  (`Lock`, `Person`, `Checkmark`, `ChevronDown`, `Ellipsis`, …).

---

## Project conventions

How LeafyGreen is wired into this Vite + Tailwind v4 app.

### Dark mode — LeafyGreenProvider is the source of truth
`ThemeProvider` ([src/contexts/ThemeContext.tsx](./src/contexts/ThemeContext.tsx))
owns the `darkMode` state (persisted to `localStorage`), feeds it to
`LeafyGreenProvider`, and toggles a `.theme-dark` class on `<html>` so the
Tailwind semantic tokens resolve.

- **Read** the current mode with LeafyGreen's `useDarkMode()`.
- **Toggle** with this project's `useThemeToggle()`.
- Do not add a second/parallel theme context.

### Tokens
All colors (semantic + brand) are generated into `lg-tokens.css`; `global.css`
holds only the **three font families** (`--font-sans` Euclid, `--font-serif`
Value Serif, `--font-mono` Source Code Pro) and a couple of keyframes. Everything
else — radius, spacing, font-size, shadow — uses Tailwind's default size scale,
which aligns with `@leafygreen-ui/tokens`.

> **Codegen gotcha:** the generated `@theme` block holds each token's **light
> value** (not `initial`); `.theme-dark` overrides the same var for dark mode.
> A placeholder value like `initial` makes Tailwind v4 **skip utility generation
> entirely** (no `bg-surface-*`/`text-content-*` classes emitted), so always emit
> a real value in `@theme`.

| Concept | Use | Avoid |
|---------|-----|-------|
| Radius | `rounded-sm` (4) `rounded-lg` (8) `rounded-xl` (12) `rounded-2xl` (16) `rounded-full` | `rounded-card`, `rounded-pill` |
| Font size | `text-sm` `text-base` `text-lg` `text-4xl` | `text-caption`, `text-sub-hero` |
| Shadow | `shadow-sm` `shadow-md` `shadow-lg` | `shadow-subtle`, `shadow-standard` |
| Font | `font-sans` `font-serif` `font-mono` | `font-body`, `font-display`, `font-code` |

### Theme-aware semantic utilities (generated)
[src/styles/lg-tokens.css](./src/styles/lg-tokens.css) is **auto-generated** by
[scripts/generate-lg-tokens.cjs](./scripts/generate-lg-tokens.cjs) — it reads
`color` from `@leafygreen-ui/tokens` and emits one CSS var per token
(`@theme` names + `:root` light values + `.theme-dark` dark values). Use them as
`bg-surface-*`, `text-content-*`, `border-edge-*`, `text-icon-*` (variant name
matches the LG token, e.g. `bg-surface-secondary`, `text-content-error`).

- **Never edit `lg-tokens.css` by hand** — edit the script and re-run.
- `npm run gen:tokens` regenerates it; it also runs automatically on `predev` /
  `prebuild`, so a fresh `npm run dev`/`build` always picks up the installed LG
  version's values. Bumping `@leafygreen-ui/tokens` needs no manual edits.
- Fixed brand surfaces (e.g. the dark hero/footer) still use the literal brand
  tokens (`bg-forest-black`), not these.

### Keep CSS minimal
Prefer Tailwind utilities + LeafyGreen components. The only hand-written CSS is
the small set in `global.css` (`page-container`, `tech-label`, `pulse-dot`).
`lg-tokens.css` is generated, not authored. Don't reintroduce CSS Modules.
