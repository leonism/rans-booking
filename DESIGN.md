# Design System — Rans Booking

A practical reference for the Rumah Anak Surga (RAnS) visitor booking interface. It documents
what the product looks like today, so new screens stay consistent with the public wizard and
the admin dashboard without re-deriving decisions from source files.

**Source of truth:** `src/index.css` (tokens), `index.html` (font and body defaults), and the
components under `src/components/`. When this document and the code disagree, the code wins —
then update this file.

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

---

## 3. Brand

- **Name forms:** "Rumah Anak Surga" in navigation and headings; "Rumah Anak Surga Semarang" on
  first mention and in emails; "RAnS" only in compact/internal contexts.
- **Logo:** `public/assets/aistudio/rumahanaksurga_09862866.jpg`. Always rendered inside a white
  or `bg-[#FCE4EC]` tile with `rounded-xl` and `object-contain`; never recoloured, cropped, or
  stretched. Sizes in use: 16 px (inline badge), 20 px (footer), 40 px (modal headers), 64 px
  (login card).
- **Favicon/app icons:** the `android-chrome-*`, `favicon-*`, and `apple-touch-icon` set in
  `public/assets/aistudio/`, wired in `index.html`.
- **External identity:** `0812-2605-7151` (display) → `wa.me/6281226057151` (link);
  `rans@rumahanaksurga.com`.
- **Do not** invent alternate logos, taglines, or English brand names.

---

## 4. Color

### 4.1 Brand tokens

Defined as Tailwind v4 theme variables in `src/index.css`:

```css
@theme {
  --color-brand-primary: #D81B60;
  --color-brand-dark:    #C2185B;
  --color-brand-light:   #FCE4EC;
  --color-brand-soft:    #FFF0F5;
  --color-brand-accent:  #E91E63;
}
```

| Token | Hex | Use | Contrast |
| --- | --- | --- | --- |
| `brand-primary` | `#D81B60` | Primary buttons, active tab, selected date/slot, focus ring base, required asterisk | ≈4.9:1 on white — passes AA for normal text |
| `brand-dark` | `#C2185B` | Hover/pressed states, emphasised links, booking codes | ≈5.9:1 on white |
| `brand-light` | `#FCE4EC` | Icon tiles, soft section backgrounds, sheet header fill | decorative |
| `brand-soft` | `#FFF0F5` | Email template callout backgrounds | decorative |
| `brand-accent` | `#E91E63` | Gradient end stop (`from-[#C2185B] to-[#E91E63]`) only | decorative |

**Current convention:** components use arbitrary values (`bg-[#D81B60]`, `text-[#C2185B]`)
rather than the generated `bg-brand-primary` utilities. Both work. For new code, prefer the
token utilities; when editing an existing file, match the file's local convention instead of
mixing styles in one component.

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

`slate-400` is ≈2.6:1 on white and fails AA for text. Use it for icons and non-essential
decoration; for timestamps and helper text that users must read, use `slate-500` (≈4.8:1).

### 4.3 Semantic status colors

| Meaning | Background / text / border |
| --- | --- |
| Pending / warning | `bg-amber-50 text-amber-700 border-amber-200` (badge) or `bg-amber-50 text-amber-800 border-amber-200` (banner) |
| Approved / success | `bg-emerald-50 text-emerald-700 border-emerald-200` |
| Completed / info | `bg-blue-50 text-blue-700 border-blue-200` |
| Declined / destructive | `bg-slate-100 text-slate-600 border-slate-200` (badge); `bg-red-50 text-red-700 border-red-200` (buttons, errors) |
| Closed / blocked | `bg-slate-200 text-slate-500` |

Status is never communicated by colour alone — every badge carries a text label.

### 4.4 Rules

- One accent hue only. Do not add teal, purple, or indigo as a second brand colour.
- Rose is for **interaction and identity**, not for large page backgrounds.
- Error states use red; warnings use amber. Do not use rose for errors.
- Do not place `brand-primary` text below 12 px on white unless the contrast has been checked
  in context.

---

## 5. Typography

**Family:** Plus Jakarta Sans, weights 400/500/600/700, loaded from Google Fonts in `index.html`
and applied as `font-['Plus_Jakarta_Sans',sans-serif]` on `<body>`. No secondary display face.

| Role | Classes | Notes |
| --- | --- | --- |
| Public hero | `text-2xl sm:text-3xl font-bold tracking-tight text-slate-900` | one per page |
| Admin page title | `text-xl font-bold tracking-tight text-slate-900` | with a 2 px emerald status dot |
| Section / step title | `text-lg font-bold text-slate-900` | public; `text-base` in admin |
| Card title | `text-sm font-bold` / `text-base font-bold` | |
| Body | `text-sm text-slate-600 leading-relaxed` | public |
| Compact body | `text-xs text-slate-600 leading-relaxed` | admin |
| Metadata | `text-[11px] text-slate-500` | |
| Micro label | `text-[10px] uppercase tracking-wider font-semibold text-slate-400/500` | section eyebrows only |
| Label | `text-xs font-semibold text-slate-800` | form labels, always above the field |
| Button | `text-xs font-semibold` / `font-bold` | |
| Code / identifiers | `font-mono` + `text-[#C2185B]` or `text-slate-800` | booking IDs, slots, dates |
| KPI number | `text-2xl font-bold font-mono tabular-nums` | prevents width jitter |

Guidelines:

- Headings use `tracking-tight`; body text uses default tracking.
- Uppercase is reserved for 10 px eyebrows and legend labels. Never uppercase a sentence.
- Use `tabular-nums` for any number that updates (counters, capacity).
- Keep line length comfortable: public copy is constrained to `max-w-xl` / `max-w-lg`.
- Monetary values do not appear in the UI.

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
| `rounded-xl` | 12 px | inputs, buttons, inner panels, admin cards |
| `rounded-2xl` | 16 px | public cards, modals, tab content |
| `rounded-3xl` | 24 px | success card only |
| `rounded-full` | — | badges, pills, stepper dots |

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

- **Bookings**: table at `md` and above (`hidden md:block`), stacked cards below
  (`block md:hidden`). Both must stay in sync when fields change.
- **Dashboard grid**: `grid-cols-1` → `md:grid-cols-2` → `lg:grid-cols-4` for KPIs;
  `lg:grid-cols-2 xl:grid-cols-3` for the bookings + upcoming-visits split.
- **Calendar**: `grid-cols-1 lg:grid-cols-3`, grid spans 2.
- **Tabs**: horizontal scroll on mobile (`overflow-x-auto scrollbar-none`), never wrapped.
- **Date strip**: horizontal scroll, 70 px minimum chips.
- **Forms**: `grid-cols-1 sm:grid-cols-2` for paired fields; never side-by-side below 640 px.

Touch targets should be at least 36 px; primary mobile actions use `py-2` on a full-width
button.

---

## 8. Components

### 8.1 Buttons

| Variant | Classes | Used for |
| --- | --- | --- |
| Primary | `px-4 py-2 text-xs font-bold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl shadow-sm` | save, login, submit |
| Primary (public CTA) | `px-6 py-2.5 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl shadow-sm` | wizard "Lanjutkan" |
| Gradient CTA | `bg-gradient-to-r from-[#C2185B] to-[#E91E63] text-white font-bold shadow-md` | final submit only |
| Secondary | `bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl` | refresh, cancel, detail |
| Outline | `bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-2xs` | calendar links, secondary panel actions |
| Destructive | `bg-red-600 text-white hover:bg-red-700 rounded-lg` | confirm decline |
| Destructive soft | `bg-red-50 text-red-700 border border-red-200 hover:bg-red-100` | decline trigger |
| Success | `bg-emerald-600 text-white hover:bg-emerald-700` | approve on mobile |
| Icon-only | `p-1.5 rounded-lg bg-slate-50 border border-slate-200` | table row actions |
| Link | `text-xs font-semibold text-[#C2185B] hover:underline` | inline navigation |

- Press feedback: `active:scale-95` on mobile-facing buttons.
- Disabled: `disabled:opacity-60 disabled:cursor-not-allowed`.
- Loading: keep the label ("Memverifikasi kunci...", "Memproses Reservasi...") and add
  `w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin`.
- Destructive actions never sit flush against the primary action without `gap-2` and a
  secondary style.

### 8.2 Inputs, selects, textareas

```
w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl
focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]
```

- Admin-context fields use `text-xs`; public fields use `text-sm`.
- Icon leading inputs: `pl-9` with an absolutely positioned 16 px icon at `left-3`.
- Error state: `border-red-500`, message `text-[11px] text-red-500 mt-1`.
- Labels always visible: `block text-xs font-semibold text-slate-800 mb-1`. Placeholders are
  examples, never labels.
- Required marker: `<span className="text-[#D81B60]">*</span>`.
- Helper text: `text-[11px] text-slate-500 mt-1`.
- Time/date/number inputs stay native — no custom pickers.
- Checkboxes: `mt-0.5` inside a `p-3 rounded-xl border border-slate-200 bg-slate-50` row with a
  two-line explanation.

### 8.3 Cards

```
bg-white rounded-2xl border border-slate-200 shadow-2xs
```

Admin panels that repeat use `rounded-xl`. Section headers inside a card sit in
`p-5 border-b border-slate-100` and pair a `text-sm font-bold text-slate-900` title with
`text-[11px] text-slate-500` support text. Avoid nested cards more than one level deep; use
`bg-slate-50 rounded-xl border border-slate-200` for inner blocks.

### 8.4 Status badges

`src/components/admin/shared/BookingStatusBadge.tsx` is the single source.

| Status | Label | Classes |
| --- | --- | --- |
| `pending` | Menunggu Review | `bg-amber-50 text-amber-700 border border-amber-200` |
| `approved` | Disetujui | `bg-emerald-50 text-emerald-700 border border-emerald-200` |
| `completed` | Selesai | `bg-blue-50 text-blue-700 border border-blue-200` |
| `declined` | Ditolak | `bg-slate-100 text-slate-600 border border-slate-200` |

Base: `rounded-full px-2 py-0.5 text-[10px] font-semibold` (sm) or
`px-2.5 py-0.5 text-[10px] font-bold` (md). Add a new status here — never inline badge styles.

### 8.5 Tabs and stepper

**Admin tabs** — `px-3.5 py-2.5 text-xs font-semibold rounded-t-xl border-b-2`:

- active: `border-[#D81B60] text-[#D81B60] bg-rose-50/40`
- inactive: `border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50`
- counts: rose pill for pending, `bg-slate-100 text-slate-600` for totals.

**Public stepper** — 36 px circles on a 2 px track:

- completed: `bg-[#C2185B] text-white ring-2 ring-white`, shows a check
- current: `bg-[#D81B60] text-white ring-4 ring-rose-200 scale-105`
- upcoming: `bg-white border border-slate-300 text-slate-400`
- progress line: `h-0.5 bg-[#D81B60]` with `transition-all duration-300`
- labels hidden below `sm`

### 8.6 Calendar

- Cell: `h-20 p-2 rounded-xl border text-left flex flex-col justify-between`.
- Selected: `border-[#D81B60] bg-rose-50/50 ring-2 ring-[#D81B60]/30`.
- Capacity badge: emerald (available), amber (≥70%), red (full), slate (closed).
- Blocked date marker: a single red dot with a `title`.
- Legend is mandatory and sits under a `border-t`.
- Week starts Sunday (`Min … Sab`).

### 8.7 Modals

```
fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs
flex items-center justify-center p-4
```

Panel: `bg-white rounded-2xl max-w-md|lg|2xl w-full p-6 shadow-xl border border-slate-200`.
Close button top-right (`p-2 text-slate-400 hover:text-slate-600`). Footer actions are
right-aligned with the primary action last.

### 8.8 Feedback

- Inline success/error banners appear **above** the form actions and are dismissible.
- Toasts are inline pills next to the heading, not floating overlays:
  `text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200`.
- Copy actions always confirm in place ("Tersalin!") and reset after 3 seconds.
- Sync errors use amber, not red, because the app can still operate with cached data.

### 8.9 Tables and mobile cards

- Table: `w-full text-left text-xs`, head `bg-slate-50 border-b border-slate-200`, rows
  `divide-y divide-slate-200`, hover `hover:bg-slate-50/80`.
- First column carries the code (mono, rose) and visitor name; the last column is right-aligned
  actions.
- Mobile card mirrors the same information groups: code + status, visitor, schedule/count grid,
  notes, contact shortcuts, actions.
- Never hide a field on mobile that an admin needs to decide — reflow it instead.

### 8.10 Empty states

Centred icon (`w-8 h-8 text-slate-300 mb-2`) plus one sentence in
`text-xs text-slate-400`. Empty states explain what will appear, not that something failed.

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

Motion is quiet and functional. Current values:

| Interaction | Treatment |
| --- | --- |
| Hover on interactive surfaces | `transition-colors`, 150 ms |
| Press | `active:scale-95` |
| Icon tile hover | `group-hover:scale-105` |
| Step transition | fade, 150 ms |
| Modal entry | fade + zoom-in-95, 150 ms |
| Success screen | fade + zoom-in-95, 200 ms |
| Progress track | width transition, 300 ms |
| Loading | `animate-spin` |
| Success celebration | two `animate-bounce` emoji, one delayed |

Rules:

- Never animate layout properties (`width`, `height`, `top`) except the stepper progress bar.
- No parallax, scroll-jacking, or looping background motion.
- Do not animate data tables or list reordering.
- `prefers-reduced-motion` is not handled today — if you add motion, gate it behind
  `motion-safe:` or a media query.

> **Implementation note:** `animate-in fade-in zoom-in-95 duration-150` appears across modals and
> step transitions, but `tailwindcss-animate` is not installed, so those classes currently have
> no effect. Either install `tw-animate-css` (the Tailwind v4 successor) or use the `motion`
> package already listed in `package.json` (currently unused). Until then, treat entry
> animation as a no-op rather than a working pattern.

---

## 11. Accessibility

**Already in place**

- `lang="id"` on `<html>`; meaningful `alt` text on the logo.
- Every input has a visible, associated label.
- Password visibility toggle has an `aria-label`; icon buttons carry `title` tooltips.
- Focus is visible on inputs: `focus:ring-2` plus a border colour change.
- Status uses text + colour, never colour alone.
- Verify states are conveyed in words ("Tersedia", "Penuh", "Tutup").
- Colour contrast for brand text on white passes AA.

**Gaps to close when touching a screen**

- Modals lack `role="dialog"`, `aria-modal`, Escape handling, and a focus trap; background
  content remains reachable.
- No `aria-live` region for save confirmations, copy confirmations, or submission errors.
- Icon-only table buttons rely on `title`/`aria-label` inconsistently — standardise on
  `aria-label`.
- No skip link, and the sticky header does not expose the current page (`aria-current`).
- 10 px text is used widely for labels and metadata; raise to 11–12 px when it carries meaning.
- `slate-400` metadata fails contrast; use `slate-500`.
- Disabled dates/slots are only visually distinct; announce the reason text.
- No reduced-motion support.

Target: WCAG 2.1 AA. Prefer fixing these while editing a component rather than in a separate
sweep.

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
| `pending` | Menunggu Review / filter "Menunggu" |
| `approved` | Disetujui |
| `completed` | Selesai |
| `declined` | Ditolak |
| `cancelled` | not currently rendered |

- **Dates:** display via `formatDisplayDate()` with the configured format (default
  `13 November 2026`). Never show raw ISO dates to visitors.
- **Times:** `10:00 - 11:00 WIB`, always with `WIB` in public copy.
- **Phone:** display `0812-2605-7151`; link `https://wa.me/6281226057151`.
- **Email subjects:** prefix `[Rumah Anak Surga]`, include the booking code, and state the
  status in words.
- **Emojis:** only in the success celebration (✨ 🎉). Nowhere else.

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

| Concern | File |
| --- | --- |
| Brand tokens | `src/index.css` |
| Font, base body classes, metadata | `index.html` |
| App shell, footer, page background | `src/App.tsx` |
| Navigation | `src/components/Navbar.tsx` |
| Public wizard | `src/components/wizard/BookingWizard.tsx` |
| Public modals | `src/components/GuidelinesModal.tsx`, `LocationModal.tsx` |
| Admin shell/tabs/header | `src/components/admin/layout/*` |
| Login screen | `src/components/admin/auth/AdminLoginScreen.tsx` |
| KPI cards | `src/components/admin/dashboard/KpiCards.tsx` |
| Bookings UI | `src/components/admin/bookings/*` |
| Calendar UI | `src/components/admin/calendar/*` |
| Email editor | `src/components/admin/emails/*` |
| Config forms | `src/components/admin/config/*` |
| Sheets integration UI | `src/components/admin/sheets/*` |
| Status badge | `src/components/admin/shared/BookingStatusBadge.tsx` |
| Date formatting | `src/utils/date.ts` |
| Email preview variables | `src/components/admin/utils/emailPreview.ts` |

---

## 16. Known gaps and next steps

1. **Entry animations are inert** — `animate-in` classes have no plugin behind them (see §10).
2. **`cancelled` status is unstyled** — the badge returns `null` and has no filter option,
   although the type and backend accept it.
3. **Modal accessibility** — no dialog semantics, Escape close, or focus trap.
4. **Small-text accessibility** — 10 px labels and `slate-400` metadata need a pass.
5. **No reduced-motion handling.**
6. **Scrollbar utilities** (`scrollbar-none`, `scrollbar-thin`) are referenced but not defined,
   so tab/date strips keep the native scrollbar.
7. **Token adoption** — brand colours are still written as arbitrary hex values in components
   instead of the `brand-*` theme utilities.
