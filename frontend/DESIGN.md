# Design Language — MongoDB / LeafyGreen

Semantic guidance: **when and why** to reach for each color, font and treatment.
Raw token values (palette, radius, spacing, type scale) live in
`@leafygreen-ui/tokens` / `@leafygreen-ui/palette` and the Tailwind theme — see
[UI-SKILL.md](./UI-SKILL.md) for how to consume them. This file is the intent
layer, not a token dump.

## 1. Atmosphere

A deep-forest-meets-terminal look rooted in teal-black (`#001e2b`) — the density
of a database and the depth of a forest canopy. Against it, neon MongoDB Green
(`#00ed64`) reads as something *growing in the dark*: electric but organic, used
sparingly for maximum impact. The system is **dual-mode**: dark hero/feature
sections vs. light content sections, and the contrast between them does the
visual breathing.

## 2. Color roles (the "when")

Use roles, not raw hex — these map to the brand/semantic tokens generated into
`lg-tokens.css` from LeafyGreen.

**Brand** (fixed, don't flip)
- Forest Black (`#001e2b`, `bg-forest-black`): primary dark surface — *never* pure black.
- MongoDB Green (`#00ed64`, `text-mongo-green`): the singular accent — highlights,
  underlines, the "live" dot. An accent for **text/small marks**, not large fills.
- Dark Green (`#00684a`, `text-dark-green`): functional green — code marks, tech labels.

**Interactive** (theme-aware)
- Link: `text-content-link` (`#016bf8` light → `#0498ec` dark) — links, interactive highlights.

**Status** (theme-aware) — `content-error` (red), `content-warning` (yellow),
`content-info` (blue), `icon-success` (green); plus `surface-*` / `edge-*` variants.

**Theme-aware neutrals** (flip light/dark): `surface-primary`, `surface-secondary`,
`content-primary`, `content-secondary`, `edge-secondary`. Use these for any UI that
isn't a fixed brand surface.

## 3. Typography (the "why")

Three families, each with a job:
- **Euclid Circular A** (`font-sans`): the workhorse — body, UI, and section headings.
- **MongoDB Value Serif** (`font-serif`): hero/display headlines **only**. Serif at
  tech scale signals "institution, not startup." Never use it for body.
- **Source Code Pro** (`font-mono`): code and the uppercase, wide-tracked
  technical labels (the `<TechLabel>` component) — a "database field" voice.

Principles: weight 400–600 for hierarchy; tight tracking on big headings; wide
letter-spacing (≈0.1em) on the uppercase mono labels — the tracking *is* the identity.

## 4. Component intent

- **Cards**: light = `surface-primary` + `border-edge-secondary`; dark = brand
  surface + `teal-gray` border. Rounded `rounded-xl`. Prefer `@leafygreen-ui/card`.
- **Buttons**: green primary fill on dark; pill/`rounded-full` for nav chips.
  Use `@leafygreen-ui/button` variants over custom styles.
- **Accent underlines**: a 2px MongoDB-Green bottom border on a feature heading is
  the signature decorative element — use it deliberately, once.
- **Labels**: the `<TechLabel>` component (mono, uppercase, tracked) marks section
  categories above headings.

## 5. Do / Don't

**Do**
- Use `#001e2b` for dark sections; reach for MongoDB Green once per section.
- Keep MongoDB Value Serif to hero/display only.
- Maintain the dark/light section duality — contrast is the spacing.
- Keep the palette cool (teal, green, blue).

**Don't**
- Don't use pure black backgrounds, or MongoDB Green as a large fill.
- Don't put serif on body text, or warm colors anywhere.
- Don't hard-code hex — use tokens (see UI-SKILL.md).
- Don't mix dark and light treatments within one section.

## 6. Quick color reference

| Role | Token |
|------|-------|
| Dark background | `forest-black` `#001e2b` |
| Brand accent | `mongo-green` `#00ed64` |
| Functional green | `dark-green` `#00684a` |
| Link (theme-aware) | `content-link` `#016bf8` → `#0498ec` |
| Border (light / dark) | `edge-secondary` `#e8edeb` → `#3d4f58` / `teal-gray` `#3d4f58` |
| Text on dark brand surface | `silver-teal` `#c1c7c6` |
