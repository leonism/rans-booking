# Admin UI Patterns — `/buna`

> **Bahasa Indonesia:** Dokumen ini diterjemahkan ke Bahasa Indonesia. Istilah teknis, nama field/API, dan kode tetap dipertahankan.

Canonical UI patterns for RAnS Booking admin surfaces. Use these patterns and existing tokens before creating new component chrome. This doc is implementation guidance, not a parallel design system.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Daftar Isi](#daftar-isi)
- [Tujuan and scope](#tujuan-and-scope)
- [Field pattern](#field-pattern)
  - [Field anatomy](#field-anatomy)
  - [Field tokens and components](#field-tokens-and-components)
  - [Field example](#field-example)
- [Record card pattern](#record-card-pattern)
  - [Record card tiers](#record-card-tiers)
  - [Record card anatomy](#record-card-anatomy)
  - [Record card states](#record-card-states)
- [Adoption checklist](#adoption-checklist)
- [Related files](#related-files)

</details>

## Daftar Isi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Purpose and scope](#purpose-and-scope)
- [Field pattern](#field-pattern)
  - [Anatomy](#field-anatomy)
  - [Tokens and components](#field-tokens-and-components)
  - [Example](#field-example)
- [Record card pattern](#record-card-pattern)
  - [Record card tiers](#record-card-tiers)
  - [Anatomy](#record-card-anatomy)
  - [Record card states](#record-card-states)
- [Adoption checklist](#adoption-checklist)
- [Related files](#related-files)

</details>


## Tujuan and scope

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



**Use this doc when:** building or refactoring admin form fields, config/list cards, mobile record cards, or rich entity cards in `/buna`.

**Goals:**
- Keep labels, hints, errors, and controls consistent across admin tabs.
- Reuse `CONFIG_*` tokens and shared wrappers instead of hand-rolled field/card chrome.
- Make status, actions, loading, and empty states accessible and predictable.

**Out of scope:** public wizard styling (`docs/DESIGN.md` covers brand/public UI), new visual tokens, and one-off layouts that cannot use shared tokens without a clear reason.

## Field pattern

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Use for admin form inputs, selects, textareas, and compact settings controls.

### Field anatomy

**Order:** label row → control → help text → inline error.

| Part | Purpose | Notes |
| --- | --- | --- |
| Label row | Names the field; shows required/optional and hint | Required/optional must be explicit in text, not only HTML `required`. |
| Control | The input/select/textarea users interact with | Use shared `CONFIG_*` classes or `NativeSelect`. |
| Help text | Short guidance or format expectation | Keep it neutral; do not use color alone. |
| Inline error | Field-specific validation/problem | Use `role="status"`; wire `aria-invalid` + `aria-describedby`. |

### Field tokens and components

| Need | Use | Source / note |
| --- | --- | --- |
| Standard field wrapper | `AdminField` | `src/components/admin/shared/AdminField.tsx` — preferred for normal fields. |
| Label | `CONFIG_LABEL_CLASS` | `src/components/admin/config/shared/fieldStyles.ts` |
| Hint icon/tooltip | `InlineInfo` / `LabelHint` | `src/components/admin/config/shared/InlineInfo.tsx` |
| Text input | `CONFIG_INPUT_CLASS` | Default admin input. |
| Dense table/card input | `CONFIG_COMPACT_INPUT_CLASS` | Only for dense layouts; keep 44px touch target where possible. |
| Textarea | `CONFIG_TEXTAREA_*` | Use the appropriate textarea [token](./GLOSSARY.md#token) variant. |
| Select | `NativeSelect` + `CONFIG_SELECT_ALIGN_CLASS` | Prefer over hand-rolled select chrome. |
| Help text | `CONFIG_HELP_CLASS` | Below control. |
| Inline error | `CONFIG_ERROR_CLASS` | `role="status"`, `aria-invalid`, `aria-describedby`. |
| Blocking/action error | `rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70` | Use `role="alert"` for submit/action failures. |

**When to use raw tokens instead of `AdminField`:** custom composite layouts (inline multi-control rows, table cells, or special card editors) where `AdminField`'s structure does not fit. Keep the same anatomy and accessibility wiring.

### Field example

```tsx
<AdminField
  label="Email"
  htmlFor="email"
  hint="Akun Google terdaftar."
  required
  error={errors.email}
>
  <input id="email" type="email" className={CONFIG_INPUT_CLASS} />
</AdminField>
```

## Record card pattern

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Use record cards for admin list items that need a scannable identity, metadata, and actions. Pick the smallest tier that fits the content.

### Record card tiers

| Tier | Use when | Shell token | Typical examples |
| --- | --- | --- | --- |
| **Compact RecordCard** | Simple config/manage records, mobile list rows, few fields/actions | `RECORD_CARD_CLASS` / `RECORD_CARD_EDITING_CLASS` | Config list items, simple settings records |
| **EntityCard** | Rich domain objects with status, grouped details, or multiple actions | `ENTITY_CARD_CLASS` + `ENTITY_CARD_PAD_CLASS` | Booking cards, access/user cards |

Tokens live in `src/components/admin/config/shared/recordCardStyles.ts`.

### Record card anatomy

**Order:** Header → Body → Footer (optional).

| Area | Content | Notes |
| --- | --- | --- |
| Header | Identity, meta/status, actions | Put primary identity first; keep actions visible and labelled. |
| Body | Grouped key-values, schedule/details, notes | Group related fields; keep metadata readable (`slate-500+`). |
| Footer | Primary CTA row | Use only when a card needs a clear primary action area. |

### Record card states

| State | Pattern | Accessibility / UX |
| --- | --- | --- |
| Status | `BookingStatusBadge` / `Badge` | Status must be text + color, never color-only. |
| Editing | `RECORD_CARD_EDITING_CLASS` or equivalent entity editing style | Editing state must be visually obvious. |
| Actions | Icon/text buttons with clear labels | 44px touch targets, visible focus; separate/confirm destructive actions. |
| Empty | `RECORD_EMPTY_BOX_CLASS` for compact; rich dashed/surface empty state for entity lists | Clear copy; explain what is missing and what to do next. |
| Loading | Skeleton matching target shell radius/padding | `aria-hidden="true"`; avoid layout jump. |

## Adoption checklist

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Use this before shipping a new/refactored admin field or record card:

- [ ] **Label:** Visible label, or `sr-only`/`aria-label` for compact controls.
- [ ] **Hint:** Keyboard-focusable where interactive; not color-only.
- [ ] **Required/optional:** Explicit in text.
- [ ] **Errors:** Inline error has `aria-invalid` + `aria-describedby`; submit/action failure uses alert box with `role="alert"`.
- [ ] **Tokens:** Uses `CONFIG_*` / `NativeSelect` tokens; no hand-rolled control chrome when a token fits.
- [ ] **Card shell:** Record card uses compact/entity shell token; editing state visible.
- [ ] **Status:** Text + color; metadata readable (`slate-500+`).
- [ ] **Actions:** 44px touch targets, visible focus, destructive actions confirmed/separated.
- [ ] **Empty/loading:** Match shell shape and provide clear copy; loading skeleton is `aria-hidden="true"`.

## Related files

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- `src/components/admin/shared/AdminField.tsx` — standard field wrapper.
- `src/components/admin/config/shared/fieldStyles.ts` — field/control tokens.
- `src/components/admin/config/shared/InlineInfo.tsx` — hint/info UI.
- `src/components/admin/config/shared/recordCardStyles.ts` — record/entity card shell tokens.
- `src/components/admin/shared/BookingStatusBadge.tsx` — booking status badge.
- `docs/DESIGN.md` — broader design system and accessibility rules.


