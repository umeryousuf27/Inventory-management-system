---
world: spec-board
mode: operate
seededFrom: seed:3931e4df64864945
---

# DESIGN.md — Spec Board

The visual world for H&D Store. Inventory of physical building materials, shown **as the materials
themselves** — an architect's spec/sample board, not a generic admin grid. Light by use-scene (daytime
site and office), with a dark control rail as a recurring element rather than a full dark theme.

## Palette (HSL tokens → `app/globals.css`, mapped in `tailwind.config.ts`)
- `--background` 40 12% 83% — concrete board ground
- `--foreground` 45 8% 11% — ink
- `--card` 44 24% 95% — lighter board surface
- `--rail` 45 8% 12% / `--rail-foreground` 44 14% 86% — the dark control rail (nav, stat tiles, auth panel)
- `--primary` 30 72% 44% — **signal orange**, the single action colour; appears only where something is
  actionable (buttons, the mic, active nav, links). Never decoration.
- `--destructive` 12 76% 48% — critical / low stock / stock-out
- `--border` 42 10% 72%, `--ring` = primary
- `--radius` 0.3rem — pressed, squared, not pill-soft

Category materials (`CATEGORY_SWATCH` in `lib/constants.ts`): cement hatch, pipe teal, tile stripe,
timber, steel, glazing, etc. — used by the `Swatch` component.

## Type
- **Space Grotesk** (`--font-sans`) — names, headings, UI.
- **IBM Plex Mono** (`--font-mono`) — all figures, labels, measurements, timestamps; tabular numerals on.
- Section labels and stat keys: mono, uppercase, wide tracking, muted.

## Signature move
The **property swatch** (`components/swatch.tsx`): each unit drawn as a pressed material tile coloured by
property type (flat/house/plot/shop/office), with a mono type label; paired with a `StatusBadge`
(Available / Reserved / Sold). This is the dashboard's lead and the unit-detail hero.

## Raises carried from the decision round
- Fixed-scale comparison baseline (botanical folio) → stock-by-project bars share one scale.
- Category colour-coding decoded in a legend (Saville catalogue) → category swatch materials + Settings legend.
- Action-colour-only accent (warm consumer app) → orange reserved strictly for actionable elements.

## Components
Classic Radix-based shadcn/ui primitives under `components/ui/*` (button, card, input, label, textarea,
select, dialog, badge, table, sonner), themed to the tokens above. Shell: dark rail + mobile bottom nav
with a centre mic (`components/app-shell.tsx`).

## Finish note
Verified at build: `npm run build` clean (13 routes), `lib/voice.test.ts` passes, auth surface rendered
and checked at mobile + desktop. The Operate surfaces (dashboard, inventory, movements, team) require a
live Supabase project to populate; a full finish-review capture of those is pending credentials.
