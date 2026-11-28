# Design System — Rans Booking

A practical reference for the Rumah Anak Surga (RAnS) visitor booking interface. It documents
what the product looks like today, so new screens stay consistent with the public wizard and
the admin dashboard without re-deriving decisions from source files.

**Source of truth:** `src/index.css` (design tokens, base layer, typeset), `index.html` (font and
body defaults), and the components under `src/components/`. When this document and the code
disagree, the code wins — then update this file.

---

## Table of Contents

- [1. Product context](#1-product-context)
- [2. Design principles](#2-design-principles)
- [3. Brand](#3-brand)
- [4. Color](#4-color)
  - [4.1 Brand tokens](#41-brand-tokens)
  - [4.2 Neutrals](#42-neutrals)
  - [4.3 Semantic status colors](#43-semantic-status-colors)
  - [4.4 Rules](#44-rules)
- [5. Typography](#5-typography)
- [6. Space, radius, elevation](#6-space-radius-elevation)
- [7. Layout & responsive](#7-layout-responsive)
- [8. Components](#8-components)
  - [8.1 Buttons](#81-buttons)
  - [8.2 Inputs, selects, textareas](#82-inputs-selects-textareas)
  - [8.3 Cards](#83-cards)
  - [8.4 Status badges](#84-status-badges)
  - [8.5 Tabs and stepper](#85-tabs-and-stepper)
  - [8.6 Calendar](#86-calendar)
  - [8.7 Modals](#87-modals)
  - [8.8 Feedback](#88-feedback)
  - [8.9 Tables and mobile cards](#89-tables-and-mobile-cards)
  - [8.10 Empty states](#810-empty-states)
- [9. Forms and validation](#9-forms-and-validation)
- [10. Motion](#10-motion)
- [11. Accessibility](#11-accessibility)
  - [11.1 Keyboard shortcuts (admin)](#111-keyboard-shortcuts-admin)
  - [11.2 Accessibility baseline (already in place)](#112-accessibility-baseline-already-in-place)
  - [11.3 Gaps to close when touching a screen](#113-gaps-to-close-when-touching-a-screen)
- [12. Content and voice](#12-content-and-voice)
- [13. Public vs admin](#13-public-vs-admin)
- [14. Do / Don't](#14-do-dont)
- [15. File map](#15-file-map)
- [16. Known gaps and next steps](#16-known-gaps-and-next-steps)

---

## 1. Product context

| | |
| --- | --- |
| Organisation | Yayasan Rumah Anak Surga Semarang — a home for abandoned infants and toddlers |
| Public users | Families, communities, and donors booking a visit |
| Admin users | "Pengurus / Buna" — caregivers and administrators reviewing visits |
| Core job (public) | Book a visit in under two minutes without disturbing the children's routine |
| Core job (admin) | Decide on requests, see capacity, and adjust rules without a developer |
| Tone | Warm, calm, respectful, competent. Never childish, never salesy. |

The interface carries a sensitive subject. Restraint is a feature: the product should feel like
a well-run institution, not a fundraising campaign.

---

## 2. Design principles

1. **Calm over decorative.** White surfaces, slate text, one rose accent. No illustration-heavy
   sections, no gradients except the single primary CTA and the success badge.
2. **One obvious next action per screen.** The wizard has exactly one primary button; the admin
   dashboard has one primary save per tab.
3. **Protect the children's routine.** Availability rules (rest window, lead time, capacity) are
   surfaced as concrete, human explanations — never as raw error codes.
4. **Warmth through language, not colour volume.** Indonesian copy does the emotional work;
   the palette stays quiet.
5. **Density is earned.** Public screens are airy (`p-6 sm:p-8`, `space-y-5`). Admin screens may
   be dense (`text-xs`, compact tables) because they are used repeatedly by the same people.
6. **Nothing irreversible without confirmation.** Declining requires a reason; destructive
   actions are red and separated from primary actions.
7. **Say where the data lives.** A save confirmation names its real destination (Google
   Spreadsheet, local server, or this browser only) and only appears once the server has
   confirmed the stored value. Optimistic UI is for responsiveness, never for claiming
   persistence.

---

## 3. Brand

- **Name forms:** "Rumah Anak Surga" in navigation and headings; "Rumah Anak Surga Semarang" on
  first mention and in emails; "RAnS" only in compact/internal contexts.
- **Logo:** `public/assets/img/rumahanaksurga_09862866.png`. Always rendered inside a white
  or `bg-brand-light` tile with `rounded-xl` and `object-contain`; never recoloured, cropped, or
  stretched. Sizes in use: 16 px (inline badge), 20 px (footer), 40 px (modal headers), 64 px
  (login card).
- **Favicon/app icons:** the `android-chrome-*`, `favicon-*`, and `apple-touch-icon` set in
  `public/assets/img/`, wired in `index.html`.
- **External identity:** `0812-2605-7151` (display) → `wa.me/6281226057151` (link);
  `rans@rumahanaksurga.com`.
- **Do not** invent alternate logos, taglines, or English brand names.

---

## 4. Color

### 4.1 Brand tokens

Defined as Tailwind v4 theme variables in `src/index.css`:

```css
@theme {
  --color-brand-primary: #BD428D;
  --color-brand-dark:    #AA428D;
  --color-brand-darker:  #A01349; /* darker hover/pressed accent where needed */
  --color-brand-light:   #FCE4EC;
  --color-brand-soft:    #FFF0F5;
  --color-brand-accent:  #E91E63;
}
```

| Token | Hex | Use | Contrast |
| --- | --- | --- | --- |
| `brand-primary` | `#BD428D` | Primary buttons, active tab, selected date/slot, focus ring base, required asterisk | Verify AA contrast on white when used for normal text |
| `brand-dark` | `#AA428D` | Hover/pressed states, emphasised links, booking IDs | Verify AA contrast on white when used for normal text |
| `brand-darker` | `#A01349` | Deeper hover state for select rose text accents | decorative/contextual |
| `brand-light` | `#FCE4EC` | Icon tiles, soft section backgrounds, sheet header fill | decorative |
| `brand-soft` | `#FFF0F5` | Email template callout backgrounds | decorative |
| `brand-accent` | `#E91E63` | Gradient end stop (`from-brand-dark to-brand-accent`) only | decorative |

**Convention:** prefer the generated token utilities (`bg-brand-primary`, `text-brand-dark`, `ring-brand-primary/20`, `from-brand-dark to-brand-accent`, etc.) over arbitrary hex values in component code. `src/index.css` is the single source of styling tokens (including motion and typeset numerics); avoid hardcoded styling values in components when a token/utility exists. Email/Apps Script HTML templates are a separate rendering surface and may still embed explicit color values for client compatibility.

### 4.2 Neutrals

| Role | Class |
| --- | --- |
| Page background | `bg-slate-50` |
| Surface / card | `bg-white` |
| Border | `border-slate-200` |
| Inner divider | `border-slate-100`, sometimes `border-slate-200/80` |
| Heading text | `text-slate-900` |
| Body text | `text-slate-600` / `text-slate-700` |
| Secondary metadata | `text-slate-500` |
| Disabled / decorative meta | `text-slate-400` |
| Subtle fill | `bg-slate-50`, `bg-slate-100` |

`slate-400` is ≈2.6:1 on white and fails AA for text. Use it only for icons and genuinely
inactive states; anything a user has to read (timestamps, helper text, empty states, labels)
uses `slate-500` (≈4.8:1).

Placeholders are themed once, globally, in `src/index.css`: `::placeholder` uses
`--color-slate-500` with `opacity: var(--ui-opacity-full)` (tokenized). Tailwind's default is `currentColor` at 50%, which
lands at ≈3.1:1 and fails AA.

### 4.3 Semantic status colors

| Meaning | Background / text / border |
| --- | --- |
| Pending / warning | `bg-amber-50 text-amber-800 ring-amber-200/80` (badge, amber dot) or `bg-amber-50 text-amber-800 border-amber-200` (banner) |
| Approved / success | `bg-emerald-50 text-emerald-800 ring-emerald-200/80` (emerald dot) |
| Completed / info | `bg-blue-50 text-blue-800 ring-blue-200/80` (blue dot) |
| Declined / muted | `bg-slate-100 text-slate-600 ring-slate-200` (slate dot) |
| Cancelled / destructive | `bg-red-50 text-red-700 ring-red-200/80` (red dot) |
| Closed / blocked | `bg-slate-200 text-slate-500` |

Status is never communicated by colour alone — every badge carries a text label **and** a
solid icon circle (clock / check / x / ban) that repeats the status hue.

Booking cards add a 3 px left accent rail that echoes the status (pending amber,
approved emerald, completed blue, declined/cancelled neutral slate). The accent is
decorative; the badge carries the meaning. The schedule panel tint follows the same state
(pending amber, approved emerald-tinted soft panel, completed blue, terminal neutral). Cards
can hide the accent in compact/read-only contexts (for example Jadwal Terdekat and Rincian
Harian entries) while keeping the badge and schedule tint.

### 4.4 Rules

- One accent hue only. Do not add teal, purple, or indigo as a second brand colour.
- Rose is for **interaction and identity**, not for large page backgrounds.
- Error states use red; warnings use amber. Do not use rose for errors.
- Do not place `brand-primary` text below 12 px on white unless the contrast has been checked
  in context.

---

## 5. Typography

**Families** — loaded from Google Fonts in `index.html` and exposed as theme tokens in `src/index.css`:

| Token | Family | Primary role |
| --- | --- | --- |
| `--font-sans` | Instrument Sans 400–700 | Body/UI text, labels, buttons, tables, admin UI |
| `--font-jakarta` | Plus Jakarta Sans 400–800 | Default heading family (`h1`–`h6`) via base styles; available as `font-jakarta` |
| `--font-display` | Instrument Serif 400 | Display serif token available in theme (not the default for base headings) |
| `--font-mono` | JetBrains Mono 400–700 | Booking codes, phone numbers, counters, tabular data |

`body` resolves to `--font-sans`. Prefer token utilities/classes over inline font stacks.

**Heading defaults (base layer, `src/index.css`)**

- `h1`–`h6` use `font-family: var(--font-jakarta)`, `color: var(--color-slate-900)`, and `text-wrap: balance`.
- Base sizes/weights (component utilities may override responsively): `h1` 1.875rem/700, `h2` 1.25rem/700, `h3` 1.125rem/600, `h4` 1rem/600, `h5` 0.9375rem/600, `h6` 0.875rem/600, with tuned line-heights and letter-spacing.

| Role | Typical treatment | Notes |
| --- | --- | --- |
| Page/section/card headings | `h1`–`h6` base styles + component utilities | Jakarta Sans by default across viewports |
| Body | `text-sm text-slate-600 leading-relaxed` | public |
| Compact body | `text-xs text-slate-600 leading-relaxed` | admin |
| Metadata | `text-xs text-slate-500` | 12 px; 11 px only for uppercase micro labels |
| Micro label | `text-2xs uppercase tracking-wider font-semibold text-slate-500` | legend labels, never above a heading |
| Label | `text-xs font-semibold text-slate-800` | form labels, always above the field |
| Button | `text-xs font-semibold` / `font-bold` | |
| Code / identifiers | `font-mono text-brand-dark`/`text-brand-primary` or `text-slate-800` | booking IDs, confirmation codes, slots, dates |
| KPI number | `text-2xl font-bold font-mono tabular-nums` | prevents width jitter |

Guidelines:

- `h1`–`h3` get `text-wrap: balance` and `p` gets `text-wrap: pretty` from the base layer.
- No kicker or eyebrow above a heading. The heading carries its own weight.
- Uppercase is reserved for 11 px legend labels. Never uppercase a sentence.
- `text-3xs` (10 px) is retired. `text-2xs` (11 px) is the floor, and only for uppercase micro labels. Use tokenized `text-2xs`/`text-3xs` utilities instead of arbitrary pixel font-size classes.
- Use `tabular-nums` for any number that updates (counters, capacity).
- Keep line length comfortable: public copy is constrained to `max-w-xl` / `max-w-lg`.
- Monetary values do not appear in the UI.

**Small-copy leading** — small type carries most of the UI, so it gets extra air. Only the small
line-heights are raised; heading sizes keep the tighter leading that ships with `text-lg` and up.

| Utility | Token(s) | Size / line-height |
| --- | --- | --- |
| `text-3xs` | `--text-3xs`, `--text-3xs--line-height` | `0.625rem` / `1.5` (retired; avoid in UI) |
| `text-2xs` | `--text-2xs`, `--text-2xs--line-height` | `0.6875rem` / `1.5` (micro labels only) |
| `text-xs` | `--text-xs--line-height` | Tailwind size / `1.55` |
| `text-sm` | `--text-sm--line-height` | Tailwind size / `1.6` |
| `text-base` | `--text-base--line-height` | Tailwind size / `1.65` |

`leading-relaxed`, `leading-tight`, and friends still override per element. Do not add
`leading-*` to small body copy just to loosen it — the token already does that.

**Rendered content (`typeset`)** — anything that renders HTML or markdown (guidelines copy, future
docs, notification bodies) uses the vendored shadcn/typeset rules inside `src/index.css`
(§3 "Typeset"). There is no separate stylesheet. Wrap the content in `<Typeset>` from
`src/components/ui/Typeset.tsx`, or add `class="typeset"` directly.

| Preset | Rhythm | Use |
| --- | --- | --- |
| *(default)* | `1.8` leading, `1.3em` flow | general documents |
| `typeset-article` | `1.9` leading, `1.5em` flow | roomier long-form public pages |
| `typeset-compact` | `1.7` leading, `1em` flow | dialogs, admin panels (e.g. `GuidelinesModal`, scrollable/responsive on mobile) |
| `typeset-chat` | `1.7` leading, `1.05em` flow | message and notification bodies |
| `typeset-large` | larger size, `1.95` leading | accessibility opt-in |

- Size is inherited from the container (`--typeset-size: 1em`) and bumps `--typeset-mobile-scale`
  (1.125×) below 48 rem. Presets change rhythm, not size.
- The rhythm and element metrics are tokenized in `:root` (`--typeset-leading`, `--typeset-flow`, per-preset pairs, and semantic `--typeset-*` tokens for headings, inline semantics, spacing, borders, tables, etc.). Styling numerics in `src/index.css` (including motion primitives and decomposed composite values) are expressed as tokens — change tokens, not rule literals. `@media (min-width: 48rem)` keeps the literal breakpoint (CSS limitation) with `--ui-bp-md` as the canonical token.
- Headings inside a typeset keep their own tight leading (`1.3`–`1.5`); only paragraphs, lists,
  and tables get the looser body leading.
- Body and heading families resolve to `--font-sans`, code to `--font-mono`, links to the rose
  brand (`--color-brand-dark`, hover `--color-brand-primary`).
- Typeset lives in the `components` layer with `:where()` selectors, so Tailwind utilities on an
  element still win. Override a one-off value inline: `[--typeset-flow:1.75em]`.
- Keep bespoke cards out of the rhythm with `not-typeset` (or `data-not-typeset`) on the element;
  it covers the whole subtree. This is how the guidelines "needs" cards stay untouched.
- Wrap wide tables in `.typeset-scroll` so they scroll instead of compressing.

---

## 6. Space, radius, elevation

**Spacing rhythm** — 2 px base with a 4/8/12/16/20/24 ladder.

| Context | Value |
| --- | --- |
| Page padding | `px-4 sm:px-6 lg:px-8`, `py-6` (admin) / `py-6 sm:py-8` (public) |
| Card padding | `p-4` (compact), `p-5` (admin panels), `p-6` (default), `sm:p-8` (public wizard) |
| Section stack | `space-y-4` / `space-y-5` / `space-y-6` |
| Inline group | `gap-1.5` / `gap-2` / `gap-3` |
| Grid gap | `gap-4` mobile, `md:gap-6` desktop |

**Radius**

| Token | Size | Use |
| --- | --- | --- |
| `rounded-lg` | 8 px | small buttons, chips, inline controls |
| `rounded-xl` | 12 px | inputs, buttons, admin cards |
| `rounded-panel` | 14 px (`--radius-panel`) | inner panels inside a booking card (schedule, notes) |
| `rounded-2xl` | 16 px | public cards, modals, tab content |
| `rounded-card` | 20 px (`--radius-card`) | booking cards, mobile card shells |
| `rounded-3xl` | 24 px | success card only |
| `rounded-full` | — | badges, pills, stepper dots, create action |

`--radius-card` and `--radius-panel` live in `src/index.css` §2 and are exposed as the
`rounded-card` / `rounded-panel` utilities. Use them instead of arbitrary `rounded-[1.25rem]`
values so the card silhouette changes in one place.

**Elevation**

| Class | Use |
| --- | --- |
| `shadow-2xs` | default card elevation (hairline) |
| `shadow-sm` | primary cards, sticky navbar, submit buttons |
| `shadow-md` | celebratory CTA / success badge |
| `shadow-xl` | modals |
| `shadow-rose-200` | the single success badge glow |

Do not stack multiple shadows or add coloured shadows outside the success badge.

---

## 7. Layout & responsive

| Area | Container |
| --- | --- |
| Public wizard | `max-w-3xl mx-auto px-4 sm:px-6`; success `max-w-2xl` |
| Public info cards | `max-w-4xl mx-auto` grid of 3, `md:grid-cols-3` |
| Admin dashboard | `max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8` |
| Navbar | `sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200` |
| Footer | `bg-white border-t border-slate-200 py-6`, centred |

Breakpoints follow Tailwind defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280).

Key responsive patterns:

- **Tablet is a first-class layout**: mobile (<`md`), tablet (`md`–`<xl`), and desktop (`xl`+)
  are treated as deliberate compositions. Tablet vertical orientation uses intentional 2-column
  pairings; tablet landscape keeps horizontal space without compressing desktop table layouts.
- **Bookings (tablet vertical orientation, `md:portrait`)**: **Kapasitas Hari Ini** and **Daftar Reservasi**
  are paired in one 2-column row with equal width/height; **Hasil Reservasi** and **Jadwal Terdekat**
  are paired in a second 2-column row with equal width/height. **Daftar Reservasi**, **Hasil Reservasi**,
  and **Jadwal Terdekat** use constrained-height scrollable panes in vertical orientation so paired
  cards stay balanced. Booking cards inside the list remain single-column for readability in the
  half-width container.
- **Bookings (landscape/desktop)**: table at `lg` and above (`hidden lg:block`), cards below
  (`lg:hidden`). Both must stay in sync when fields change. Below `lg` the cards own the framing:
  the list wrapper drops its border, rounding and padding (`border-0 md:overflow-hidden md:rounded-2xl md:bg-white md:ring-1 lg:...`) so you never see a card inside a card. Tablet landscape
  stacks full-width for readability; `xl+` uses 2/3 list + sidebar split.
- **Booking card internals** use container queries, not viewport breakpoints (`@container` on the
  card). The schedule is a two-column tinted "boarding pass" panel split by a hairline divider
  (date/time left, purpose pill + visitor count right); secondary copy (e.g. the "WIB" suffix and
  ID pill padding) tightens below `@min-[300px]` so a 320 px card never overflows.
- **Dashboard KPI grid**: `grid-cols-2` → `xl:grid-cols-4` — two cards per row on phones and
  tablets (2×2), four on desktop. KPI chart height grows slightly at `lg` for wider tablet cards.
- **Calendar**: stacked on mobile/tablet portrait, split at `lg` with
  `lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]` (60/40
  tablet landscape, 66/33 desktop). Week view uses responsive columns (`sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-7`); Agenda groups by date with 2-column card groups at `md` when full-width.
- **Activity logs**: card list below `lg`; table at `lg+` inside `overflow-x-auto` with `min-w-[640px]`.
- **Footer**: `sm:grid-cols-2 lg:grid-cols-3`; legal section spans full width on tablet (`sm:col-span-2 lg:col-span-1`).
- **Tabs**: horizontal scroll (`overflow-x-auto scrollbar-none`), never wrapped. Status filter row follows the same rule.
- **Admin masthead**: session actions sit in the navbar (see §8.1), and the "Pengurus Bertugas"
  email block is `hidden sm:block` so phones only show the title and description.
- **Forms**: `grid-cols-1 sm:grid-cols-2` for paired fields; never side-by-side below 640 px.

Static utilities `scrollbar-none` (hide) and `scrollbar-thin` (thin) live in `src/index.css` §2;
Tailwind ships neither without a plugin.

Touch targets are at least 44 px on touch surfaces: `min-h-11` for buttons and 44 px rows in
menus. Compact desktop-only icon buttons (the table's 28 px row actions) are the documented
exception and always carry a tooltip + `aria-label`.

---

## 8. Components

### 8.1 Buttons

| Variant | Classes | Used for |
| --- | --- | --- |
| Primary | `px-4 py-2 text-xs font-bold text-white bg-brand-primary hover:bg-brand-dark rounded-xl shadow-sm` | save, login, submit |
| Primary (public CTA) | `px-6 py-2.5 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-dark rounded-xl shadow-sm` | wizard "Lanjutkan" |
| Gradient CTA | `bg-gradient-to-r from-brand-dark to-brand-accent text-white font-bold shadow-md` | final submit only |
| Secondary | `bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl` | cancel, detail |
| Outline | `bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-2xs` | calendar links, secondary panel actions |
| Destructive | `bg-red-600 text-white hover:bg-red-700 rounded-lg` | confirm decline |
| Destructive soft | `bg-red-50 text-red-700 border border-red-200 hover:bg-red-100` | decline trigger |
| Success | `bg-emerald-600 text-white hover:bg-emerald-700` | approve on mobile |
| Icon-only | `p-1.5 rounded-lg bg-slate-50 border border-slate-200` | table row actions |
| Floating (FAB) | `fixed bottom-[calc(1.25rem_+_env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-primary shadow-lg` | admin "Tambah reservasi" (all tabs) |
| Navbar action chip | `inline-flex h-9 items-center rounded-lg bg-brand-primary px-2.5 text-2xs sm:text-xs font-semibold text-white shadow-sm hover:bg-brand-dark` | admin "Segarkan" / "Keluar" |
| Link | `text-xs font-semibold text-brand-dark hover:underline` | inline navigation |

- Press feedback: `active:scale-95` on mobile-facing buttons.
- Focus: interactive buttons/controls should expose `focus-visible` outlines (`focus-visible:outline-2 focus-visible:outline-offset-*`) in an appropriate contrast color.
- Disabled: `disabled:opacity-60 disabled:cursor-not-allowed`.
- Loading: keep the label ("Memverifikasi kunci...", "Memproses Reservasi...") and add
  `w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin`.
- Destructive actions never sit flush against the primary action without `gap-2` and a
  secondary style.
- Confirm dialogs (`ConfirmDialog`) use semantic confirm tones: `danger` = red, `warning` = amber, `default` = brand; cancel stays secondary.

**Create-booking action.** "Tambah reservasi" is a single owner action rendered in two places:

- **Phones (< `md`)**: a 56 px rose circle docked in the center of the bottom navigation
  (`AdminTabs`), 48 px below 360 px. It is part of the nav bar, not an overlay, so it can never
  cover card actions or pagination. Tap target stays ≥ 48 px.
- **Tablets and desktop (≥ `md`)**: the classic floating action button in `AdminDashboard`
  (`fixed right-4 sm:right-6 bottom-safe-fab z-30 h-14 w-14 rounded-full`), hidden below `md`.

Rules shared by both:

- One action serves the whole admin shell: it lives in the shell, not in a tab, so "add a
  booking" is reachable from bookings, calendar, emails, config and sheets. It opens
  `CreateBookingModal` and, on success, switches to the bookings tab and shows the inline toast.
- Shape: circle with a single `Plus` icon — no label. `aria-label` / `title` must make the
  action unmistakable ("Tambah reservasi manual").
- **Read-only/viewer sessions hide this action** (and the server rejects mutating requests); the UI
  shows a "Mode hanya-baca" banner instead.
- Layer: `z-30` (desktop FAB) or the nav bar's own layer (`z-40`); modals stay at `z-50` and
  cover both. Never raise the create action above a modal.
- The dashboard container keeps `pb-[calc(6.25rem+env(safe-area-inset-bottom))]` below `md` and
  `md:pb-24` above, so neither variant covers the last row.
- The public WhatsApp button (`src/App.tsx`) uses the same circle shape at `w-14 h-14`.

**Navbar session actions.** In the admin view, the sticky navbar's top-right carries `Segarkan`
(reload server data) and `Keluar` (end session) as rose chips that reuse the FAB colour, so the
two actions read as one pair. Rules:

- They render only when authenticated; `Navbar` receives `onRefresh` / `onLogout` as optional
  props and App passes them only when `isAuthenticated` is true.
- `Segarkan` owns its pending state inside the navbar (`RefreshCw` spins, button disabled
  meanwhile); the dashboard header stays informational.
- `Keluar` is intentionally the same rose fill — it is a session action, not a destructive one.
- There is no separate "Kembali ke Beranda" button; the navbar wordmark already links home.

### 8.2 Inputs, selects, textareas

```
w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl
focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary
```

- Admin-context fields use `text-xs`; public fields use `text-sm`.
- Icon leading inputs: `pl-9` with an absolutely positioned 16 px icon at `left-3`.
- Error state: `border-red-500`, message `text-2xs text-red-500 mt-1`.
- Labels always visible: `block text-xs font-semibold text-slate-800 mb-1`. Placeholders are
  examples, never labels.
- Required marker: `<span className="text-brand-primary">*</span>`.
- Helper text: `text-2xs text-slate-500 mt-1`.
- Time/date/number inputs stay native — no custom pickers.
- Checkboxes: `mt-0.5` inside a `p-3 rounded-xl border border-slate-200 bg-slate-50` row with a
  two-line explanation.

### 8.3 Cards

```
bg-white rounded-card border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]
```

`Card` from `src/components/ui/card.tsx` is the shell for booking cards. Inner blocks use
`rounded-panel` with `bg-slate-50/70` + `ring-1 ring-inset ring-slate-200/60`. Avoid nesting
cards more than one level deep. Section headers inside a card pair a `text-sm font-semibold
text-slate-900` title with `text-[11px] uppercase tracking-[0.05em] text-slate-500` support
text.

### 8.4 Status badges

`src/components/admin/shared/BookingStatusBadge.tsx` is the single source.

| Status | Label | Classes |
| --- | --- | --- |
| `pending` | Menunggu | `bg-amber-50 text-amber-800 ring-amber-200/80` · amber dot |
| `approved` | Disetujui | `bg-emerald-50 text-emerald-800 ring-emerald-200/80` · emerald dot |
| `completed` | Selesai | `bg-blue-50 text-blue-800 ring-blue-200/80` · blue dot |
| `declined` | Ditolak | `bg-slate-100 text-slate-600 ring-slate-200` · slate dot |
| `cancelled` | Dibatalkan | `bg-red-50 text-red-700 ring-red-200/80` · red dot |

Base: `inline-flex items-center gap-1.5 rounded-full font-semibold leading-none ring-1
ring-inset`, `px-2 py-0.5 text-[11px]` (sm) or `px-2.5 py-1 text-[11px]` (md), plus a
`h-1.5 w-1.5 rounded-full` dot in the status hue. Add a new status here — never inline badge
styles. Filter chips in `STATUS_FILTER_OPTIONS` use the same labels.

### 8.5 Tabs and stepper

**Admin tabs** — desktop/tablet shows the full tablist (`role="tablist"`/`tab`, `px-3 py-2 text-xs font-semibold rounded-lg`): **Reservasi, Kalender, Email, Log Aktivitas, Config, Sheets**.

- active: `text-brand-dark bg-brand-light`
- inactive: `text-slate-600 hover:text-slate-900 hover:bg-slate-100`
- counts: compact badges on the bookings tab (pending count when > 0, otherwise total). Pending and inactive-total badges use `bg-brand-primary text-white`; when the bookings tab is active and showing the total (no pending), the badge uses `bg-white/80 text-brand-dark`. Other tabs have no count badge.

**Admin bottom navigation (phones)** — `AdminTabs` renders a fixed bar below `md`:

- Container: `fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95
  backdrop-blur-md`, padding `env(safe-area-inset-bottom)`.
- Primary row: **Reservasi** and **Kalender** as direct destinations, a centered **create-booking**
  action (owner sessions only, see §8.1), and a **More** toggle that expands **Email, Log, Config,
  Sheets** (plus **Keluar** when available). Each item is a `min-h-[54px]` column with a 20 px icon
  and an 11 px label; labels stay on one line at 320 px (10 px with tightened tracking below 360 px).
- Active state: rose label plus a 2 px indicator at the top edge of the cell; the icon sits in a
  `bg-brand-light/80` pill. The pending count badge rides the Reservasi icon.
- Content containers reserve `pb-[calc(6.25rem+env(safe-area-inset-bottom))]` below `md`.

**Public stepper** — 36 px circles on a 2 px track:

- completed: `bg-brand-dark text-white ring-2 ring-white`, shows a check
- current: `bg-brand-primary text-white ring-4 ring-rose-200 scale-105`
- upcoming: `bg-white border border-slate-300 text-slate-400`
- progress line: `h-0.5 bg-brand-primary` with `transition-all duration-300`
- labels hidden below `sm`

### 8.6 Calendar

- View modes: **Bulan/Minggu/Agenda** (`CalendarTab`), switched by an in-panel segmented control.
- **Month (grid)**: compact responsive cells (smaller on phones, larger at `sm/lg`), tinted/muted by status. Selected has `border-brand-primary`/brand ring; today is visually marked. Status tones: emerald (available), amber (moderate), red (full), slate (closed/past-muted). **Past open days** show recorded historical occupancy as `x/y` (muted); closed/blocked days show **Tutup**. Blocked date marker uses a red dot. Legend is mandatory under a `border-t`. Week starts Sunday (`Min … Sab`).
- **Week**: 7 day cards with status tone, occupancy bar (`totalVisitors/maxVisitors`), active reservation count, and next approved/pending visit preview; selecting a day opens **Rincian Harian**.
- **Agenda**: upcoming bookings grouped by date within selectable ranges (Hari Ini/Besok/7 Hari/30 Hari), rendered as compact read-only `BookingCard`s.
- **Rincian Harian**: selected-date summary (date, *Hari ini*/*Riwayat*, status chip), capacity panel (progress/percent, remaining/quota context), confirmed/pending/total stats, and slot-time breakdown for non-past open days.
  - For **past open days**, emphasizes recorded performance: "Tamu tercatat (riwayat)" `x/y`, muted progress, and **Performa historis** (`x/y · % okupansi`, selesai/disetujui/ditolak/dibatalkan).
  - For non-historical days, shows operational context (e.g. remaining capacity / next approved visit; next-visit visitor name is a clickable pill that opens booking detail when handler is available).
  - Admins can **Tutup Jadwal Tanggal Ini / Buka Kembali Tanggal** for explicit blocked dates (with reason form and active-booking warning); recurring closures are shown as read-only context.
- **Daftar Reservasi** (day entries) renders compact, read-only `BookingCard`s with an informative empty state; on desktop (`lg+`) the list is wrapped in `ScrollArea` with a max height for long days. The panel shows skeleton/preload states while loading.

### 8.7 Modals

```
fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs
flex items-center justify-center p-4
```

Panel: `bg-white rounded-2xl max-w-md|lg|2xl w-full p-6 shadow-xl border border-slate-200
relative outline-none`. Long-content modals (e.g. `GuidelinesModal`) use a flex column with
`max-h-[calc(100dvh-...)]`, a shrink-0 header/footer, and a `min-h-0 flex-1 overflow-y-auto
overscroll-contain` body so content scrolls inside the dialog on mobile. Overlay fades
(`animate-fade` / `animate-fade-out`) and panel pops (`animate-pop` / `animate-pop-out`,
150 ms exit). Close button top-right (`p-2 text-slate-500 hover:text-slate-700`, `aria-label`
required). Footer actions are right-aligned with the primary action last.

Every modal is a real dialog, not a styled overlay: `role="dialog"`, `aria-modal="true"`,
`aria-labelledby` pointing at the panel title, and `tabIndex={-1}` on the panel.
`useAnimatedDialog` (`src/hooks/useAnimatedDialog.ts`) wraps `useDialogA11y` to supply initial
focus, Escape to close, the Tab trap, body scroll lock, focus restoration, and exit animation
before unmount/callback. Add `data-autofocus` to the field that should receive focus first
(e.g. the decline reason textarea).

### 8.8 Feedback

- Inline success/error banners appear **above** the form actions and are dismissible.
- Toasts are inline pills next to the heading, not floating overlays:
  `text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200`.
- Copy actions always confirm in place ("Tersalin!") and reset after 3 seconds.
- Sync errors use amber, not red, because the app can still operate with cached data.

**Persistence feedback.** Configuration and email templates live in Google Sheets or the local
server, so a save confirmation is a statement about system state. It must be true:

- **Name the destination.** Use the resolved data mode: "Konfigurasi tersimpan ke Google
  Spreadsheet.", "… ke server lokal.", or "… secara lokal di browser ini (belum ke Google
  Spreadsheet)." Never use the last one as a success story when a backend is configured.
- **Only claim server persistence when the server echoed the stored config.** If the request
  succeeded but the response carries no stored config, keep the draft exactly as entered, show no
  green success banner, and raise the amber "Perlu perhatian" banner with the reason and the next
  step. Unconfirmed is not the same as saved.
- **Never show success and "Ada perubahan yang belum disimpan" together.** After a successful
  save, adopt the read-back config so the draft equals the canonical config and the hint clears.
- **Keep the values on screen** (no form reset, no tab jump, no focus loss) so the admin can
  verify what was saved — including after logging in on a different device, where the values come
  from the stored Settings row, not from this browser's cache.
- **Failure is red and actionable.** Keep the draft intact and name the next step: retry, check
  the connection, or deploy a new Apps Script version when the backend lacks `save_config`.

### 8.9 Tables and mobile cards

- Table: `w-full text-left text-xs` in a `font-jakarta` container, head `bg-slate-50 border-b
  border-slate-200` with uppercase micro-label columns, rows `divide-y divide-slate-200`, hover
  `hover:bg-slate-50/80`. Shows at `lg` and above.
- **Kode & Pengunjung:** booking ID is a compact brand pill (`font-mono`, brand-light background)
  with a `CopyBookingIdButton`, followed by the visitor name as the primary anchor and secondary
  organisation; contact/calendar shortcuts sit below.
- **Jadwal & Status:** prominent date, readable mono/tabular time range with a lighter `WIB`, and
  `BookingStatusBadge`.
- **Jumlah & Tujuan:** emphasized tabular visitor count with lighter unit, purpose as a neutral
  pill chip (resolved via `PURPOSE_LABELS` / config, never the raw enum), and truncated donation
  notes when present. The last column is right-aligned status-aware actions plus **Detail** (FileText icon).
- **Typography hierarchy (booking surfaces):** visitor name/date/visitor count carry primary emphasis;
  organization/time/category/status are secondary; booking ID/notes/timezone/supporting metadata are
  tertiary. Tabular numerals are used for dates/times/counts where appropriate.
- **Hasil Reservasi** list: on mobile/tablet the section header (title/description) is hidden and
  the list is always visible (no show/hide toggle); on `lg`+ the header remains. Loading states
  use skeleton placeholders for both table and mobile cards.
- Card list (`BookingMobileCards`) renders below `lg`. Each card is composed of single-purpose
  pieces inside `Card` (`@container font-jakarta`, with an optional 3 px left status accent):
  `BookingCardHeader` (compact ID pill + `CopyBookingIdButton` + status badge + overflow/kebab) →
  `BookingCustomer` (primary visitor name, secondary organisation) → `BookingSchedule` (tinted
  two-column panel: prominent date/tabular time left, purpose pill + emphasized visitor count right,
  collapsible) → `BookingNotes` (when shown) → `BookingActions` (when shown).
- `BookingCard` is reusable: it supports `compact`, `showNotes`, `showActions`, and `showAccent`
  plus optional/no-op handlers so the same card can be rendered read-only. Mobile cards are compact
  by default to reduce scan height while preserving status/action rules (including `no_show`).
  **Jadwal Terdekat** and **Rincian Harian** use compact read-only cards (`showNotes={false}`,
  `showActions={false}`, `showAccent={false}`) for consistent entry presentation.
- `BookingActions` is a single row when shown: one status-aware primary button followed by
  labelled contact shortcuts (WhatsApp, Email) when available. Pending → **Setujui Kunjungan**
  (primary); approved → **Selesaikan Kunjungan** (primary); terminal → **Lihat Detail**. It
  never invents a new handler — every control calls the existing
  approve/complete/cancel/decline/detail callback and shares the tab's `pendingBookingId`.
- The overflow menu (`BookingOverflowMenu`) is portalled, fixed-positioned from the trigger
  rect, flips up near the viewport bottom, and closes on outside pointer-down, scroll, resize,
  Escape or selection. It always includes **Lihat detail** for all statuses, plus
  context-specific actions (ubah jadwal / tolak / batalkan when applicable) and contextual
  actions ("Buka di Google Calendar", "Salin ID reservasi").
- **Bookings sidebar panels:** **Jadwal Terdekat** lists upcoming approved visits as compact
  `BookingCard` entries (collapsible, with skeleton loading) and links to the calendar; on desktop
  (`lg+`) the list is wrapped in `ScrollArea` with a max height.
  **Kapasitas Hari Ini** shows a status-toned occupancy summary (filled/max, status chip,
  progress bar, disetujui/menunggu/sisa stats, next visit today and blocker summary) with
  skeleton preloaders while loading.
- Never hide a field on mobile that an admin needs to decide — reflow it instead. `CopyBookingIdButton`
  is the shared copy affordance (with in-place feedback) used in table rows, card headers, and
  the booking detail modal.

### 8.10 Empty states

Centred icon (`w-8 h-8 text-slate-300 mb-2`) plus one sentence in
`text-xs text-slate-500`. Empty states explain what will appear, not that something failed.

---

## 9. Forms and validation

- Validation happens per step before advancing, and again on the server.
- Errors are collected in a `Record<string, string>` and rendered under the field; never use a
  single global alert for field errors.
- Messages are specific and actionable:
  - "Mohon masukkan nama lengkap Anda (minimal 3 karakter)."
  - "Mohon masukkan nomor WhatsApp yang valid (contoh: 081234567890)."
  - "Silakan pilih jam slot kunjungan yang tersedia."
- Submission errors are shown above the submit button and preserve all entered values.
- The consent checkbox is required and spells out the health and privacy protocol.
- The visitor counter uses −/+ plus presets (2, 4, 6, 8, 10), clamped to
  `config.maxVisitorsPerSlot`.
- Groups of six or more trigger an amber advisory about a separate room.
- Never clear the form on failure. Only reset after a successful submission, from the success
  screen.

---

## 10. Motion

One authored moment per surface, not an effect on every element. Motion primitives are tokenized in `src/index.css` under `@theme` (durations `--duration-*`, decomposed easings `--ease-expo-*`/`--ease-ripple-*`, distances `--motion-distance-*`, scales `--motion-scale-*`, opacities `--motion-opacity-*`) and composed into animation tokens/keyframes:

| Token | Value | Use |
| --- | --- | --- |
| `--animate-enter` | `enter var(--duration-180) var(--ease-expo) both` — opacity + `translateY(var(--motion-distance-4))` | Wizard step change |
| `--animate-enter-forward` / `--animate-enter-backward` | 180ms, directional X travel | Step travel (forward/back) |
| `--animate-calendar-next` / `--animate-calendar-prev` | 200ms, directional X travel | Calendar month navigation |
| `--animate-rise-in` | 220ms, gentle Y rise | Success/delight, staggerable |
| `--animate-pop` | `pop var(--duration-200) var(--ease-expo) both` — opacity + `scale(var(--motion-scale-pop-in))` | Modal panels, success screen |
| `--animate-fade` | `fade var(--duration-150) var(--ease-linear-out) both` — opacity only | Inline confirmations |
| `--animate-exit` / `--animate-pop-out` / `--animate-fade-out` | 150ms ease-in | Exit transitions |
| `--animate-whatsapp-ripple` | 1.8s ripple, decomposed easing | WhatsApp FAB pulse |

| Interaction | Treatment |
| --- | --- |
| Hover on interactive surfaces | `transition-colors`, 150 ms |
| Press | `active:scale-95` |
| Icon tile hover | `group-hover:scale-105` |
| Step transition | `animate-enter` (+ directional variants) |
| Modal entry | `animate-pop` (panel) + `animate-fade` (overlay) |
| Modal exit | `animate-pop-out` + `animate-fade-out`, 150 ms |
| Success screen | `animate-pop` / `animate-rise-in`, 200–220 ms |
| Progress track | width transition, 300 ms |
| Loading | `animate-spin` |

Rules:

- Entrances use the tokenized exponential ease-out (`--ease-expo`), never `ease-in`.
- Never `scale(0)`; the smallest entrance scale is `--motion-scale-pop-in` (0.96).
- Never animate layout properties (`width`, `height`, `top`) except the stepper progress bar.
- No parallax, scroll-jacking, or looping background motion. Nothing bounces indefinitely.
- Do not animate data tables or list reordering.
- `prefers-reduced-motion: reduce` removes movement for the authored motion animations (entrance, fade, pop, exit, and ripple) while keeping `animate-spin` and colour transitions, so the state change still reads.
- Do not reintroduce `animate-in` / `fade-in` / `zoom-in-95` — those utilities need a plugin that is not installed and compile to nothing.

---

## 11. Accessibility

Target: **WCAG 2.1 AA**. Prefer fixing accessibility gaps while editing a component rather than in a separate sweep.

### 11.1 Keyboard shortcuts (admin)

Shortcuts are active in the admin dashboard (`/buna/`). Single-key shortcuts are ignored while typing in inputs, textareas, selects, or `contenteditable` fields, and ignored when modifier keys are used (except `Ctrl/⌘+K`).

| Shortcut | Action | Implementation note |
| --- | --- | --- |
| `Ctrl/⌘ + K` | Open global search / command palette | Works as global command palette toggle; also announced via `aria-keyshortcuts`. |
| `/` or `F` | Open global search | Opens same palette/search flow. |
| `N` | Create new booking | Owner only; action should be unavailable/disabled for viewer role. |
| `R` | Refresh admin data | Re-fetches/syncs dashboard data. |
| `1`–`7` | Switch admin tab | Maps to Bookings, Calendar, Emails, Logs, Access, Config, Sheets. |
| `?` | Toggle shortcut help dialog | `Esc` closes it. |
| `Esc` | Close dialog/palette | Applies to dialogs/modals/palette; focus returns to trigger where applicable. |

**Global search query syntax** (command palette / booking toolbar search trigger):

| Example | Meaning |
| --- | --- |
| `leo status:selesai` | Free text + status filter. |
| `nama:leo` / `name:leo` | Filter by visitor name. |
| `email:budi` / `mail:...` | Filter by email. |
| `wa:0812` / `whatsapp:...` / `phone:...` | Filter by WhatsApp/phone. |
| `id:RANS-...` / `booking:...` | Filter by booking ID. |

Supported filter keys: `status:`, `name:`/`nama:`, `email:`/`mail:`, `wa:`/`whatsapp:`/`phone:`/`telepon:`, `id:`/`booking:`. Quoted values are supported, e.g. `status:"tidak hadir"`.

### 11.2 Accessibility baseline (already in place)

- `lang="id"` on `<html>`; meaningful `alt` text on the logo.
- Skip link is present (`Lewati ke konten utama`) targeting `main#main-content`.
- Every input has a visible, associated label.
- Modals/dialogs use `role="dialog"`, `aria-modal`, labelled titles, `Esc` close, focus trap, scroll lock, and focus restoration to the trigger (including admin shortcuts dialog via `useAnimatedDialog`/`useDialogA11y`).
- Password visibility toggle has an `aria-label`; icon buttons carry `title`/accessible naming where implemented.
- Focus is visible on inputs: `focus:ring-2` plus border color change; key buttons/controls use `focus-visible` outlines.
- Wizard validation errors are programmatically associated where implemented (`aria-invalid`, `aria-describedby`, stable error IDs).
- Placeholders and readable metadata pass AA (`slate-500` on white, ~4.8:1); `slate-400` is reserved for icons/inactive states.
- Status uses text + color, never color alone.
- Verify states are conveyed in words ("Tersedia", "Penuh", "Tutup").
- Color contrast for brand text on white passes AA.
- Reduced motion is honoured for authored motion animations (`prefers-reduced-motion: reduce`), while essential state feedback remains readable.
- Common admin controls expose `aria-keyshortcuts`/titles where applicable.

### 11.3 Gaps to close when touching a screen

- `aria-live` coverage is partial — key toasts/errors announce (`role="status"` / `role="alert"` in wizard/admin feedback), but not every confirmation surface in the dashboard has been audited.
- Icon-only table buttons rely on `title`/`aria-label` inconsistently — standardise on `aria-label`.
- The sticky header does not expose the current page (`aria-current`).
- Disabled dates/slots are only visually distinct; announce the reason text.
- The navbar wordmark button removes its focus outline with no replacement.

---

## 12. Content and voice

- **Language:** Indonesian, formal but warm. Always "Anda", never "kamu" or "kalian".
- **Verbs:** use the concrete action — "Simpan Perubahan", "Salin Seluruh Kode",
  "Uji Koneksi (Test Ping)", "Tandai Selesai Hadir".
- **Nouns:** reservasi, kunjungan, pengurus, pengasuh, balita, bayi, panti, donasi, rombongan,
  kuota.
- **Avoid:** "user", "submit", "error", "invalid", "data tidak valid" as a standalone message.
  Say what went wrong and what to do next.
- **Brevity:** button labels ≤ 4 words, tab labels ≤ 4 words, helper text ≤ 2 lines.
- **Status vocabulary** (must match the badge labels):

| Internal | UI |
| --- | --- |
| `pending` | Pratinjau / filter "Menunggu" |
| `approved` | Disetujui |
| `completed` | Selesai |
| `declined` | Ditolak |
| `cancelled` | Dibatalkan / filter "Dibatalkan" |
| `no_show` | Tidak Hadir |

- **Dates:** display via `formatDisplayDate()` with the configured format (default
  `13 November 2026`). Never show raw ISO dates to visitors.
- **Times:** `10:00 - 11:00 WIB`, always with `WIB` in public copy.
- **Phone:** display `0812-2605-7151`; link `https://wa.me/6281226057151`.
- **Email subjects:** prefix `[Rumah Anak Surga]`, include the booking code, and state the
  status in words.
- **Emojis:** only as static decoration in the success celebration (✨ 🎉). Nowhere else, and never animated.

---

## 13. Public vs admin

| | Public | Admin |
| --- | --- | --- |
| Goal | Confidence and completion | Speed and control |
| Density | Airy, one task per step | Compact, multiple panels per tab |
| Type | `text-sm` body, larger headings | `text-xs` body, `text-base` headings |
| Colour | Rose as invitation, soft rose panels | Rose only for active state and key codes |
| Feedback | Encouraging, explanatory | Terse, operational |
| Errors | Explain the rule and the alternative | State the failure and the next action |
| Motion | Slightly more (step, success) | Minimal |

Do not port admin density into the public wizard, and do not port public whitespace into data
tables.

---

## 14. Do / Don't

| Do | Don't |
| --- | --- |
| Use `bg-white` + `border-slate-200` + `shadow-2xs` for surfaces | Add glassmorphism, heavy blur, or coloured panels |
| Keep one primary button per view | Put two filled rose buttons side by side |
| Reuse `BookingStatusBadge` | Inline new status colours |
| Show specific validation messages | Show `alert()` or generic "Terjadi kesalahan" |
| Use `font-mono` for IDs, dates, slots | Use mono for body copy |
| Keep the 4-step wizard order | Add a fifth step or reorder to start with scheduling |
| Hide tab labels below `sm` only for the stepper | Wrap admin tabs onto two lines |
| Use `title` **and** `aria-label` on icon buttons | Ship an icon-only button with neither |
| Confirm declines with a reason field | Decline silently |
| Test at 375 px and 1280 px | Assume desktop-only admin usage |

---

## 15. File map

| Concern | File(s) |
| --- | --- |
| Design tokens, base layer, typeset (`src/index.css` §1–§4) | `src/index.css` |
| Typeset wrapper component | `src/components/ui/Typeset.tsx` |
| Font, base body classes, metadata | `index.html` |
| App shell, footer, page background | `src/App.tsx`, `src/components/layout/*` |
| Navigation | `src/components/Navbar.tsx` |
| Public wizard & flow | `src/components/wizard/BookingWizard.tsx`, `WizardLayout.tsx`, `WizardStepper.tsx`, `WizardSuccess.tsx`, `ManageBookingModal.tsx`, `steps/*`, `useBookingWizard.ts`, `availability.ts`, `wizardUtils.ts` |
| Public info/modals | `src/components/public/PublicInfoStrip.tsx`, `src/components/GuidelinesModal.tsx`, `src/components/LocationModal.tsx` |
| Root app state & runtime modules | `src/hooks/useRansApp.ts`, `src/hooks/rans/*` |
| Admin shell/tabs/header/sync UI | `src/components/admin/AdminDashboard.tsx`, `layout/*`, `hooks/useConfigDraft.ts` |
| Login/auth UI | `src/components/admin/auth/AdminLoginScreen.tsx` |
| Dashboard/KPI UI | `src/components/admin/dashboard/*` (KPI components, toast/fab, state hooks) |
| Bookings UI & modals | `src/components/admin/bookings/*` (toolbar/list/table/cards/panels, detail/decline/edit/create modals and create form steps); detail modal includes Google Calendar sync status + manual resync |
| Calendar UI | `src/components/admin/calendar/*` (tab Month/Week/Agenda, grid, week/agenda views, day summary/bookings with slot breakdown, block/unblock, historical performance, desktop scroll) |
| Email editor UI | `src/components/admin/emails/*` |
| Config forms | `src/components/admin/config/*` (ConfigTab, subtabs, `shared/*`, `availability/*`, `quota/*`) |
| Sheets integration UI | `src/components/admin/sheets/*` |
| Shared admin/UI primitives | `src/components/admin/shared/BookingStatusBadge.tsx`, `src/components/ui/*` (`scroll-area.tsx`, `button.tsx`, `card.tsx`, etc.) |
| Dialog a11y/presence hooks | `src/hooks/useDialogA11y.ts`, `src/hooks/useAnimatedDialog.ts` |
| Domain/data layer (split) | `src/data/*` (`mockDatabase.ts` barrel, `slotEngine.ts`, `defaultConfig.ts`, etc.) |
| i18n | `src/i18n/*`, `src/i18n/translations.ts` |
| Utilities | `src/utils/date.ts`, `src/utils/bookingTransforms.ts`, `src/utils/apiClient.ts`, `src/utils/appPersistence.ts`, GAS template render/loaders in `src/utils/*` |
| Local API server (split) | `server.ts`, `server/{state,auth,validation}.ts`, `server/routes/*` |
| Canonical GAS source & build | `src/utils/gas/*.gs`, `scripts/build-apps-script.ts`, generated `google-apps-script/Code.gs` |

---

## 16. Known gaps and next steps

1. **`aria-live` coverage** — key toasts/errors now announce (`role="status"` / `role="alert"`
   on copy, save, and submit feedback in wizard and admin), but not every confirmation surface
   in the dashboard has been audited.
2. **Press/focus consistency** — primary CTAs, booking actions, tabs, filters, header/modals, wizard actions, confirm dialogs, logs/calendar/booking toolbar controls, and key admin utility buttons now have press feedback and/or `focus-visible` treatment; continue auditing remaining form and utility controls for full consistency.
3. **Token adoption (remaining surfaces)** — app components now prefer `brand-*` token utilities and `text-2xs`/`text-3xs` over arbitrary hex/pixel classes, and `src/index.css` numerics/motion/typeset are tokenized. Remaining hardcoded styling lives mainly in email/HTML template strings (e.g. `src/data/mockDatabase.ts`, `src/utils/emailSignature.ts`, `src/utils/gas/*.gs`/generated GAS, email preview/editor snippets), docs examples, and some layout-specific arbitrary/inline values — extract into named tokens/constants where practical.
4. **Table density** — the desktop booking table now gets full width until `xl` and fits at 1024 px;
   long visitor notes still truncate by design (they open in the detail modal).
5. **Motion polish** — modal exit/entrances and some purposeful feedback micro-interactions are in
   place (e.g. save/copy confirmations and panel reveals); continue extending subtle, feedback-only
   motion where it aids clarity (no decorative motion).
