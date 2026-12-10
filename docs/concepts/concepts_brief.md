# AI-assisted booking via MCP (public, no browser)

* **Author:** TBD
* **Date:** 2026-12-05

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Overview](#overview)
- [Problem statement and why](#problem-statement-and-why)
- [Anchored hypothesis (from drill)](#anchored-hypothesis-from-drill)
- [Analysis (stress-tested)](#analysis-stress-tested)
  - [1. Public wizard](#1-public-wizard)
  - [2. /api routes (local Express)](#2-api-routes-local-express)
  - [3. Apps Script webhook](#3-apps-script-webhook)
  - [4. Booking status, calendar, email side effects](#4-booking-status-calendar-email-side-effects)
  - [5. Audit logging](#5-audit-logging)
- [Goals vs. Non-Goals](#goals-vs-non-goals)
- [Alternatives Weighed](#alternatives-weighed)
- [Key Decisions & Staging for Next Steps](#key-decisions-staging-for-next-steps)
- [Suggested next step](#suggested-next-step)

</details>

## Overview

RAnS Booking lets visitors book a visit through a 4-step public wizard. The requested feature is a machine-callable MCP server that lets a personal AI assistant (for example ChatGPT, Claude, or Gemini, used by a logged-in person) look up availability and complete booking self-service on that person's behalf without opening the RAnS wizard. The first version covers the full self-service flow: read public config/availability, create a booking, look up a booking, cancel it, and reschedule it.

This brief is a stress-tested concept, not an approved design. It captures the current working hypothesis and the main risks to resolve before drafting.

## Problem statement and why

- **Problem:** a person who is already talking to an AI assistant cannot ask that assistant to book a RAnS visit directly. They must leave the chat and complete the web wizard.
- **Who benefits:** visitors who use personal AI assistants and prefer to hand over form-filling details in chat.
- **Current workaround:** open `/`, read rules, pick a [slot](../GLOSSARY.md#slot), fill the wizard, pass bot checks, submit, then save the booking ID and confirmation code.
- **Why current workaround is not enough for this request:** it requires browser interaction with the wizard, which the requested flow explicitly avoids.
- **Success measure (to define before build):** an assistant can complete a booking with the same validation outcomes as the public flow, with no higher rate of invalid/spam bookings than the public form and with clear audit records.

## Anchored hypothesis (from drill)

- Build a public MCP server (no API key) that exposes tools for availability lookup and full booking self-service: create, lookup, cancel, reschedule.
- Hosting recommendation: run the MCP server on a Cloudflare Worker (or similar small service) that proxies to the existing Google [Apps Script](../GLOSSARY.md#apps-script-gas) [webhook](../GLOSSARY.md#webhook) / booking logic. Do not make the in-memory local Express server the [production](../GLOSSARY.md#production) path. Do not run MCP inside GAS.
- "Actual person" proof: same trust model as today's public form. No email/phone ownership verification. Zero browser interaction required.
- Consent: the agent must pass an explicit consent signal and the current consent version, but there is no human click on a RAnS page.
- Abuse control: browser botCheck (honeypot + elapsedMs + browser clientId) is not enough for agents; replace with agent-safe controls (strict rate limits, payload limits, server-issued challenge/nonce or equivalent, idempotency).
- Audit: agent actions must be distinguishable from normal public/browser actions.

## Analysis (stress-tested)

### 1. Public wizard

- **Current behavior:** `useBookingWizard` collects identity, schedule, purpose, donation notes, and consent; it blocks submit until required fields and consent are valid. It sends `botCheck` (`website` honeypot + `elapsedMs`) and relies on `callWebhook` to attach a browser `clientId`.
- **Risk:** an MCP path bypasses the wizard, so it also bypasses the UX that shows visit rules, location, consent text, and field-level guidance. "Same as public form" is not the same as "same as public form experience."
- **Stress test:** if the assistant misreads or hallucinates slot availability, the user may think a booking is confirmed when it is not. The tool result must return the same concrete errors and confirmation data the wizard shows.
- **Missing decision:** how the agent receives the exact consent text/version and proves it was shown to the user. A boolean alone is weak evidence.

### 2. /api routes (local Express)

- **Current behavior:** `POST /api/bookings` enforces IP/email/global rate limits, validates with `validateNewBooking` (including botCheck), stores in memory, logs `BOOKING_CREATE` with actor `Public`, and returns the booking. Public read routes expose [sanitized](../GLOSSARY.md#sanitized-data) config/slots/calendar/bookings.
- **Risk:** local Express is in-memory and not durable; using it as production MCP [backend](../GLOSSARY.md#backend) would lose data on restart and diverge from GAS behavior.
- **Stress test:** full self-service by agent means lookup/cancel/reschedule routes must exist with the same ID+confirmation-code checks as public self-service. Current local public routes do not expose those self-service actions; GAS does. This is a parity gap.
- **Missing decision:** whether MCP is a separate surface that calls existing routes, or whether existing routes gain an "agent" mode.

### 3. Apps Script webhook

- **Current behavior:** `doPost` routes `create_booking` (public) and `admin_create_booking` (authenticated). Public create checks rate limits (`create-client`, `create-email`, `create-global`), validates booking (`buildValidatedBooking_`), is [idempotent](../GLOSSARY.md#idempotency--idempotent) for same id+email, appends row, sends email/admin notification, syncs calendar, logs `BOOKING_CREATE` actor `Public`.
- **Risk:** `clientId`/botCheck are shaped for browsers. A third-party agent cannot be trusted to provide meaningful honeypot/elapsed values. A no-key public MCP [endpoint](../GLOSSARY.md#endpoint) makes rate-limit bypass easier than the browser form.
- **Stress test:** full self-service means exposing/forwarding `lookup_public_booking`, `public_cancel_booking`, `public_reschedule_booking` (and their policy checks) to agents. That increases brute-force surface for booking ID + confirmation code. Current limits exist, but they were sized for browser use.
- **Missing decision:** whether GAS gets new actions (for example `agent_create_booking`) or the Worker translates MCP calls into existing actions. New actions give clearer audit and validation; reusing old actions hides agent origin.

### 4. Booking status, calendar, email side effects

- **Current behavior:** create may produce `pending` or `approved` depending on approval rules. Side effects run on create: pending/approval email, admin notification, calendar [sync](../GLOSSARY.md#sync--synchronize) when applicable. Reschedule/cancel also send emails and sync calendar when policy allows.
- **Risk:** zero browser interaction plus immediate create means real emails and calendar events can be triggered for the wrong person if the assistant submits bad contact details. The only recovery is the confirmation email and self-service cancel.
- **Stress test:** "same trust as public form" accepts this risk, but agent scale changes the blast radius. A buggy assistant loop could create many bookings, send many emails, and fill calendar slots before rate limits catch it.
- **Missing decision:** idempotency key design. Assistants retry; without a clear idempotency contract, retries can create duplicates or conflicting cancellations/reschedules.

### 5. Audit logging

- **Current behavior:** `appendLog_` stores actor label plus request metadata and can resolve admin identity from request context. Public create logs actor `Public`; admin create logs `Admin` (resolved). Logs are visible in Log Aktivitas and can be copied.
- **Risk:** if agent traffic is logged as `Public`, operators cannot distinguish human web submissions from agent submissions during abuse or incident response.
- **Stress test:** full self-service actions need audit records for lookup/cancel/reschedule/create with actor source = agent, tool name, caller metadata (safe), and outcome. Confirmation codes and [PII](../GLOSSARY.md#pii-personal-data) must not leak into logs.
- **Missing decision:** what agent identity is safe to record (MCP client name? none? request fingerprint?) given no API key and no verified user.

## Goals vs. Non-Goals

* **In-Scope Goals:**
  * Define an MCP tool surface for availability lookup and booking self-service.
  * Keep booking validation and side-effect behavior consistent with existing public rules.
  * Make agent-created/managed actions visible in audit logs.
  * Define abuse controls that work without browser botCheck.
  * Define idempotency and error contracts suitable for AI tool calling.
* **Out-of-Scope Non-Goals:**
  * Proving the AI provider account belongs to the visitor.
  * Replacing the existing public wizard.
  * Adding WhatsApp/SMS ownership verification.
  * Building a new admin UI for agent management in the first concept.
  * Making local in-memory Express the production source of truth.

## Alternatives Weighed

* **In-page assistant in the wizard (human clicks submit):** rejected for this concept because the user asked for no wizard/browser interaction; it would be lower risk and should remain a [fallback](../GLOSSARY.md#fallback) option.
* **[Draft](../GLOSSARY.md#draft-shared-config-draft) then one-click email/WhatsApp confirmation:** rejected by user for the first constraint (zero browser interaction) but noted as the strongest safety control.
* **Direct booking creation with no extra proof:** selected as the trust model ("same as public form"), with acknowledged abuse/fake-consent risk.
* **Express-only MCP server:** rejected for production because Express mode is local and in-memory; acceptable only for local demos.
* **Cloudflare Worker MCP proxying GAS/webhook:** recommended for production parity because GAS remains the source of truth.
* **Reuse existing public actions without agent attribution:** rejected because it weakens auditability and incident response.
* **New agent-specific actions/endpoints:** preferred direction; needs design to avoid duplicating validation logic.

## Key Decisions & Staging for Next Steps

* **Decided (user):** external third-party personal assistants (ChatGPT/Claude/Gemini) are the caller.
* **Decided (user):** zero browser interaction; no wizard.
* **Decided (user):** same trust model as current public form (no ownership verification).
* **Decided (user):** full self-service scope (lookup/create/cancel/reschedule).
* **Decided (user):** MCP server endpoint, no API key.
* **Recommended:** host MCP on a Cloudflare Worker/service that proxies to existing GAS/webhook logic.
* **Open decisions (must be resolved in /egm-draft):**
  * Consent evidence model (what the agent must send and what RAnS stores).
  * Agent-safe anti-abuse control (nonce/challenge, rate limits, quotas, idempotency keys).
  * Tool schema and error contract (stable machine-readable codes).
  * Whether to add GAS actions like `agent_create_booking` / `agent_lookup_booking` etc., or a single agent gateway action.
  * Audit schema for agent actor/source/client metadata without storing secrets/PII unnecessarily.
  * Confirmation-code brute-force protections for agent lookup/cancel/reschedule.
  * Data parity for local Express if dev support is required.
  * [Deployment](../GLOSSARY.md#deploy--deployment), secrets, monitoring, and rollback.

## Suggested next step

Do not build yet. Draft a design (`/egm-draft`) that picks one safe MCP contract and maps it field-by-field to the existing wizard, `/api` routes, GAS webhook actions, side effects, and audit log rows.
