# RAnS Booking — Brand Guidelines

> **Bahasa Indonesia:** Dokumen ini diterjemahkan ke Bahasa Indonesia. Istilah teknis, nama field/API, dan kode tetap dipertahankan.

**Document type:** Brand guidelines / visual identity / messaging reference  
**Status:** [Production](./GLOSSARY.md#production) reference for product, marketing, and external partners  
**Last updated:** 2026-12-17  
**Applies to:** RAnS Booking public website, admin portal, email communications, social/marketing collateral, and partner-facing materials.

This document defines how Rumah Anak Surga (RAnS) Semarang should look, sound, and behave across channels. It preserves the established product identity from the codebase and extends it into a practical brand system.

**Sources of truth:** `src/index.css` (tokens), `index.html` (fonts/defaults), `src/components/**` (product UI), and this document. Where brand expression and UI implementation diverge, preserve brand intent and document the implementation decision.

**Assumptions noted:** Logo files exist in `public/assets/img/`, but a full logo pack (horizontal/mono/reversed/clear-space diagram) is not present in the repository. Photography/illustration asset libraries are not defined in code; this guide provides direction and guardrails until a formal asset library is established.

---

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Brand Overview & Positioning](#1-brand-overview--positioning)
  - [1.1 Brand Snapshot](#11-brand-snapshot)
  - [1.2 Mission](#12-mission)
  - [1.3 Core Values](#13-core-values)
  - [1.4 Audience Fit](#14-audience-fit)
  - [1.5 Brand Personality Spectrum](#15-brand-personality-spectrum)
  - [1.6 Positioning Statement](#16-positioning-statement)
- [2. Logo & Visual Marks](#2-logo--visual-marks)
  - [2.1 Logo Assets (Current)](#21-logo-assets-current)
  - [2.2 Logo Usage Rules](#22-logo-usage-rules)
  - [2.3 Name Usage](#23-name-usage)
  - [2.4 Logo Don'ts](#24-logo-donts)
- [3. Color Identity](#3-color-identity)
  - [3.1 Color Philosophy](#31-color-philosophy)
  - [3.2 Brand Palette Roles](#32-brand-palette-roles)
  - [3.3 Neutral Palette](#33-neutral-palette)
  - [3.4 Semantic / Status Colors](#34-semantic--status-colors)
  - [3.5 Color Do / Don't](#35-color-do--dont)
- [4. Typography & Editorial Hierarchy](#4-typography--editorial-hierarchy)
  - [4.1 Typography Philosophy](#41-typography-philosophy)
  - [4.2 Font Roles](#42-font-roles)
  - [4.3 Hierarchy Rules](#43-hierarchy-rules)
  - [4.4 Editorial & Readability Rules](#44-editorial--readability-rules)
- [5. Voice & Tone Guidelines](#5-voice--tone-guidelines)
  - [5.1 Voice Pillars](#51-voice-pillars)
  - [5.2 Tone by Context](#52-tone-by-context)
  - [5.3 Word Choice Do / Don't](#53-word-choice-do--dont)
  - [5.4 Writing Rules](#54-writing-rules)
- [6. Imagery, Iconography & Visual Direction](#6-imagery-iconography--visual-direction)
  - [6.1 Photography Direction](#61-photography-direction)
  - [6.2 Illustration Direction](#62-illustration-direction)
  - [6.3 Iconography](#63-iconography)
  - [6.4 Visual Motifs & Layout Direction](#64-visual-motifs--layout-direction)
  - [6.5 Off-Brand Visual Examples to Avoid](#65-off-brand-visual-examples-to-avoid)
- [7. Application & Governance](#7-application--governance)
  - [7.1 Applying the Guidelines](#71-applying-the-guidelines)
  - [7.2 Quick Review Checklist](#72-quick-review-checklist)
  - [7.3 Governance & Update Process](#73-governance--update-process)
  - [7.4 Versioning](#74-versioning)
- [8. Technical Appendix: Design System Reference](#8-technical-appendix-design-system-reference)
  - [8.1 Core Token Reference](#81-core-token-reference)
  - [8.2 Implementation Rules (Summary)](#82-implementation-rules-summary)
  - [8.3 Key Files](#83-key-files)
  - [8.4 Technical Changelog (from prior design-system upgrade)](#84-technical-changelog-from-prior-design-system-upgrade)

</details>


---

## 1. Brand Overview & Positioning

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 1.1 Brand Snapshot

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Field | Definition |
| --- | --- |
| **Brand** | Rumah Anak Surga (RAnS) Semarang |
| **Product** | RAnS Booking — visitor booking and admin operations system |
| **Category** | Social care / nonprofit operations / visitor experience |
| **Primary promise** | Make visiting Rumah Anak Surga simple, respectful, and well-coordinated without disturbing the children's routine. |
| **Brand personality** | Warm, calm, respectful, competent. |
| **Brand posture** | Institutional, not promotional. Trustworthy, not flashy. |
| **Confirmed contacts** | WhatsApp `0812-2605-7151` (`wa.me/6281226057151`); email `rans@rumahanaksurga.com`. Use only confirmed channels/assets. |

```mermaid
mindmap
  root((RAnS Brand))
    Mission
      Dignity
      Clarity
      Caregiver support
    Voice
      Warm
      Calm
      Respectful
      Competent
    Visual
      Soft pink accents
      Clean neutrals
      Readable typography
      Trustworthy UI
    Application
      Public booking
      Admin operations
      Email communications
      WhatsApp messaging
```

### 1.2 Mission

[↑ Kembali ke Daftar Isi](#daftar-isi)

Enable families, communities, and donors to schedule visits with dignity and clarity, while giving caregivers/admins reliable tools to manage capacity, communication, and daily operations.

### 1.3 Core Values

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Value | What it means | How it shows up |
| --- | --- | --- |
| **Care** | The children's routine and wellbeing come first. | Scheduling rules, capacity limits, rest windows, and clear visit guidance are visible and enforced. |
| **Clarity** | People should always know what to do next. | One primary action per screen, plain labels, specific error messages, visible status. |
| **Trust** | The system must be honest and dependable. | Confirmed saves name the destination; status is explicit; no false success states. |
| **Respect** | Visitors, caregivers, and children deserve dignified communication. | Formal-warm Indonesian ("Anda"), calm visuals, no sensational fundraising tone. |
| **Stewardship** | Operational resources are limited and valuable. | Admin tools favor efficiency, auditability, and low-friction workflows. |

### 1.4 Audience Fit

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Audience | Needs | Brand response |
| --- | --- | --- |
| **Visitors / families / communities / donors** | Easy booking, clear schedule, confidence that visit is accepted/managed. | Airy layout, simple 4-step flow, clear confirmation, supportive language. |
| **Pengurus / Buna / admins** | Fast review, capacity visibility, safe control, low training burden. | Compact but readable admin UI, clear status/actions, [RBAC](./GLOSSARY.md#rbac-role-based-access-control), audit trail. |
| **Partners / external stakeholders** | Credible, consistent representation of RAnS. | Restrained visual identity, consistent naming, formal-warm voice, no off-brand embellishment. |

### 1.5 Brand Personality Spectrum

[↑ Kembali ke Daftar Isi](#daftar-isi)

| We are | We are not |
| --- | --- |
| Warm and human | Cute, childish, or sentimentalized |
| Calm and composed | Loud, urgent, or hype-driven |
| Competent and organized | Corporate-cold or bureaucratic |
| Respectful and dignified | Salesy, pity-based, or exploitative |
| Clear and practical | Vague, decorative, or jargon-heavy |

### 1.6 Positioning Statement

[↑ Kembali ke Daftar Isi](#daftar-isi)

For visitors and caregivers at Rumah Anak Surga Semarang, **RAnS Booking** is the trusted visit coordination system that makes scheduling respectful and operations reliable, because it combines clear communication, thoughtful constraints, and calm, dependable design.

---

## 2. Logo & Visual Marks

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 2.1 Logo Assets (Current)

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Asset | Path | Use |
| --- | --- | --- |
| Primary logo image | `public/assets/img/rumahanaksurga_09862866.png` | Navbar, footer, login, modal headers, brand surfaces. |
| App/favicons | `public/assets/img/android-chrome-*`, `favicon-*`, `apple-touch-icon*` | Browser/app identity. |

**Assumption:** A full logo system (horizontal lockup, monochrome, reversed, vector master, clear-space diagram) is not in the repo. Until provided, use the existing logo asset consistently and avoid recreating it.

### 2.2 Logo Usage Rules

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Rule | Specification |
| --- | --- |
| **Background** | Place logo on white or `brand-soft`/light neutral tile. Ensure sufficient contrast and no visual noise behind it. |
| **Container** | Prefer a white or `bg-brand-light` tile with rounded corners (`rounded-xl` equivalent) and `object-contain`. |
| **Proportion** | Never stretch, compress, rotate, skew, or crop the logo. |
| **Color** | Never recolor, tint arbitrarily, add gradients, or apply drop shadows to the logo mark. |
| **Size** | Use established sizes as baseline: 16px inline badge, 20px footer, 40px modal header, 64px login card. For marketing, scale proportionally; minimum digital height 24px only when logo remains recognizable, otherwise use 32px+. |
| **Clear space** | Maintain clear space at least equal to the height of the logo's most prominent inner element on all sides. *Assumption: no formal clear-space spec in asset pack; use generous padding.* |
| **Placement** | Keep logo aligned to a clean grid edge/corner; avoid floating in visually busy areas. |

### 2.3 Name Usage

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Form | When to use | Example |
| --- | --- | --- |
| **Rumah Anak Surga** | Navigation, headings, short UI references | "Portal Rumah Anak Surga" |
| **Rumah Anak Surga Semarang** | First mention, formal communication, emails, external docs | "Reservasi kunjungan Rumah Anak Surga Semarang" |
| **RAnS** | Compact/internal contexts only | "RAnS Booking", internal code/docs |

**Do not** invent alternate logos, taglines, or English brand names.

### 2.4 Logo Don'ts

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Don't | Why |
| --- | --- |
| Don't recolor the logo to match arbitrary UI colors. | Breaks brand recognition. |
| Don't place logo on busy photos without a solid/soft overlay tile. | Reduces legibility. |
| Don't add glow, shadow, bevel, outline, or animation effects. | Adds noise and cheapens trust. |
| Don't stretch or crop to fit a layout. | Distorts identity. |
| Don't lock up the logo next to unrelated partner logos without clear spacing. | Creates implied endorsement/confusion. |
| Don't use low-resolution screenshots of the logo. | Looks unprofessional. |

---

## 3. Color Identity

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 3.1 Color Philosophy

[↑ Kembali ke Daftar Isi](#daftar-isi)

RAnS uses **one rose accent family**, **calm slate neutrals**, and **functional semantic colors**. Color should communicate identity, state, and hierarchy — not decoration.

### 3.2 Brand Palette Roles

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Role | [Token](./GLOSSARY.md#token) / Hex | Use | Do | Don't |
| --- | --- | --- | --- | --- |
| **Primary Rose** | `brand-primary` `#BD428D` | Primary actions, active states, key identity accents, focus base. | Use for the main CTA and active selection. | Don't use as large background fills. |
| **Deep Rose** | `brand-dark` `#AA428D` | Hover/pressed, emphasized links, important IDs. | Use for interactive emphasis. | Don't use for error states. |
| **Darker Rose** | `brand-darker` `#A01349` | Deeper pressed/hover accent where needed. | Use sparingly for strong accent contrast. | Don't introduce as a new default button color. |
| **Rose Tint** | `brand-light` `#FCE4EC` | Soft surfaces, icon tiles, selected backgrounds. | Use for gentle emphasis. | Don't place low-contrast text on it without checking. |
| **Rose Soft** | `brand-soft` `#FFF0F5` | Very subtle callouts/backgrounds. | Use for quiet brand warmth. | Don't use as primary text color. |
| **Rose Accent** | `brand-accent` `#E91E63` | Gradient [endpoint](./GLOSSARY.md#endpoint) for approved CTA/success moments only. | Use only in approved gradient CTA/success badge. | Don't use as general UI accent. |

### 3.3 Neutral Palette

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Role | Value / Tailwind | Use |
| --- | --- | --- |
| Canvas | `slate-50` | App/page background. |
| Surface | `white` | Cards, panels, inputs. |
| Subtle fill | `slate-100` | Muted backgrounds, dividers. |
| Border | `slate-200` | Default borders/dividers. |
| Secondary text | `slate-600/700` | Body/supporting text. |
| Metadata text | `slate-500` | Readable metadata/help text (AA on white). |
| Primary text | `slate-900` | Headings, primary values. |

**Accessibility rule:** `slate-400` is not for readable text on white (~2.6:1). Use `slate-500` or darker for anything users must read.

### 3.4 Semantic / Status Colors

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Status | Meaning | Visual treatment | Rule |
| --- | --- | --- | --- |
| Success / Approved | Positive completion/approval | Emerald tint bg + emerald text + border/ring | Always include text label. |
| Warning / Pending | Needs attention/waiting | Amber tint bg + amber text | Never use amber alone. |
| Danger / Cancelled / Error | Destructive/error/cancelled | Red tint bg + red text | Use for real errors/destructive states, not brand accent. |
| Info / Completed / Neutral info | Informational | Blue tint for completed/info; slate for declined/muted | Keep semantic meaning consistent. |

### 3.5 Color Do / Don't

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Do | Don't |
| --- | --- |
| Use rose for interaction and identity. | Use rose for every background or large content area. |
| Pair status color with text labels. | Communicate status by color alone. |
| Keep neutrals calm and dominant. | Add teal, purple, indigo, or random accent palettes. |
| Check contrast for text and interactive controls. | Use light gray text on white for important content. |
| Use gradients only for approved primary CTA/success moments and a deck's cover or closing slide. | Add decorative gradients to cards, headers, or backgrounds. |

---

## 4. Typography & Editorial Hierarchy

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 4.1 Typography Philosophy

[↑ Kembali ke Daftar Isi](#daftar-isi)

Typography should feel **clear, modern, warm, and trustworthy**. Headlines carry structure; body copy carries clarity; monospace carries operational precision.

### 4.2 Font Roles

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Role | Font | Use | Notes |
| --- | --- | --- | --- |
| **Primary UI / Body** | Instrument Sans | Body copy, UI labels, buttons, tables, admin interfaces. | Default body family. |
| **Heading / Brand Heading** | Plus Jakarta Sans | H1–H6, section titles, key branded headings. | Confident, friendly, structured. |
| **Display / Editorial Accent** | Instrument Serif | Rare editorial/display moments. | Use sparingly; never fake bold (400 only). |
| **Operational Mono** | JetBrains Mono | Booking IDs, codes, dates, times, counts, tabular data. | Use `tabular-nums` for changing numbers. |

### 4.3 Hierarchy Rules

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Element | Style direction | Usage rule |
| --- | --- | --- |
| Page title (H1) | Jakarta, bold, tight leading | One clear page purpose. |
| Section title (H2/H3) | Jakarta, bold/semibold | Break content into scannable blocks. |
| Body | Instrument Sans, regular/medium, relaxed line height | Default reading text. |
| Metadata/caption | Instrument Sans, small, slate-500 | Secondary info only; keep readable. |
| Micro label | Small uppercase, tracked | Only for short labels/legends; never sentences. |
| IDs/codes/metrics | JetBrains Mono, tabular nums | Operational precision; easy scanning/copying. |

### 4.4 Editorial & Readability Rules

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Rule | Do | Don't |
| --- | --- | --- |
| **Line length** | Keep long-form copy around 60–75ch / `max-w-prose`. | Let paragraphs span full wide desktop screens. |
| **Alignment** | Left-align most content; center only short hero/empty/success moments. | Center long paragraphs or dense forms. |
| **Emphasis** | Use size, weight, spacing, and color contrast. | Use all caps, excessive bold, or decorative underline. |
| **Numbers** | Use tabular numerals for data/counts/times. | Let dashboard numbers jump widths. |
| **Hierarchy** | One primary heading, clear subheads, concise supporting copy. | Stack multiple competing headline styles. |

---

## 5. Voice & Tone Guidelines

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 5.1 Voice Pillars

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Pillar | Description | Sounds like | Does not sound like |
| --- | --- | --- | --- |
| **Warm** | Human and caring, appropriate for a children's home. | "Terima kasih, kami akan meninjau permintaan kunjungan Anda." | "Request received." |
| **Clear** | Direct, specific, easy to act on. | "Pilih jam kunjungan yang tersedia." | "Invalid selection." |
| **Respectful** | Formal and dignified, never casual or patronizing. | "Mohon masukkan nomor WhatsApp yang valid." | "Nomor WA kamu salah nih." |
| **Competent** | Calmly reliable and operationally precise. | "Konfigurasi tersimpan ke Google Spreadsheet." | "Saved!" with no context. |

### 5.2 Tone by Context

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Context | Tone | Guidance | Example |
| --- | --- | --- | --- |
| **Marketing / public info** | Warm, inviting, clear | Emphasize welcome, clarity, and care. Avoid fundraising pressure. | "Jadwalkan kunjungan dengan mudah dan hormati rutinitas anak-anak." |
| **Product UI / forms** | Clear, calm, instructive | Use concrete verbs and visible labels. | "Simpan", "Pilih tanggal kunjungan". |
| **Success states** | Reassuring, specific | Confirm what happened and what to do next. | "Reservasi berhasil dikirim. Simpan [Booking ID](./GLOSSARY.md#booking-id) dan Kode Konfirmasi Anda." |
| **Error / support states** | Calm, actionable, non-blaming | Say what went wrong and how to fix it. | "Koneksi gagal. Periksa URL [webhook](./GLOSSARY.md#webhook) dan coba lagi." |
| **Admin operations** | Terse, precise, operational | Prioritize speed and clarity. | "Tandai Selesai Hadir", "Buka Kembali Tanggal". |

### 5.3 Word Choice Do / Don't

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Do | Don't |
| --- | --- |
| Use "Anda". | Use "kamu", "kalian", or slang. |
| Use concrete verbs: Simpan, Kirim, Batalkan, Jadwalkan Ulang. | Use generic verbs: Submit, OK, Proceed. |
| Use domain nouns: reservasi, kunjungan, pengurus, pengasuh, balita. | Use generic app jargon: user, record, entry. |
| Explain next step in errors. | Show "Terjadi kesalahan" alone. |
| Use Indonesian as primary UI language; include English only where helpful. | Mix languages randomly in the same sentence. |

### 5.4 Writing Rules

[↑ Kembali ke Daftar Isi](#daftar-isi)

- **Button labels:** <= 4 words when possible.
- **Helper text:** <= 2 lines.
- **Status labels:** use canonical status vocabulary (`Menunggu`, `Disetujui`, `Selesai`, `Ditolak`, `Dibatalkan`, `Tidak Hadir`).
- **Dates/times:** human-readable, localized display; never raw ISO to end users.
- **Emojis:** only static, rare, approved use in success celebration; never in admin, errors, or formal communications.

---

## 6. Imagery, Iconography & Visual Direction

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 6.1 Photography Direction

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Intended style:** authentic, warm, respectful, natural light, calm environments, real moments of care and community.  
**Assumption:** No formal photo library is defined in the repo; apply these rules when selecting/producing assets.

| Do | Don't |
| --- | --- |
| Use natural, warm, respectful imagery. | Use staged stock photos that feel generic or corporate. |
| Prioritize dignity and privacy of children/caregivers. | Use exploitative, pity-driven, or sensational imagery. |
| Keep compositions calm with breathing room. | Use cluttered, high-contrast, chaotic visuals. |
| Use soft overlays/tiles for text legibility. | Place text directly over busy image areas. |

### 6.2 Illustration Direction

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Rule | Guidance |
| --- | --- |
| **Default** | Minimal or none in product UI. The system favors clarity over decoration. |
| **If used** | Simple, warm, geometric/hand-touched but restrained; limited palette aligned to brand neutrals + rose accent. |
| **Avoid** | Childish mascots, cartoon overload, heavy 3D, trendy abstract blobs. |

### 6.3 Iconography

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Rule | Guidance |
| --- | --- |
| **Style** | Simple line icons (Lucide style in product), consistent stroke/size, clear meaning. |
| **Usage** | Support labels; do not replace critical labels with icons alone. |
| **Color** | Slate for neutral, rose for active/brand, semantic colors only for status. |
| **Accessibility** | Decorative icons `aria-hidden`; icon-only actions need accessible labels. |

### 6.4 Visual Motifs & Layout Direction

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Motif | Expression |
| --- | --- |
| **Calm surfaces** | White cards, slate borders, subtle shadows. |
| **Warm accent** | Rose used sparingly for action and identity. |
| **Operational clarity** | Structured grids, visible labels, status chips, tabular data. |
| **Respectful restraint** | No visual noise, no heavy gradients, no aggressive motion. |

### 6.5 Off-Brand Visual Examples to Avoid

[↑ Kembali ke Daftar Isi](#daftar-isi)

- Neon/multi-color gradient backgrounds.
- Glassmorphism-heavy cards with low readability.
- Overly playful illustrations for a sensitive care context.
- Dark patterns, urgency countdowns, or sales-banner aesthetics.
- Dense dashboards with no hierarchy or unreadable gray text.

---

## 7. Application & Governance

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 7.1 Applying the Guidelines

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Channel | Key rules |
| --- | --- |
| **Public product UI** | Airy layout, one primary action, warm-clear copy, accessible contrast, no decorative noise. |
| **Admin product UI** | Compact but readable, operational clarity, status text+color, truthful save feedback. |
| **Email** | Use RAnS name properly, clear subject/action, accessible HTML, and brand-consistent tone. Follow approved templates/tokens in `docs/EMAIL.md`. |
| **WhatsApp/messaging** | Use confirmed contact channel; keep messages formal-warm, clear, and respectful. Include booking reference when relevant; avoid casual slang. |
| **Marketing/social** | Respectful imagery, clear value, restrained rose/slate palette, no pity/sales pressure. |
| **Docs/presentations** | Use brand typography hierarchy, clear tables, concrete examples, and neutral backgrounds. |
| **Slide decks** | 16:9 at 1920×1080, one idea per slide, left-aligned body at 60–75ch. Screenshots go full-bleed or in a 1280×720 [slot](./GLOSSARY.md#slot); product screenshots keep their own backdrop rather than being cut out. Covers and closing slides may use one two-stop brand gradient (`brand-primary` → `brand-dark`); every other background stays flat, and section breaks use solid `slate-900` with a single oversized section numeral. Name the deck sections in slide rows so presenter view can jump between them. |
| **External partners** | Share logo as-is, follow name usage, avoid recoloring or unofficial taglines. |

### 7.2 Quick Review Checklist

[↑ Kembali ke Daftar Isi](#daftar-isi)

Before publishing any asset or UI:

- [ ] Does it feel warm, calm, respectful, and competent?
- [ ] Is there one clear primary action/message?
- [ ] Are colors token-aligned and accessible?
- [ ] Is text readable (contrast, size, line length)?
- [ ] Is status/meaning clear without color alone?
- [ ] Is copy in formal-warm Indonesian where appropriate?
- [ ] Are logos used correctly and unmodified?
- [ ] Does it avoid visual noise, hype, or off-brand decoration?

### 7.3 Governance & Update Process

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Change | Owner | Process |
| --- | --- | --- |
| **Token/visual rule** | Design/frontend maintainer | Update `src/index.css` or component, then update this doc in same change. |
| **Voice/copy rule** | Product/content maintainer | Update this doc and relevant i18n/copy patterns. |
| **New logo/asset** | Brand owner | Add asset pack with usage specs; update Section 2. |
| **New component/pattern** | [Frontend](./GLOSSARY.md#frontend) maintainer | Follow design system contracts; document in Technical Appendix or linked doc. |
| **External partner request** | Project maintainer | Provide approved assets and this guide; require review for major campaigns. |

### 7.4 Versioning

[↑ Kembali ke Daftar Isi](#daftar-isi)

- Brand guideline updates should be recorded in git history.
- Major visual/voice changes should include a short changelog entry in PR description or this doc.
- For product implementation details, `src/index.css` and component code remain the execution source of truth.

---

## 8. Technical Appendix: Design System Reference

[↑ Kembali ke Daftar Isi](#daftar-isi)

This appendix preserves the implementation-facing reference for engineers. It is intentionally concise; for exhaustive component/state recipes, see the codebase files below.

### 8.1 Core Token Reference

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Token group | Source | Key values |
| --- | --- | --- |
| Brand colors | `src/index.css @theme` | `brand-primary #BD428D`, `brand-dark #AA428D`, `brand-darker #A01349`, `brand-light #FCE4EC`, `brand-soft #FFF0F5`, `brand-accent #E91E63` |
| Chart/status palette | `@theme` | `chart-primary/approved/completed/declined/cancelled/accent/muted` (dashboard + status visualization colors) |
| Fonts | `@theme`, `index.html` | `--font-sans` Instrument Sans, `--font-jakarta` Plus Jakarta Sans (headings), `--font-display` Instrument Serif (400 only), `--font-mono` JetBrains Mono |
| Type scale | `@theme` | Tailwind small-line-height overrides (`text-xs/sm/base`); custom sizes `text-2xs/3xs` + fixed `text-10/11/12/13/14/15/16/17/20` |
| Tracking | `@theme` | `--tracking-label: 0.04em`, `--tracking-caps: 0.08em` |
| Radii | `@theme` | `--radius-card: 1.25rem`, `--radius-panel: 0.875rem` |
| Layout/size | `@theme` | `--size-icon-whatsapp`, `--size-stepper-track-*`, `--size-date-chip-min`, `--size-col-action`, `--size-booking-name-max`, `--size-booking-org-max`, `--size-pagination-min`, `--size-modal-max-h`, `--size-editor-min-h/h`, `--size-preview-h`, `--size-drawer-max-h`, `--size-panel-scroll-h`, `--size-bookings-panel-h`, `--size-tooltip-max/lg-max`, `--size-tap-target`, `--size-hero-mobile`, `--space-fab-offset` |
| Elevation | `@theme` | `shadow-surface`, `shadow-surface-hover`, `shadow-card`, `shadow-elevated`, `shadow-navbar`, `shadow-bottom-nav`, `shadow-fab`, `shadow-fab-hover`, `shadow-fab-dock`, `shadow-tab-indicator` |
| Motion | `@theme` | Easing `--ease-expo*`, `--ease-ripple*`, `--ease-linear-*`; durations `120/150/180/200/220/1800`; opacity/distance/scale primitives; keyframes/animations `enter*`, `calendar-*`, `rise-in`, `pop*`, `fade*`, `exit*`, `toast-*`, `whatsapp-ripple` |
| Z / interaction primitives | `@theme` | `--z-above/above-2/menu/toast`, `--outline-offset-tight`, `--scale-press/press-sm/press-xs/lift`, `--delay-0..3` |
| Dark theme tokens | `.dark` in `src/index.css` | `--app-bg/deep/surface/surface-muted/surface-elevated/surface-hover`, `--app-text/secondary/muted`, `--app-border/subtle/strong`, `--app-accent/accent-hover/accent-soft/accent-tint/accent-ring`, status soft tints (`--app-success/warning/danger/info-soft`), typeset overrides |
| Dark element mapping | `src/index.css` dark section | Maps Tailwind slate/white/status/brand utility classes to dark tokens; responsive `md/lg/sm/xl:bg-white*` fallbacks; dark shadows |
| Docs nav/control tokens | `src/index.css` `:root`/`.dark` + `docs/.vitepress/theme/custom.css` | `--rans-control-hover-bg`, `--rans-control-hover-border` for docs nav button hover states (light/dark) |
| Typeset | `:root` + `.typeset*` components | `--typeset-*` font/size/leading/flow/radius/color/spacing/heading/inline/list/code/table/media tokens; presets `typeset-article/compact/chat/large`; mobile scale at `48rem` |
| Custom variants/utilities | `src/index.css` | `@custom-variant dark/ipad-*-portrait`; utilities `scrollbar-none/thin`, `text-2xs/3xs`, `font-jakarta`, `bottom-safe-fab`, `pb-safe-modal`, `pb-safe-dialog` |

### 8.2 Implementation Rules (Summary)

[↑ Kembali ke Daftar Isi](#daftar-isi)

- Use Tailwind v4 theme tokens; avoid arbitrary recurring values.
- One primary action per view; destructive actions separated and confirmed.
- Status is never color-only; readable metadata uses `slate-500+`.
- Touch targets >= 44px on touch surfaces.
- Respect `prefers-reduced-motion: reduce`.
- Use `useDialogA11y`/`useAnimatedDialog` for dialogs.
- Micro-interactions: transform/opacity only (no layout-shift motion). Reuse existing tokens/keyframes (`animate-fade/pop/toast-enter`, duration/ease tokens). Buttons/controls: 100ms hover/press feedback; tab indicators slide 150ms ease-out; tab content uses subtle fade on switch. Disable non-essential motion under `prefers-reduced-motion`.

### 8.3 Key Files

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Concern | File |
| --- | --- |
| Tokens/base/motion/typeset | `src/index.css` |
| Font loading | `index.html` |
| UI primitives | `src/components/ui/*` |
| Booking status | `src/components/admin/shared/BookingStatusBadge.tsx` |
| Admin shell | `src/components/admin/AdminDashboard.tsx`, `layout/*` |
| Public wizard | `src/components/wizard/*` |
| Date/format utils | `src/utils/date.ts` |
| Email templates/branding | `docs/EMAIL.md` |

### 8.4 Technical Changelog (from prior design-system upgrade)

[↑ Kembali ke Daftar Isi](#daftar-isi)

- 2026-04-12: Upgraded design system into structured token/component contract; preserved RAnS brand identity.
- 2026-04-12: Reframed this document as Brand Guidelines with brand positioning, logo rules, voice/tone, imagery direction, application governance, and technical appendix.
- 2026-11-29: Added confirmed contact identity, WhatsApp messaging channel guidance, and email template reference from existing project docs.
- 2026-12-01: Limited the brand gradient to approved primary CTA/success moments and a deck's cover or closing slide; added the slide-deck row to §7.1.
- 2026-12-02: Tokenized recurring hardcoded styling (text-10/11, bookings panel height, card hover shadow, tracking label/caps) into `src/index.css`; formatted special-event/admin schedule dates with configured display format.
- 2026-12-16: Synced §8.1 token reference with current `src/index.css` (chart palette, full type scale, size/z/scale/delay tokens, motion primitives, dark-theme tokens/mapping, typeset token groups, custom variants/utilities).
- 2026-12-16: Documented micro-interaction rules (transform/opacity only, reduced-motion safe). Admin/Docs: tab indicator hover-follow slide (`Tabs` `followHover`), tab-content fade, button hover/press feedback, table-row hover transition, dialog pop/fade, toast enter, docs sidebar/copy/anchor/page-fade transitions.
- 2026-12-17: Tokenized docs nav control hover colors (`--rans-control-hover-bg/border`) in `src/index.css` and `docs/.vitepress/theme/custom.css`; removed hardcoded nav-toggle hex values from docs theme.

---
