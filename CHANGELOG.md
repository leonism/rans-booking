# Changelog

All notable progress for **RAnS Booking** (RAnS - Booking Management System) is documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) (adapted) with date-based commit milestones.

## [Unreleased]

### Added
- Admin top-right avatar dropdown menu in navbar with quick links: Profile and Manual (dynamic by active language).
- Dynamic Manual link target by language: EN -> `/docs/MANUAL-en`, ID -> `/docs/id/MANUAL-id`.
- Admin glossary/i18n coverage for remaining hardcoded UI strings (calendar empty states, calendar legend/capacity labels, booking detail labels, email editor/preview labels, timing-setting labels/options, roles & permissions labels/descriptions, pagination labels).

### Changed
- Booking card header (mobile): keep booking ID, copy button, status badge, and overflow menu on one horizontal line with consistent gap; show full booking ID (no truncation).
- Admin tab order: Profile moved before Settings.
- Figma social-preview layer cleanup (design file): prettified light/dark mode screenshot layers and renamed Group 1 layers to reflect actual content.

### Fixed
- Docs locale switch: `/docs/MANUAL-en` opened in EN then switched to ID no longer resolves to `/docs/id/MANUAL-en` (404). Added redirect alias to `/docs/id/MANUAL-id`.
- English (EN) admin UI translations for previously hardcoded strings (e.g. approve action, booking pagination “of/bookings/page”, calendar labels, email subject/recipient labels, timing dropdown values, role/permission labels and descriptions).

## [1.0.0] - 2026 (rolling)

### 2026-03 (recent)
- Added more English translation coverage. (`890b5dc`)
- Fixed documentation broken links. (`fa0138b`)
- Fixed login/session issues. (`1299aa3`)
- Fixed avatar intermittent instability issues. (`a6d031f`)
- Added validation tests. (`e79caa6`)
- Improved documentation link navigation on mobile viewport. (`260e862`)
- Fixed static docs handler redirect loop. (`b68b9a1`)

### Security & Backend Hardening
- Hardened API auth, sessions, and abuse controls (security hardening pass). (`396b9c9`, #3)
- Added/expanded server integration tests for auth config, admin RBAC, Google auth/user CRUD, and more integration cases.
- Added rate-limit and abuse-control coverage.

### Platform / Runtime
- Migrated server runtime from Express 4 to Express 5. (`ab3881e`, #2/#4)
- Added manual Cloudflare Pages production deploy workflow. (`29e27cd`)
- Added Sentry/OTel instrumentation plumbing (`instrument.ts`, server instrumentation).
- Added tokenization for styling files. (`13ab92e`)

### Admin Portal (Buna)
- 8 admin areas: Dashboard, Reservations, Calendar, Reservation Settings, Notifications, Activity Logs, Access & Roles, Profile.
- Booking operations: approve/decline/cancel/complete/no-show, schedule edit, manual booking, booking detail modal, CSV export.
- Calendar operations: month/week/agenda views, capacity/blocked-date handling, calendar sync actions.
- Config management: availability, booking rules, quota, visit purposes, blocked dates, special-event days, content, public copy, email/notification settings.
- Access/RBAC: Google Sign-In admin access, roles/permissions, admin user management, session handling.
- Activity logs: audit trail with filters/export.
- Profile: display name, avatar upload, preferences, language/theme controls.
- Global search, keyboard shortcuts, command palette, and mobile admin navigation.
- Bilingual admin UI (Indonesian/English) and dark mode (admin scope).

### Public Booking
- 4-step public booking wizard with validation and live availability.
- Booking lookup/status flow and visitor self-service actions (cancel/reschedule per policy).
- Confirmation channels and booking ID flow.
- Public content/config-driven copy (organization/contact/location/guidelines).

### Notifications & Integrations
- Email templates and notification events (confirmation/reminder/update/thank-you flows).
- Google Apps Script + Google Sheets backend support.
- Google Calendar sync integration.
- Google Sign-In / OAuth configuration support.
- Webhook/API mode support.

### Data / Storage Modes
- `local` (browser storage) for demo/dev.
- `webhook` (Google Apps Script / Sheets).
- `api` (self-hosted Express + SQLite).

### Docs / Design / DX
- VitePress docs site with bilingual (EN/ID) docs content and sync/build scripts.
- Architecture/data-flow pages and design system documentation.
- README, deployment/operations guides, and manual docs.
- Figma links: design system, adoption kit, workflow board.
- Tests: unit/integration/component/e2e scripts (Vitest/node test/Playwright).

### Notable Fixes (selected)
- Avatar persistence/state consistency fixes across admin profile flows.
- Admin dark-mode/mobile card background and layout fixes.
- Admin navbar/mobile tab menu polish.
- Desktop admin header/tabs layout restoration.
- Docs mobile navigation and minor docs-site issues.
- Double top-border and hover/contrast UI fixes.

## Notes

- Source of truth for detailed behavior: `README.md`, `docs/`, and git history.
- This changelog is a curated progress summary, not an exhaustive commit-by-commit dump.
