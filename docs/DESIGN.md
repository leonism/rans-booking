# Design System — Rans Booking

**Status:** Production reference / single source of truth for TailwindCSS v4 UI implementation.  
**Audience:** Human engineers and AI coding agents building or modifying UI in this repository.  
**Last upgraded:** 2026-04-12

This document defines the visual language, tokens, component contracts, and implementation rules for the Rumah Anak Surga (RAnS) visitor booking product. It is intentionally concrete: values, classes, states, and accessibility requirements are specified so implementations do not drift.

**Source of truth priority:**

1. `src/index.css` — design tokens, base layer, motion, typeset, utilities.
2. `index.html` — font loading, body defaults, metadata.
3. `src/components/ui/*` and `src/components/**` — component implementation.
4. This file — system contract. When code and this file disagree, fix code or update this file in the same change; never leave silent drift.

---

## Table of Contents

- [1. System Philosophy & Anti-Slop Guardrails](#1-system-philosophy--anti-slop-guardrails)
- [2. Token Architecture](#2-token-architecture)
- [3. Typography System](#3-typography-system)
- [4. Layout, Grid, Spacing & Elevation](#4-layout-grid-spacing--elevation)
- [5. Motion & Micro-Interactions](#5-motion--micro-interactions)
- [6. Component Specifications](#6-component-specifications)
- [7. Multi-Component Patterns & Page Templates](#7-multi-component-patterns--page-templates)
- [8. Tailwind Implementation & Governance Rules](#8-tailwind-implementation--governance-rules)
- [9. Product Context, Brand & Content](#9-product-context-brand--content)
- [10. File Map](#10-file-map)
- [11. Audit & Changelog](#11-audit--changelog)

---

## 1. System Philosophy & Anti-Slop Guardrails

### 1.1 Core Visual Personality

| Dimension | Rule | Measurable expression |
| --- | --- | --- |
| Personality | Warm, calm, respectful, competent. Institutional, not promotional. | One rose accent family, white/slate surfaces, no decorative illustration system. |
| Tone | Quiet confidence; emotionally warm through copy, not color volume. | Brand rose used for interaction/identity; neutral slate for most UI. |
| Trust | Operational clarity over visual novelty. | Visible labels, explicit status text, named save destinations, confirmation for irreversible actions. |
| Restraint | Every visual effect must communicate state, hierarchy, or affordance. | No ambient animation, no decorative gradients except approved CTA/success moments. |

### 1.2 Layout Density Philosophy

| Surface | Density | Body text | Card padding | Typical layout |
| --- | --- | --- | --- | --- |
| Public wizard / public info | Airy | `text-sm leading-relaxed` (`--text-sm--line-height: 1.6`) | `p-6 sm:p-8` | Single column, max-w constrained, one primary action. |
| Admin dashboard | Compact but readable | `text-xs`/`text-sm`, `--text-xs--line-height: 1.55` | `p-4`/`p-5`/`p-6` by panel | Dense tables/cards, multiple panels, repeated actions. |
| Mobile admin | Compact with touch-safe targets | `text-xs`/`text-sm` | `p-4` | Cards replace tables below `lg`; touch targets >= 44px. |

### 1.3 Hierarchy Principles

1. **One primary action per view.** A screen/step/modal footer has at most one filled primary action. Secondary actions are outline/ghost/secondary.
2. **Status is semantic, never color-only.** Every status includes text label; badges also include a dot/icon where implemented.
3. **Readability before density.** Metadata must pass WCAG AA contrast. `text-slate-500` is the default readable metadata color; `text-slate-400` is decorative/inactive only.
4. **Numbers align.** Any updating/comparable number uses `tabular-nums` and usually `font-mono` for IDs/times/counts.
5. **Persistence is truthful.** Success feedback appears only after server-confirmed persistence when a backend is expected.

### 1.4 Anti-Patterns ("Never Do")

| Anti-pattern | Why banned | Do instead |
| --- | --- | --- |
| Arbitrary Tailwind values for recurring styling (`w-[347px]`, `text-[15px]`, `rounded-[13px]`, ad-hoc hex) | Creates drift and unreviewable visual debt. | Use tokens/theme utilities or add a named token in `@theme`/`:root`. Existing arbitrary values are migration targets. |
| Multiple accent hues/gradients | Breaks brand restraint and creates template-like UI. | Use rose brand tokens + slate neutrals + semantic status colors. Only primary CTA/success badge may use approved gradient/glow. |
| Heavy drop shadows for ordinary surfaces | Makes UI noisy and inconsistent. | Use `shadow-2xs`/`shadow-sm`/`shadow-card`/`shadow-elevated`; reserve `shadow-xl` for modals. |
| Color-only status | Fails accessibility and operational clarity. | Always pair status color with text label; add icon/dot where space allows. |
| Raw ISO dates/times to end users | Hard to read; locale-inconsistent. | Use `formatDisplayDate`, `formatDisplayTimeRange`, configured timezone label. |
| Removing focus outlines without replacement | Keyboard accessibility regression. | Use `focus-visible:outline-2 focus-visible:outline-offset-2` with semantic/brand outline color. |
| Generic error copy (`Terjadi kesalahan`, `Invalid`) | Not actionable. | State what failed and what to do next in Indonesian, formal/warm. |
| Two filled primary buttons side by side | Breaks action hierarchy. | One primary; others secondary/outline/ghost/destructive as appropriate. |
| Nesting cards deeply | Creates visual noise and spacing confusion. | Max one nested card level; use inner panels (`bg-slate-50/70 ring-1 ring-inset ring-slate-200/60 rounded-panel`). |
| Animating layout properties for decoration | Janky and distracting. | Animate opacity/transform/color/shadow only; exception: stepper progress width. |
| Using `text-slate-400` for readable text | Contrast risk (~2.6:1 on white). | Use `text-slate-500` or darker for readable metadata. |
| Uppercasing sentences or body copy | Reduces readability. | Uppercase only for 11px micro labels with tracking. |

---
## 2. Token Architecture

### 2.1 Tier Model

| Tier | Purpose | Source | Rule |
| --- | --- | --- | --- |
| Tier 1 — Primitive | Raw scales and brand primitives. | `@theme` in `src/index.css` | No component logic. Values are physical (color, px/rem, ms, easing). |
| Tier 2 — Semantic | Intent-based tokens for surfaces/text/borders/status/interaction. | `:root` / `.dark` CSS custom properties (target architecture) + current Tailwind slate/brand usage | Components should consume semantic tokens/utilities; avoid direct primitive hex in component code. |
| Tier 3 — Component | Scoped overrides for specific component families. | Component classes / scoped CSS vars | Only when Tier 2 is insufficient; must reference Tier 1/2 tokens. |

> **Current state:** Tier 1 is implemented in `src/index.css`. Tier 2 semantic aliases are partially implicit through Tailwind utilities (`bg-white`, `text-slate-900`, `bg-brand-primary`) and typeset CSS variables. This section defines the canonical semantic contract; new/refactored components should prefer semantic utilities/tokens. Dark mode mappings are specified as a ready contract because `@custom-variant dark` exists, but dark theme is not currently a shipped product surface.

### 2.2 Tier 1 — Primitive Palette & Scales (`@theme`)

#### Brand & Chart Primitives

```css
@theme {
  /* Brand */
  --color-brand-primary: #BD428D;
  --color-brand-dark:    #AA428D;
  --color-brand-darker:  #A01349;
  --color-brand-light:   #FCE4EC;
  --color-brand-soft:    #FFF0F5;
  --color-brand-accent:  #E91E63;

  /* Chart / status visualization */
  --color-chart-primary:   var(--color-brand-primary);
  --color-chart-approved:  #E0428D;
  --color-chart-completed: #00C100;
  --color-chart-declined:  #FFC100;
  --color-chart-cancelled: #64748b;
  --color-chart-accent:    #E24CF0;
  --color-chart-muted:     #94a3b8;
}
```

#### Neutral Primitive Usage (Tailwind Slate)

| Primitive | Typical use | Contrast note |
| --- | --- | --- |
| `slate-50` | Canvas/subtle fill | Decorative/background. |
| `slate-100` | Subtle fill, dividers, muted badges | Decorative/background. |
| `slate-200` | Default borders, dividers | Border only; not text. |
| `slate-300` | Stronger border/inactive icon | Non-text or inactive. |
| `slate-400` | Decorative icon/inactive | **Do not use for readable text** (~2.6:1 on white). |
| `slate-500` | Readable metadata/placeholder | ~4.8:1 on white; AA for normal text. |
| `slate-600` | Body/supporting text | AA. |
| `slate-700` | Strong body/secondary heading | AA. |
| `slate-800` | Labels/strong text | AA. |
| `slate-900` | Primary headings/text | AA. |
| `white` | Surface | — |

#### Typography Primitives

```css
@theme {
  --font-sans:    "Instrument Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-display: "Instrument Serif", ui-serif, Georgia, "Times New Roman", serif;
  --font-mono:    "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --font-jakarta: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;

  --text-xs--line-height: 1.55;
  --text-sm--line-height: 1.6;
  --text-base--line-height: 1.65;
  --text-2xs: 0.6875rem; /* 11px */
  --text-2xs--line-height: 1.5;
  --text-3xs: 0.625rem;  /* 10px, retired for UI */
  --text-3xs--line-height: 1.5;
}
```

#### Radius, Size, Z, and Layout Primitives

```css
@theme {
  --radius-card: 1.25rem;  /* 20px */
  --radius-panel: 0.875rem; /* 14px */
  --size-icon-whatsapp: 2.45rem;
  --size-stepper-track-offset: 18px;
  --size-stepper-track-span: 36px;
  --size-date-chip-min: 70px;
  --size-col-action: 1%;
  --size-booking-name-max: 190px;
  --size-booking-org-max: 150px;
  --size-pagination-min: 4.5rem;
  --size-modal-max-h: 90vh;
  --size-editor-min-h: 260px;
  --size-editor-h: 340px;
  --size-preview-h: 380px;
  --size-hero-mobile: 1.75rem;
  --space-fab-offset: 1.25rem;
  --z-above: 1;
  --z-above-2: 2;
  --z-menu: 45;
  --z-toast: 60;
  --outline-offset-tight: -2px;
  --scale-press: 0.98;
  --scale-press-sm: 0.97;
  --scale-press-xs: 0.99;
  --scale-lift: 1.01;
  --delay-0: 0ms;
  --delay-1: 50ms;
  --delay-2: 100ms;
  --delay-3: 150ms;
}
```

#### Elevation Primitives

```css
@theme {
  --shadow-surface:      0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-surface-hover:0 8px 24px -16px rgba(15, 23, 42, 0.18);
  --shadow-card:         0 1px 3px rgba(15, 23, 42, 0.05), 0 0 0 0.5px rgba(15, 23, 42, 0.03);
  --shadow-elevated:     0 1px 2px rgba(15, 23, 42, 0.04), 0 16px 40px -24px rgba(15, 23, 42, 0.2);
  --shadow-navbar:       0 1px 6px -2px rgba(15, 23, 42, 0.08);
  --shadow-bottom-nav:   0 8px 24px -8px rgba(15, 23, 42, 0.18);
  --shadow-fab:          0 8px 24px -8px rgba(189, 66, 141, 0.55);
  --shadow-fab-hover:    0 12px 28px -10px rgba(189, 66, 141, 0.6);
  --shadow-fab-dock:     0 6px 18px -6px rgba(189, 66, 141, 0.65);
  --shadow-tab-indicator:inset 0 1px 2px rgba(0, 0, 0, 0.12);
}
```

#### Motion Primitives

```css
@theme {
  --ease-expo: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-ripple: cubic-bezier(0, 0, 0.2, 1);
  --ease-linear-out: ease-out;
  --ease-linear-in: ease-in;

  --duration-120: 120ms;
  --duration-150: 150ms;
  --duration-180: 180ms;
  --duration-200: 200ms;
  --duration-220: 220ms;
  --duration-1800: 1.8s;

  --motion-opacity-0: 0;
  --motion-opacity-1: 1;
  --motion-opacity-ripple-start: 0.55;
  --motion-distance-4: 4px;
  --motion-distance-6: 6px;
  --motion-distance-8: 8px;
  --motion-distance-10: 10px;
  --motion-distance-neg-4: -4px;
  --motion-distance-neg-6: -6px;
  --motion-distance-neg-8: -8px;
  --motion-distance-neg-10: -10px;
  --motion-scale-1: 1;
  --motion-scale-pop-in: 0.96;
  --motion-scale-pop-out: 0.97;
  --motion-scale-ripple-end: 1.9;
}
```

### 2.3 Tier 2 — Semantic Tokens (Theme-Aware Contract)

The semantic layer is the target contract for all new/refactored UI. Values below map to current light-theme implementation.

```css
:root {
  /* Surfaces */
  --color-bg-canvas: var(--color-slate-50);
  --color-bg-surface: #FFFFFF;
  --color-bg-surface-elevated: #FFFFFF;
  --color-bg-surface-sunken: var(--color-slate-50);
  --color-bg-surface-muted: var(--color-slate-100);
  --color-bg-overlay: rgba(15, 23, 42, 0.50);

  /* Text */
  --color-text-primary: var(--color-slate-900);
  --color-text-secondary: var(--color-slate-600);
  --color-text-muted: var(--color-slate-500);
  --color-text-subtle: var(--color-slate-400); /* icons/inactive only */
  --color-text-inverse: #FFFFFF;
  --color-text-link: var(--color-brand-dark);
  --color-text-link-hover: var(--color-brand-primary);

  /* Borders / focus */
  --color-border-subtle: color-mix(in srgb, var(--color-slate-200) 80%, transparent);
  --color-border-default: var(--color-slate-200);
  --color-border-strong: var(--color-slate-300);
  --color-border-focus: var(--color-brand-primary);

  /* Interactive / brand */
  --color-accent-primary: var(--color-brand-primary);
  --color-accent-primary-hover: var(--color-brand-dark);
  --color-accent-primary-active: var(--color-brand-darker);
  --color-accent-subtle: var(--color-brand-light);
  --color-accent-soft: var(--color-brand-soft);
  --color-accent-contrast: #FFFFFF;

  /* Status */
  --color-success-bg: var(--color-emerald-50);
  --color-success-text: var(--color-emerald-800);
  --color-success-border: color-mix(in srgb, var(--color-emerald-200) 80%, transparent);
  --color-warning-bg: var(--color-amber-50);
  --color-warning-text: var(--color-amber-800);
  --color-warning-border: color-mix(in srgb, var(--color-amber-200) 80%, transparent);
  --color-danger-bg: var(--color-red-50);
  --color-danger-text: var(--color-red-700);
  --color-danger-border: color-mix(in srgb, var(--color-red-200) 80%, transparent);
  --color-info-bg: var(--color-blue-50);
  --color-info-text: var(--color-blue-800);
  --color-info-border: color-mix(in srgb, var(--color-blue-200) 80%, transparent);
}
```

#### Semantic Utility Mapping (Current / Target)

| Semantic intent | Current Tailwind utility | Target semantic utility (when tokenized in `@theme`) |
| --- | --- | --- |
| Canvas | `bg-slate-50` | `bg-bg-canvas` |
| Surface | `bg-white` | `bg-bg-surface` |
| Elevated surface | `bg-white shadow-elevated` | `bg-bg-surface-elevated` |
| Sunken/muted | `bg-slate-50`, `bg-slate-100` | `bg-bg-surface-sunken` / `bg-bg-surface-muted` |
| Primary text | `text-slate-900` | `text-text-primary` |
| Secondary text | `text-slate-600`/`text-slate-700` | `text-text-secondary` |
| Muted text | `text-slate-500` | `text-text-muted` |
| Default border | `border-slate-200` | `border-border-default` |
| Focus ring | `ring-brand-primary/20`, `outline-brand-primary` | `ring-border-focus/*`, `outline-border-focus` |
| Primary action | `bg-brand-primary text-white` | `bg-accent-primary text-accent-contrast` |

### 2.4 Tier 3 — Component-Scoped Tokens

| Component scope | Token / class contract | Notes |
| --- | --- | --- |
| Typeset | `--typeset-*` variables in `:root` and `.typeset-*` presets | Already implemented; do not hardcode typeset rhythm in components. |
| Buttons | `buttonClasses()` variant/size maps | Uses Tier 1/2 brand/slate/status primitives. |
| Badges | `TONES` map in `badge.tsx` | Status/background/ring combinations are component-scoped. |
| Tabs | `.tabs*` classes + indicator CSS vars | Indicator motion uses motion tokens. |
| Charts | `--color-chart-*` | Visualization-only; do not reuse as UI status text without contrast check. |
| Overlays | `--overlay-scrim-rgb`, `--overlay-scrim-alpha`, `--color-bg-overlay` | Modal/drawer scrims. |

### 2.5 Theme Switching Matrix (Light / Dark Contract)

Dark mode is **not currently shipped**. The matrix below is the canonical mapping for future implementation. Components must use semantic roles so dark mode does not require per-component rewrites.

| Semantic token | Light | Dark (target) | Usage |
| --- | --- | --- | --- |
| `--color-bg-canvas` | `slate-50` | `slate-950` | App background. |
| `--color-bg-surface` | `white` | `slate-900` | Cards, panels, inputs. |
| `--color-bg-surface-elevated` | `white` | `slate-800` | Modals, popovers. |
| `--color-bg-surface-sunken` | `slate-50` | `slate-950/60` | Inset panels, table headers. |
| `--color-bg-overlay` | `rgba(15,23,42,.50)` | `rgba(2,6,23,.72)` | Modal/drawer scrim. |
| `--color-text-primary` | `slate-900` | `slate-50` | Headings, primary values. |
| `--color-text-secondary` | `slate-600` | `slate-300` | Body copy. |
| `--color-text-muted` | `slate-500` | `slate-400` | Metadata; verify contrast in dark. |
| `--color-text-inverse` | `white` | `slate-950` | Text on solid accent. |
| `--color-border-subtle` | `slate-200/80` | `slate-700/70` | Card/panel border. |
| `--color-border-default` | `slate-200` | `slate-700` | Inputs/dividers. |
| `--color-border-strong` | `slate-300` | `slate-600` | Emphasis/active border. |
| `--color-accent-primary` | `brand-primary` | `#D65BA8` (target, AA-checked) | Primary action/focus. |
| `--color-accent-primary-hover` | `brand-dark` | `#E07AB7` (target) | Hover. |
| `--color-accent-subtle` | `brand-light` | `rgba(189,66,141,.18)` | Selected/tinted surfaces. |
| Status bg/text/border | light tint + dark text | dark tint + light text | Keep same semantic meaning; revalidate contrast. |

**Dark-mode implementation rules (when enabled):**
- Add `.dark { ...semantic overrides... }` or theme-managed CSS variables; do not scatter ad-hoc `dark:` overrides for core surfaces/text.
- Keep brand identity recognizable but adjust accent luminance for contrast.
- Re-run WCAG AA contrast checks for text, focus rings, and status badges.

---
## 3. Typography System

### 3.1 Font Families & Loading

| Token | Family | Weights/styles loaded | Use | Fallback |
| --- | --- | --- | --- | --- |
| `--font-sans` | Instrument Sans | 400, 500, 600, 700 | Default UI/body, labels, buttons, tables, admin. | `ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif` |
| `--font-jakarta` | Plus Jakarta Sans | 400, 500, 600, 700, 800 | Default `h1`–`h6` base style and selected branded headings. | `ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif` |
| `--font-display` | Instrument Serif | 400 only | Display serif token for special editorial moments; **never fake bold**. | `ui-serif, Georgia, "Times New Roman", serif` |
| `--font-mono` | JetBrains Mono | 400, 500, 600, 700 | IDs, confirmation codes, slots, dates/times, counts, tabular data. | `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` |

**Loading/usage rules:**
- Fonts are loaded in `index.html` via Google Fonts. Keep `display=swap`.
- `body { font-family: var(--font-sans); }` is the base.
- `h1`–`h6` default to `var(--font-jakarta)` with `text-wrap: balance`.
- `.font-display` has `font-synthesis-weight: none`; do not apply `font-bold` to Instrument Serif.
- Use `tabular-nums` for all changing/comparable numeric data (KPI, capacity, counters, tables, timestamps).
- Use `font-feature-settings` only when a specific OpenType behavior is required and documented; default is browser/font default.

### 3.2 Type Scale Matrix

| Role | Token / usage | Tailwind recipe | Weight | Tracking | Line-height | Max width / overflow |
| --- | --- | --- | --- | --- | --- | --- |
| Display XL | Hero/editorial, rare | `font-display text-4xl sm:text-5xl leading-[1.1] tracking-[-0.02em]` | 400 | -0.02em | 1.1 | `max-w-[18ch]`; balance |
| Display LG | Hero/editorial, rare | `font-display text-3xl sm:text-4xl leading-[1.15] tracking-[-0.02em]` | 400 | -0.02em | 1.15 | `max-w-[20ch]` |
| H1 | Page title | `font-jakarta text-[1.875rem] leading-[1.2] font-bold tracking-[-0.02em] text-slate-900` | 700 | -0.02em | 1.2 | `max-w-balance`; `text-wrap: balance` |
| H2 | Section/card title | `font-jakarta text-xl leading-[1.25] font-bold tracking-[-0.015em] text-slate-900` | 700 | -0.015em | 1.25 | balance |
| H3 | Subsection | `font-jakarta text-lg leading-[1.3] font-semibold tracking-[-0.01em] text-slate-900` | 600 | -0.01em | 1.3 | balance |
| H4 | Card/block title | `font-jakarta text-base leading-[1.35] font-semibold tracking-[-0.01em] text-slate-900` | 600 | -0.01em | 1.35 | balance |
| Body LG | Lead/public intro | `text-base text-slate-600 leading-[1.65]` | 400/500 | normal | 1.65 | `max-w-prose` or `max-w-2xl` |
| Body MD | Default body | `text-sm text-slate-600 leading-[1.6]` | 400/500 | normal | 1.6 | `max-w-prose` for long copy |
| Body SM | Compact admin/body | `text-xs text-slate-600 leading-[1.55]` | 400/500 | normal | 1.55 | `max-w-prose` for paragraphs; no arbitrary leading tighten |
| Caption | Metadata/help | `text-xs text-slate-500 leading-[1.55]` | 400/500 | normal | 1.55 | `truncate`/`line-clamp-2` as needed |
| Overline | Micro label | `text-2xs font-semibold uppercase tracking-[0.05em] text-slate-500` | 600 | 0.05em+ | 1.5 | single line, no sentence case |
| Code/ID | Booking/code/time | `font-mono text-xs tabular-nums text-brand-dark` or `text-slate-800` | 400–600 | normal | 1.4–1.55 | `truncate`/`break-all` for long IDs only when necessary |
| Metric/KPI | Dashboard number | `font-mono text-2xl font-bold tabular-nums tracking-tight text-slate-900` | 700 | tight | 1.2 | single line; `tabular-nums` mandatory |

### 3.3 Contextual Pairing & Hierarchy Rules

| Rule | Specification |
| --- | --- |
| Heading/body pairing | H1→Body LG/MD; H2→Body MD/SM; H3/H4→Body SM/Caption. Keep one step of contrast minimum in size or weight. |
| Section heading + support | Title: `text-sm font-semibold text-slate-900`; support: `text-[11px] uppercase tracking-[0.05em] text-slate-500` only when truly a micro label. Prefer `text-2xs` token utility. |
| Numeric data | Use `tabular-nums` for counts, percentages, prices-equivalent metrics, dates/times, slot occupancy, pagination. |
| IDs/codes | `font-mono`, brand or slate depending on emphasis; pair with copy button where useful. |
| Long text | Use `text-wrap: pretty` for paragraphs; `text-wrap: balance` for headings. Constrain reading width with `max-w-prose`/`max-w-xl`/`max-w-2xl`. |
| Overflow | Single-line metadata: `truncate`. Secondary multi-line: `line-clamp-2`. User-entered notes/URLs/emails in tight containers: `break-words`; use `break-all` only for opaque IDs/codes. |
| Uppercase threshold | Only for micro labels at 11px (`text-2xs`) or smaller legend text already tokenized; never uppercase sentences, button labels, or body content. |
| Emphasis | Use weight/color contrast, not all-caps or decorative underline. Links may underline on hover/focus as per typeset. |

### 3.4 Typeset (Rendered HTML/Markdown)

Use `Typeset` (`src/components/ui/Typeset.tsx`) or `.typeset` for rendered HTML/markdown content.

| Preset | Class | Leading | Flow | Use |
| --- | --- | --- | --- | --- |
| Default | `typeset` | 1.8 | 1.3em | General documents. |
| Article | `typeset typeset-article` | 1.9 | 1.5em | Long-form public copy. |
| Compact | `typeset typeset-compact` | 1.7 | 1em | Dialogs/admin panels/guidelines modal. |
| Chat | `typeset typeset-chat` | 1.7 | 1.05em | Message/notification bodies. |
| Large | `typeset typeset-large` | 1.95 | 1.75em | Accessibility/large-text opt-in. |

**Typeset rules:**
- Typeset uses `:where()` selectors in `components` layer so utility classes win.
- Keep bespoke UI out of typeset rhythm with `not-typeset` or `data-not-typeset`.
- Wide tables inside typeset use `.typeset-scroll`.
- Typeset tokens are defined in `:root` (`--typeset-*`); adjust tokens, not literals.

---
## 4. Layout, Grid, Spacing & Elevation

### 4.1 Spatial Rhythm

Base spacing unit is 4px (Tailwind default scale). Use the ladder below; avoid one-off spacing unless tokenized.

| Token/scale | px | Primary use |
| --- | --- | --- |
| `1` | 4px | Icon gaps, tight inline spacing. |
| `1.5` | 6px | Compact chip/badge gaps. |
| `2` | 8px | Default inline gap, small padding. |
| `3` | 12px | Input padding, compact stacks. |
| `4` | 16px | Card padding compact/mobile, default gap. |
| `5` | 20px | Admin panel padding. |
| `6` | 24px | Default card padding, section gap. |
| `8` | 32px | Public wizard padding (`sm:p-8`), large section gap. |

| Context | Inner padding | Outer gap/stack | Notes |
| --- | --- | --- | --- |
| Public page | `px-4 sm:px-6` | `py-6 sm:py-8` | Max width constrained. |
| Admin page | `px-4 sm:px-6 lg:px-8` | `py-6` | `max-w-7xl mx-auto`. |
| Public wizard card | `p-6 sm:p-8` | `space-y-5` / `space-y-6` | One task per step. |
| Admin panel/card | `p-4` compact, `p-5` default panel, `p-6` spacious | `space-y-4` / `space-y-5` | Density earned by repeated use. |
| Form field stack | — | `space-y-4` or `gap-4` | Label/help/error belong to field. |
| Inline controls | — | `gap-1.5`/`gap-2`/`gap-3` | Keep related actions grouped. |
| Table cells | `px-3 py-2.5`/`px-4 py-3` by density | — | Preserve row scan rhythm. |

### 4.2 Grid & Container Rules

| Area | Container / grid | Breakpoints | Behavior |
| --- | --- | --- | --- |
| Public wizard | `max-w-3xl mx-auto px-4 sm:px-6` | default/sm+ | Success: `max-w-2xl`. |
| Public info cards | `max-w-4xl mx-auto grid md:grid-cols-3 gap-4` | md | Stack on mobile. |
| Admin shell | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6` | sm/lg | Bottom nav reserve on mobile. |
| Admin KPI | `grid-cols-2 xl:grid-cols-4 gap-4` | xl | 2x2 on mobile/tablet, 4 on desktop. |
| Bookings layout | Mobile/tablet card list; desktop split at `xl` | lg/xl | Table at `lg+`; cards below `lg`; tablet portrait uses deliberate pairings. |
| Calendar | Stack <lg; split at lg | lg/xl | `lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`. |
| Forms | `grid-cols-1 sm:grid-cols-2 gap-4` | sm | Never pair below 640px. |

**Breakpoints (Tailwind defaults):** `sm:640px`, `md:768px`, `lg:1024px`, `xl:1280px`, `2xl:1536px`.  
**Custom variants in repo:** `dark`, `ipad-mini-portrait`, `ipad-air-13-portrait`, `ipad-pro-13-portrait` (use sparingly, only for targeted device fixes).

**Container query convention:** Use `@container` on reusable cards/widgets whose internal layout depends on available width, not viewport. Example: `BookingCard` uses `@container` and `@min-[300px]`-style adjustments for narrow cards.

### 4.3 Elevation & Depth Model

| Layer | Surface treatment | Shadow/token | Use |
| --- | --- | --- | --- |
| Canvas | `bg-slate-50` | none | App background. |
| Default surface | `bg-white border border-slate-200/80` | `shadow-2xs` or `shadow-card` | Cards/panels. |
| Hovered surface | same surface | `shadow-surface-hover` | Interactive cards only. |
| Elevated overlay surface | `bg-white border border-slate-200` | `shadow-xl` / `shadow-elevated` | Modals, drawers, popovers. |
| Sticky chrome | `bg-white/95 backdrop-blur-md border-b` | `shadow-navbar` | Navbar. |
| Floating action | brand solid | `shadow-fab` / `shadow-fab-hover` | FAB/create action. |

**Depth rules:**
- Prefer hairline border + subtle shadow over large blurred shadow.
- Do not stack multiple heavy shadows.
- Colored shadows only for approved brand CTA/FAB/success badge (`shadow-rose-200`/FAB shadow tokens).
- Overlay scrim uses `bg-slate-900/50` or `--color-bg-overlay`.

### 4.4 Z-Index Scale

| Token/value | Layer | Typical use |
| --- | --- | --- |
| `z-0`/base | Base | Default flow. |
| `--z-above` / `z-[1]` | Local raise | Internal element layering. |
| `--z-above-2` / `z-[2]` | Local top | Tab indicator/scroll buttons. |
| `z-30` | Floating shell | Desktop FAB. |
| `z-40` | Sticky/fixed shell | Navbar, mobile bottom nav. |
| `--z-menu` / `z-[45]` | Menus | Dropdowns/popovers/command surfaces. |
| `z-50` | Modal/dialog | Dialogs, drawers, full-screen overlays. |
| `--z-toast` / `z-[60]` | Toast | Non-blocking toasts/urgent overlays. |

Do not invent arbitrary z-index values outside this scale.

---
## 5. Motion & Micro-Interactions

### 5.1 Motion Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--duration-120` | 120ms | Opacity micro feedback. |
| `--duration-150` | 150ms | Standard color/opacity/exit. |
| `--duration-180` | 180ms | Default entrances. |
| `--duration-200` | 200ms | Pop/toast/calendar. |
| `--duration-220` | 220ms | Rise-in / indicator move. |
| `--duration-1800` | 1.8s | WhatsApp ripple (approved looping exception, subtle). |
| `--ease-expo` | `cubic-bezier(0.23,1,0.32,1)` | Entrances, state shifts. |
| `--ease-linear-out` | `ease-out` | Simple fades. |
| `--ease-linear-in` | `ease-in` | Exits. |

### 5.2 Standard Recipes

| Interaction | Tailwind / token recipe | Reduced motion |
| --- | --- | --- |
| Button/link color | `transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out` | `motion-reduce:transition-none` |
| Press feedback | `active:scale-[0.99]` or `active:scale-95` for touch-heavy icon/chip; disable on disabled | `motion-reduce:active:scale-100` |
| Focus ring | `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary` | No motion change. |
| Input focus | `transition-[color,box-shadow,border-color] focus:ring-2 focus:ring-brand-primary/15 focus:border-brand-primary` | `motion-reduce:transition-none` |
| Modal overlay enter/exit | `animate-fade` / `animate-fade-out` | animation removed by media query. |
| Modal panel enter/exit | `animate-pop` / `animate-pop-out` | animation removed. |
| Toast enter/exit | `animate-toast-enter` / `animate-toast-exit` | animation removed. |
| Wizard step | `animate-enter-forward` / `animate-enter-backward` | animation removed; content still swaps. |
| Calendar month | `animate-calendar-next` / `animate-calendar-prev` | animation removed. |
| Success/rise | `animate-rise-in` with delay tokens `--delay-*` | animation removed. |
| Skeleton | `animate-pulse` | Keep unless explicitly replaced by static placeholder; pulse is low-risk, but consider static in strict reduced-motion contexts if needed. |
| Spinner | `animate-spin` | Keep; communicates active process. |

### 5.3 Motion Rules

- Entrances use exponential ease-out or linear-out fade; **never** `ease-in` for entrances.
- Exits are short (120–150ms) and use `ease-in`/fade-out.
- Never animate from `scale(0)`; minimum entrance scale is `0.96`.
- Never animate layout properties (`width`, `height`, `top`, `left`) except the stepper progress width.
- No parallax, scroll-jacking, bouncing loops, or decorative background motion.
- Do not animate data table row reordering.
- All authored motion must have `prefers-reduced-motion: reduce` fallback. `src/index.css` already disables authored animation classes in reduced motion.

---
## 6. Component Specifications

### 6.1 Button

**Intent:** Trigger an action. Use for commands, submits, confirmations, and modal/footer actions.  
**Boundaries:** Use `a`/link for navigation. Use icon button only when action is universally understood and has `aria-label`. Do not use button for status badges or passive chips.

**Anatomy:** Leading icon/spinner (optional) + label (required except icon-only) + trailing icon (optional).  
**Touch target:** Minimum `min-h-11` (44px) for mobile/touch; `sm` size `min-h-9` only for dense desktop contexts with adequate spacing. Icon-only touch controls should be >= 44px on touch surfaces.

**Variants & sizes (source: `src/components/ui/button.tsx`):**

```ts
const VARIANTS = {
  primary: 'bg-brand-primary text-white shadow-sm hover:bg-brand-dark focus-visible:outline-brand-primary',
  secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200 focus-visible:outline-slate-500',
  outline: 'bg-white text-slate-700 ring-1 ring-inset ring-slate-200 hover:bg-slate-50 focus-visible:outline-slate-400',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 focus-visible:outline-slate-400',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:outline-red-600',
  'danger-soft': 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200/70 hover:bg-red-100 focus-visible:outline-red-600',
  success: 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 focus-visible:outline-emerald-700',
};

const SIZES = {
  sm: 'min-h-9 rounded-lg px-2.5 text-xs',
  md: 'min-h-11 rounded-xl px-3.5 text-sm',
  lg: 'min-h-12 rounded-xl px-5 text-sm',
};
```

**Base recipe:** `inline-flex items-center justify-center gap-2 font-semibold transition-[color,background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100`.

**State matrix:**

| State | Classes / behavior | Notes |
| --- | --- | --- |
| Default | Variant + size classes | Label describes action. |
| Hover | Variant hover classes | Color/background only; no layout shift. |
| Active/pressed | `active:scale-[0.99]` (base) or `active:scale-95` for specific mobile CTA | Disabled removes press scale. |
| Focus-visible | `focus-visible:outline-2 focus-visible:outline-offset-2` + variant outline color | Never remove. |
| Disabled | `disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100` | Use `disabled` for native button; `aria-disabled` only when element must remain focusable and click is prevented in JS. |
| Loading | `loading` prop sets `disabled` and `aria-busy`; renders `Loader2 animate-spin` | Keep label text; do not swap to ambiguous spinner-only unless icon-only with accessible name. |
| Error/destructive confirm | `danger` or `danger-soft` | Destructive never adjacent to primary without gap and visual separation. |

**Accessibility contract:** Native `<button type="button">` by default; `type="submit"` only in forms. Icon-only requires `aria-label`. Loading uses `aria-busy`. Toggle buttons use `aria-pressed` or appropriate ARIA pattern.

### 6.2 Input / Select / Textarea

**Intent:** Collect user input.  
**Boundaries:** Use native `input type="date|time|number"` where appropriate. Use `NativeSelect` for simple selects; custom select/combobox only when native cannot meet requirement and full ARIA is implemented.

**Anatomy:** Label (required, visible) + field + helper/error text + optional leading/trailing icon.  
**Dimensions:** Default height `h-11` (44px touch target), compact `h-9`; radius `rounded-xl` (default) or `rounded-lg` (compact). Padding `px-3 py-2`.

**Base field recipe:**

```text
w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900
placeholder:text-slate-500 shadow-2xs
transition-[color,box-shadow,border-color] outline-none
focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15
disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60
aria-invalid:border-red-500 aria-invalid:ring-red-500/20
```

**State matrix:**

| State | Classes / behavior |
| --- | --- |
| Default | White bg, slate border, slate-900 text, slate-500 placeholder. |
| Hover | May use `hover:border-slate-300` for non-filled controls; optional. |
| Focus-visible/focus | `focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15`. |
| Disabled | `disabled:opacity-60 disabled:cursor-not-allowed`; keep label readable. |
| Read-only | `read-only:bg-slate-50 read-only:text-slate-600` if used. |
| Error/invalid | `aria-invalid="true"`, red border/ring, error text `text-2xs text-red-500 mt-1` with `id` referenced by `aria-describedby`. |
| Loading | Avoid blocking entire field; if value loading, use skeleton or disabled with explanation. |
| Empty | Placeholder is example, not label. |

**Select (`src/components/ui/native-select.tsx`):** Wrap select in relative container, `appearance-none`, `pr-9`, ChevronDown icon `pointer-events-none`. Sizes `sm`/`default`.  
**Textarea:** Same border/focus/invalid rules; min height by use case (`min-h-24` default), `resize-y` unless layout requires fixed.  
**Label:** `block text-xs font-semibold text-slate-800 mb-1`. Required marker `<span className="text-brand-primary">*</span>`.

**Accessibility contract:** Every input has visible label and `id`/`htmlFor`. Helper/error connected via `aria-describedby`. Invalid state sets `aria-invalid`. Group related controls with `fieldset`/`legend` where appropriate.

### 6.3 Card

**Intent:** Group related content into a scannable surface.  
**Boundaries:** Do not nest cards more than one level deep. Use inner panel for subdivisions.

**Anatomy:** Optional header (title/support/action), body, optional footer/actions.  
**Recipe (`src/components/ui/card.tsx`):** `relative rounded-card border border-slate-200/70 bg-white shadow-card`.

**Variants:**

| Variant | Classes | Use |
| --- | --- | --- |
| Default | `rounded-card border border-slate-200/70 bg-white shadow-card` | Standard card. |
| Panel | `rounded-panel bg-slate-50/70 ring-1 ring-inset ring-slate-200/60 p-4` | Inner panel inside card. |
| Interactive | Add `transition-[box-shadow,border-color] duration-150 hover:shadow-surface-hover hover:border-slate-300/80` | Clickable/selectable cards only. |
| Muted | `bg-slate-50 border-slate-200 shadow-none` | Secondary info. |

**State matrix:** Default, hover (interactive only), focus-visible (if clickable, `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary`), disabled (reduced opacity, no pointer), loading (skeleton interior), empty (empty-state block inside card).

**Accessibility:** Clickable card should be a button/link or contain a clear primary interactive element; avoid entire-card click with nested interactive controls unless carefully managed.

### 6.4 Badge / Tag / Status Badge

**Intent:** Compact status/metadata label.  
**Boundaries:** Use badge for status/category/count; use button/chip for interactive filters.

**Badge base (`src/components/ui/badge.tsx`):** `inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-tight ring-1 ring-inset`.

**Tone map:**

| Tone | Classes |
| --- | --- |
| neutral | `bg-white text-slate-600 ring-slate-200/80` |
| brand | `bg-brand-soft text-brand-dark ring-brand-primary/15` |
| success | `bg-emerald-50 text-emerald-700 ring-emerald-200/80` |
| warning | `bg-amber-50 text-amber-800 ring-amber-200/80` |
| danger | `bg-red-50 text-red-700 ring-red-200/80` |
| info | `bg-blue-50 text-blue-700 ring-blue-200/80` |

**Booking status badge (`BookingStatusBadge.tsx`) is canonical for booking statuses:**

| Status | Label | Classes |
| --- | --- | --- |
| pending | Menunggu | `bg-amber-50 text-amber-800 ring-amber-200/80` |
| approved | Disetujui | `bg-emerald-50 text-emerald-800 ring-emerald-200/80` |
| completed | Selesai | `bg-blue-50 text-blue-800 ring-blue-200/80` |
| declined | Ditolak | `bg-slate-100 text-slate-600 ring-slate-200` |
| cancelled | Dibatalkan | `bg-red-50 text-red-700 ring-red-200/80` |

**State matrix:** Default only for static badges. Interactive filter chips have hover/focus/selected states and `aria-pressed` or tab semantics as appropriate.

**Accessibility:** Status never by color alone; label required. Dot/icon is decorative (`aria-hidden`) unless it carries unique meaning.

### 6.5 Table

**Intent:** Compare structured records in dense admin views.  
**Boundaries:** Use cards below `lg` for booking lists; keep table at `lg+`. Do not hide decision-critical fields on mobile.

**Anatomy:** Container (`overflow-x-auto`), table, thead, tbody, optional footer/pagination.  
**Base recipe:** `w-full text-left text-xs`; head `bg-slate-50 border-b border-slate-200`; rows `divide-y divide-slate-200`; hover `hover:bg-slate-50/80`.

**State matrix:**

| State | Treatment |
| --- | --- |
| Default | Clear row separation, readable header. |
| Hover row | Subtle bg change only. |
| Selected row | `bg-brand-soft/40` or equivalent subtle tint; maintain contrast. |
| Loading | Skeleton rows/cells preserving column widths. |
| Empty | Empty-state row/cell spanning all columns. |
| Error | Inline error banner above table; preserve last good data where possible. |
| Sortable header | Button inside th, `aria-sort`, visible sort icon. |

**Rules:** Numeric columns right-aligned with `tabular-nums`. Sticky header only when table scrolls and header remains clear. Long content truncates with tooltip/detail path. Minimum table width may be set for readability (`min-w-[640px]` pattern).

**Accessibility:** Use semantic `<table><thead><th scope="col">`. Action buttons have `aria-label`. Do not use table for layout.

### 6.6 Modal / Dialog / Drawer

**Intent:** Focused task or confirmation requiring user attention.  
**Boundaries:** Use modal for blocking decisions; drawer for contextual side panels; toast for non-blocking feedback.

**Anatomy:** Scrim + panel + header/title + body + footer actions + close button.  
**Modal recipe:** Scrim `fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4`; panel `bg-white rounded-2xl max-w-md|lg|2xl w-full p-6 shadow-xl border border-slate-200 relative outline-none`.

**State matrix:**

| State | Treatment |
| --- | --- |
| Open | `animate-fade` scrim, `animate-pop` panel; body scroll locked. |
| Closing | `animate-fade-out` / `animate-pop-out`, then unmount. |
| Loading submit | Primary action loading/disabled; cancel behavior explicit. |
| Error | Inline error in modal body; keep entered values. |
| Empty | Rare; show clear empty state. |

**Accessibility contract:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby`/`aria-describedby`. Initial focus on first meaningful control or `[data-autofocus]`. `Escape` closes unless destructive confirmation requires explicit choice. Tab trap active. Focus restored to trigger on close. Use `useDialogA11y`/`useAnimatedDialog`.

### 6.7 Toast / Alert / Inline Feedback

**Intent:** Communicate success, warning, error, or info.  
**Boundaries:** Toast for transient non-blocking feedback; inline alert/banner for contextual persistent feedback; dialog for blocking decisions.

**Inline alert recipe:** `rounded-xl border px-3 py-2 text-sm` with semantic tone.

| Tone | Classes | Use |
| --- | --- | --- |
| Success | `bg-emerald-50 text-emerald-800 border-emerald-200` | Confirmed save/action. |
| Warning | `bg-amber-50 text-amber-800 border-amber-200` | Caution/sync issue. |
| Danger | `bg-red-50 text-red-800 border-red-200` | Error/failure. |
| Info | `bg-blue-50 text-blue-800 border-blue-200` | Neutral information. |

**Toast pattern:** Inline pill or floating toast with `role="status"` or `role="alert"` as appropriate. Floating toast uses `z-[60]`, `animate-toast-enter/exit`. Success toasts auto-dismiss only when non-critical; errors persist until dismissed.

**Accessibility:** Success/info: `role="status"`/`aria-live="polite"`. Errors/warnings needing attention: `role="alert"` or `aria-live="assertive"` (use sparingly).

### 6.8 Tabs

**Intent:** Switch between peer views/panels.  
**Boundaries:** Use tabs for same-level content; use navigation for route changes; use accordion for progressive disclosure.

**Anatomy:** Tablist container + tabs + active indicator/pill + tabpanels.  
**Implementation:** `src/components/ui/Tabs.tsx` with `Tabs.ListContainer`, `Tabs.List`, `Tabs.Tab`, `Tabs.Panel`.

**State matrix:**

| State | Treatment |
| --- | --- |
| Default | Inactive tab text `text-slate-600`, hover `hover:bg-slate-100 hover:text-slate-900`. |
| Selected | `text-brand-dark bg-brand-light` or selected indicator style. |
| Hover | Subtle background/text change. |
| Focus-visible | `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary`. |
| Disabled | `disabled:opacity-50 disabled:cursor-not-allowed`; no selection change. |
| Loading panel | Skeleton inside panel. |
| Empty panel | Empty state inside panel. |

**Accessibility:** `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`, `aria-labelledby`, `aria-orientation`. Arrow-key navigation is recommended for tablists; if not implemented, ensure Tab key reaches tabs logically and document gap. Roving tabindex is preferred.

### 6.9 Empty State

**Intent:** Explain absence of data and next action.  
**Boundaries:** Not for errors; not for loading.

**Anatomy:** Icon/illustration placeholder (simple icon) + title/one-sentence explanation + optional action.  
**Recipe:** Centered container, icon `w-8 h-8 text-slate-300 mb-2`, text `text-xs text-slate-500`, optional secondary/primary action below.

**State matrix:** Default only. Action button follows button rules. Loading should use skeleton, not empty state.

**Accessibility:** Text must explain what will appear. Icon decorative `aria-hidden`. Action button clear.

### 6.10 Additional Primitives (In Codebase)

| Component | Intent | Key rules |
| --- | --- | --- |
| `Switch` | Binary on/off setting. | `role="switch"`, `aria-checked`, keyboard Space/Enter, focus-visible outline, disabled opacity. Track `bg-brand-primary` on, `bg-slate-200` off. |
| `Skeleton` | Loading placeholder. | `animate-pulse rounded-md bg-slate-200/80`; match target shape/size; no layout shift. |
| `Tooltip` | Short contextual hint. | Not for critical info; keyboard/focus accessible; dismiss on Esc; avoid on touch-only critical actions. |
| `Pagination` | Navigate paged data. | Current page indicated with `aria-current="page"`; prev/next disabled at bounds; use `tabular-nums`. |
| `ScrollArea` | Managed scrolling container. | Visible/usable scroll behavior; preserve keyboard scroll; avoid hiding scrollbars where discoverability matters. |
| `Drawer` | Side panel overlay. | Same dialog a11y contract as modal; focus trap, Esc close, restore focus. |
| `Typeset` | Rendered markdown/HTML. | Use presets; do not style arbitrary rich text ad hoc. |

---
## 7. Multi-Component Patterns & Page Templates

### 7.1 Forms & Validation

| Pattern | Rule |
| --- | --- |
| Label placement | Always visible above field. `text-xs font-semibold text-slate-800 mb-1`. Never placeholder-only. |
| Required indicator | `<span className="text-brand-primary">*</span>` next to label; explain requiredness in form where needed. |
| Helper text | `text-2xs text-slate-500 mt-1`; connected via `aria-describedby`. |
| Inline error | `text-2xs text-red-500 mt-1`; field gets `aria-invalid="true"` and `aria-describedby` includes error id. |
| Summary error | For multi-field/submit failures, show banner above submit button; keep focus management sensible. |
| Validation timing | Per-step/field before advance; server validates again. Do not clear form on failure. |
| Submit button | One primary submit; loading state keeps label and shows spinner; disabled while submitting. |
| Read-only fields | Use disabled/read-only styling with explanation; maintain label visibility. |
| Destructive form actions | Separate from primary submit, use danger/danger-soft, confirm if irreversible. |

**Error message style:** Specific, actionable, Indonesian, formal/warm. Example: "Mohon masukkan nomor WhatsApp yang valid (contoh: 081234567890)."

### 7.2 Data Display & Tables

| Pattern | Rule |
| --- | --- |
| Header | `bg-slate-50`, sticky only when needed; clear column labels. |
| Row density | Admin table default compact (`text-xs`, py 2.5–3). Do not over-compress below readability. |
| Numeric alignment | Right-align numeric columns; `tabular-nums` for all numbers/dates/times/counts. |
| Sorting | Sort control in header button with `aria-sort`, visible icon, and deterministic order. |
| Pagination | Bottom of table/list; show range/count when available; prev/next disabled at bounds. |
| Responsive overflow | Table in `overflow-x-auto`; below `lg` use card list for booking data. |
| Empty/loading/error | Skeleton rows for loading; empty state for no data; inline banner for fetch error. |

### 7.3 Feedback & Empty States

| Pattern | Anatomy | Rules |
| --- | --- | --- |
| Zero-data empty state | Icon + short explanation + optional action | Explain what will appear; no blame/error tone. |
| Error boundary/fetch error | Alert banner with reason and next action | Red/amber depending severity; keep retry path. |
| Confirmation dialog | Title + consequence + cancel + confirm | Destructive confirm uses `danger`; default focus on safe action for destructive flows. |
| Non-blocking toast | Brief message, optional undo, auto-dismiss if safe | `role="status"` polite; errors may persist. |
| Success confirmation | Inline/banner/toast with truthful persistence message | Name destination; only after server-confirmed save. |

### 7.4 Page Templates

| Template | Structure | Notes |
| --- | --- | --- |
| Public wizard | Navbar + max-w-3xl stepper/content + footer | One primary CTA per step; airy spacing. |
| Public success | Max-w-2xl centered card + next actions | Celebration restrained; copy/ICS/WhatsApp actions clear. |
| Admin dashboard | Navbar + admin header + tab nav + content panels + FAB/bottom nav | Dense but readable; permission-aware actions. |
| Admin modal workflow | Dialog with header/body/footer | Focus trap, escape, restore focus, no nested modal unless unavoidable. |
| Settings/config | Sectioned panels, sticky/save feedback, read-back confirmation | Unsaved state visible; success/failure truthful. |

---
## 8. Tailwind Implementation & Governance Rules

### 8.1 Utility Ordering & Composition

| Rule | Specification |
| --- | --- |
| Class ordering | Use consistent grouping: layout → box model → typography → visual → interaction → state → responsive. If Prettier/Tailwind sorting plugin is added, follow it; until then, keep readable grouped order. |
| Inline utilities vs extraction | Keep inline utilities for one-off/local composition. Extract when pattern repeats >=3 times, has variants/states, or needs accessibility behavior. |
| `cn()` / `tailwind-merge` | Use `cn()`/`tailwind-merge` for component class composition where variant overrides are expected. Do not concatenate conflicting classes blindly. |
| Arbitrary values | Avoid in components. Allowed only for truly one-off layout constraints not yet tokenized; add TODO/migrate to token if repeated. |
| Token usage | Prefer theme tokens (`brand-*`, `radius-card`, `shadow-card`, `text-2xs`, motion tokens). For colors, prefer semantic role/Tailwind token over raw hex. |
| CSS files | Keep global tokens in `src/index.css`. Component-specific complex patterns may use `@layer components` with tokenized values. |

### 8.2 Accessibility Implementation Rules

- **Keyboard:** All interactive controls reachable by Tab; visible focus; Escape closes overlays; dialogs trap focus and restore on close.
- **ARIA:** Use semantic HTML first. Add ARIA only when needed. Icon-only controls need `aria-label`.
- **Contrast:** WCAG AA minimum for normal text; verify brand text on white and status text/background pairs.
- **Motion:** Respect `prefers-reduced-motion: reduce`; keep state changes understandable without motion.
- **Status:** Never color-only. Include text labels and/or icons.
- **Forms:** Visible labels, `aria-describedby`, `aria-invalid`, actionable errors.

### 8.3 Keyboard Shortcuts (Admin)

| Shortcut | Action | Notes |
| --- | --- | --- |
| `Ctrl/⌘+K` | Open global search/command palette | Toggle; `aria-keyshortcuts` where exposed. |
| `/` or `F` | Open global search | Ignored while typing/modifier active. |
| `N` | Create new booking | Permission-aware. |
| `R` | Refresh admin data | Re-sync. |
| `1`–`7` | Switch admin tabs | Reservasi, Kalender, Email, Log, Akses, Config, Sheets. |
| `?` | Toggle shortcut help | `Esc` closes. |
| `Esc` | Close dialog/palette | Restore focus to trigger. |

### 8.4 Governance & Change Protocol

| Change type | Process | Required checks |
| --- | --- | --- |
| New token | Add to `@theme`/`:root` with name, value, intent; update this doc table. | Contrast/usage review; no duplicate token. |
| New component variant | Add variant recipe, states, accessibility contract in this doc and component code. | Visual QA at 375px/1280px; keyboard/focus; reduced motion. |
| New component | Document intent, boundaries, anatomy, variants, states, a11y before/with implementation. | Reuse primitives first. |
| Deprecation | Mark as deprecated in doc with replacement and migration note; remove after migration. | Search usages; update tests/docs. |
| Breaking visual change | Update doc and affected screenshots/references in same PR. | Verify no drift in public wizard/admin dashboard. |

**Versioning:** Design doc changes follow repo history. For major token/contract changes, add entry in Audit & Changelog.

---
### 6.11 Product-Specific Components

#### Booking Status & Card System

- **BookingStatusBadge** is the single source for booking status visuals. Do not inline status colors.
- **BookingCard** composition: header (ID pill + copy + status + overflow) → customer → schedule → notes → actions. Supports compact/read-only/hidden-accent variants.
- **Schedule panel** is a tinted "boarding pass" panel with date/time and purpose/count; use status-tinted background, hairline divider, `tabular-nums`.
- **Overflow menu**: portalled, fixed-position, flips near viewport bottom, closes on outside click/scroll/resize/Escape/selection. Always includes "Lihat detail".

#### Calendar

- Views: Bulan/Minggu/Agenda. Month grid uses status-tinted cells; selected has brand border/ring; today marked.
- Past open days show recorded historical occupancy `x/y` muted; closed/blocked show "Tutup".
- Day detail shows capacity, stats, slot breakdown, and block/unblock admin action where permitted.
- Legend is mandatory below month grid.

#### Stepper (Public Wizard)

- 36px circles on 2px track. Completed: `bg-brand-dark text-white`; current: `bg-brand-primary text-white ring-4 ring-rose-200 scale-105`; upcoming: white/slate border.
- Progress line `h-0.5 bg-brand-primary transition-all duration-300`. Labels hidden below `sm`.

#### Admin Shell

- Desktop tabs: Reservasi, Kalender, Email, Log Aktivitas, Akses & Peran, Config, Sheets.
- Mobile bottom nav: primary destinations + create action + More. Active state: rose label + top indicator + icon pill.
- FAB/create action: 56px rose circle, `z-30` desktop, nav-docked mobile. Hidden for read-only/viewer. One action only.

---
## 9. Product Context, Brand & Content

### 9.1 Product Context

| | |
| --- | --- |
| Organisation | Yayasan Rumah Anak Surga Semarang — home for abandoned infants and toddlers. |
| Public users | Families, communities, donors booking a visit. |
| Admin users | Pengurus/Buna — caregivers and administrators. |
| Public core job | Book a visit in under two minutes without disturbing the children's routine. |
| Admin core job | Decide on requests, see capacity, and adjust rules without a developer. |
| Tone | Warm, calm, respectful, competent. Never childish, never salesy. |

### 9.2 Brand Rules

- **Name forms:** "Rumah Anak Surga" in nav/headings; "Rumah Anak Surga Semarang" on first mention/emails; "RAnS" only in compact/internal contexts.
- **Logo:** `public/assets/img/rumahanaksurga_09862866.png`. Render inside white or `bg-brand-light` tile with `rounded-xl` and `object-contain`; never recolor/crop/stretch.
- **External identity:** display `0812-2605-7151`, link `https://wa.me/6281226057151`, email `rans@rumahanaksurga.com`.
- **Do not** invent alternate logos, taglines, or English brand names.

### 9.3 Content & Voice

| Rule | Specification |
| --- | --- |
| Language | Indonesian, formal but warm. Use "Anda", never "kamu/kalian". |
| Verbs | Concrete actions: "Simpan Perubahan", "Uji Koneksi (Test Ping)", "Tandai Selesai Hadir". |
| Avoid | "user", "submit", "error", "invalid", generic "Terjadi kesalahan" without next step. |
| Status vocabulary | `pending`=Menunggu, `approved`=Disetujui, `completed`=Selesai, `declined`=Ditolak, `cancelled`=Dibatalkan, `no_show`=Tidak Hadir. |
| Dates/times | Display via configured format helpers; never raw ISO to visitors. Include timezone label (e.g. WIB) in public copy. |
| Phone | Display `0812-2605-7151`; link `wa.me/6281226057151`. |
| Emojis | Only static decoration in approved success celebration; never animated, never elsewhere. |

### 9.4 Public vs Admin

| | Public | Admin |
| --- | --- | --- |
| Goal | Confidence and completion | Speed and control |
| Density | Airy | Compact, repeat-use |
| Type | `text-sm` body | `text-xs`/`text-sm` body |
| Color | Rose as invitation | Rose as active/identity signal |
| Feedback | Encouraging, explanatory | Terse, operational |
| Errors | Explain rule and alternative | State failure and next action |

### 9.5 Do / Don't

| Do | Don't |
| --- | --- |
| Use tokenized surfaces/borders/shadows | Add glassmorphism/heavy blur/random colored panels. |
| Keep one primary button per view | Put two filled rose buttons side by side. |
| Reuse `BookingStatusBadge` | Inline new status colors. |
| Show specific validation messages | Use `alert()` or generic errors. |
| Use `font-mono` + `tabular-nums` for IDs/dates/counts | Use mono for body copy. |
| Test at 375px and 1280px | Assume desktop-only admin usage. |
| Use `aria-label` on icon-only controls | Ship icon-only button without accessible name. |
| Confirm declines/destructive actions | Decline or delete silently. |

---
## 10. File Map

| Concern | File(s) |
| --- | --- |
| Design tokens, base, typeset, motion, utilities | `src/index.css` |
| Font loading/body defaults | `index.html` |
| UI primitives | `src/components/ui/button.tsx`, `badge.tsx`, `card.tsx`, `Tabs.tsx`, `native-select.tsx`, `switch.tsx`, `skeleton.tsx`, `tooltip.tsx`, `drawer.tsx`, `scroll-area.tsx`, `Pagination.tsx`, `Typeset.tsx` |
| Dialog a11y/presence | `src/hooks/useDialogA11y.ts`, `src/hooks/useAnimatedDialog.ts` |
| Admin shell | `src/components/admin/AdminDashboard.tsx`, `layout/*`, `AdminHeader.tsx`, `AdminTabs.tsx` |
| Admin bookings | `src/components/admin/bookings/*` |
| Admin calendar | `src/components/admin/calendar/*` |
| Admin config/emails/logs/access/sheets | `src/components/admin/config/*`, `emails/*`, `logs/*`, `access/*`, `sheets/*` |
| Public wizard | `src/components/wizard/*` |
| Shared status | `src/components/admin/shared/BookingStatusBadge.tsx` |
| Utilities | `src/utils/date.ts`, `src/utils/bookingTransforms.ts`, `src/utils/apiClient.ts` |
| Canonical GAS source | `src/utils/gas/*.gs` (separate styling surface; may contain explicit HTML color values for email/client compatibility) |

---

## 11. Audit & Changelog

### 11.1 Gaps Identified in Original `docs/DESIGN.md`

| Gap | Impact | Resolution in this upgrade |
| --- | --- | --- |
| No explicit token tier architecture | Hard for humans/agents to know where to add tokens or how semantic theming works. | Added Tier 1/2/3 model with current primitives, semantic contract, component-scoped tokens, and theme matrix. |
| No theme switching matrix | Dark mode readiness unclear; risk of scattered `dark:` overrides later. | Added Light/Dark semantic mapping table and implementation rules; marked dark as target/not shipped. |
| Typography documented informally | Missing strict role matrix, max widths, overflow rules, pairing rules. | Added font loading/feature rules, full type scale matrix, pairing/overflow/tabular-nums rules. |
| Component specs incomplete | Missing exhaustive state matrices, cva recipes, accessibility contracts for all primitives. | Added full specs for Button, Input/Select/Textarea, Card, Badge, Table, Modal/Drawer, Toast/Alert, Tabs, Empty State, plus additional primitives. |
| Motion rules present but not fully systematized | Durations/easing recipes and reduced-motion mapping spread out. | Added motion token table, standard recipes, and reduced-motion rules. |
| Layout/elevation/z-index not fully formalized | Risk of arbitrary spacing/shadows/z-index. | Added spatial rhythm, grid/container rules, elevation model, z-index scale. |
| Governance/change protocol missing | New tokens/components could drift without review process. | Added utility composition, a11y implementation, shortcut map, and governance/change protocol. |
| Some existing doc references arbitrary values as patterns | Encourages magic-number propagation. | Reframed as current implementation/migration targets; prescribed tokenized alternatives. |
| Accessibility gaps listed but not tied to component contracts | Easy to miss during implementation. | Added per-component accessibility contracts and global a11y implementation rules. |

### 11.2 Key Structural Improvements

- Reorganized document into required system architecture: philosophy/guardrails, token architecture, typography, layout/elevation, motion, component specs, patterns, governance.
- Preserved existing RAnS brand decisions: rose brand palette, Instrument Sans/Jakarta/Serif/JetBrains Mono, slate neutrals, warm/formal Indonesian voice, public-vs-admin density split.
- Made component contracts explicit with intent, boundaries, anatomy, variants/sizes, state matrices, and accessibility requirements.
- Added semantic token contract and dark-mode matrix to prevent future ad-hoc theme styling.
- Added concrete anti-slop guardrails to reduce generic AI/template UI drift.
- Added governance protocol for token/component changes, deprecation, and QA checks.

### 11.3 Remaining Migration Gaps (Codebase)

- **Semantic token adoption:** Many components still use direct Tailwind slate/brand classes; migrate to semantic tokens incrementally during touched-file refactors.
- **Arbitrary value cleanup:** Some legacy arbitrary values remain in components; replace with tokens/utilities when touched.
- **Dark mode:** Contract defined here but not shipped; requires token wiring, component audit, and contrast validation.
- **A11y audit coverage:** `aria-live` coverage, icon-only label consistency, disabled-date/slot reason announcements, and tab roving tabindex should be audited.
- **Email template styling:** GAS/email HTML templates are a separate rendering surface with explicit color values for client compatibility; keep aligned with brand tokens where practical.

---
