> [!NOTE]
> **Historical proposal:** this concept/report predates the deployed remote MCP gateway. Treat proposed tool scope, authentication choices, and implementation status as design history, not current runtime documentation. The current implementation is described in [AI Agent Integration](../AI_AGENT.md) and [Integration Architecture](../integrations/INTEGRATION_ARCHITECTURE.md).

# AI-assisted booking via MCP (public, no browser)

* **Author:** TBD
* **Date:** 2026-12-05
* **Status:** Concept brief (stress-tested). Not an approved design.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Anchored hypothesis (from drill)](#anchored-hypothesis-from-drill)
- [Analysis (stress-tested)](#analysis-stress-tested)
  - [1. Public wizard](#1-public-wizard)
  - [2. /api routes (local Express)](#2-api-routes-local-express)
  - [3. Apps Script webhook](#3-apps-script-webhook)
  - [4. Booking status, calendar, email side effects](#4-booking-status-calendar-email-side-effects)
  - [5. Audit logging](#5-audit-logging)
- [Goals vs. Non-Goals](#goals-vs-non-goals)
- [Proposed Architecture](#proposed-architecture)
- [Risks & Mitigations](#risks--mitigations)
- [Alternatives Considered](#alternatives-considered)
- [Key Decisions & Staging for Next Steps](#key-decisions--staging-for-next-steps)
- [Suggested next step](#suggested-next-step)

</details>

## Overview

RAnS Booking (Rumah Anak Surga Booking) lets visitors book a visit through a 4-step public wizard. The requested feature is a machine-callable MCP (Model Context Protocol) server for public booking self-service. A personal AI assistant used by a person (for example ChatGPT, Claude, or Gemini) would call this server on that person's behalf, without opening the RAnS wizard in a browser.

**Smallest safe v1 scope (decided):** read public config/availability and create a booking only. Lookup/cancel/reschedule by agent are out of scope for v1 because they expose a confirmation-code brute-force surface on a public no-key endpoint. After create, the visitor manages the booking through the existing confirmation email and existing public self-service flow.

This brief captures the working hypothesis and the main risks to resolve before drafting a design.

## Problem Statement

- **Problem:** a person who is already talking to an AI assistant cannot ask that assistant to book a RAnS visit directly. They must leave the chat and complete the web wizard.
- **Who benefits:** visitors who use personal AI assistants and prefer to provide booking details in chat.
- **Current workaround:** open `/`, read rules, pick a [slot](../GLOSSARY.md#slot), fill the wizard, pass bot checks, submit, then save the booking ID and confirmation code.
- **Why current workaround is not enough for this request:** it requires browser interaction with the wizard, which the requested flow avoids.
- **Success measure (proposed v1 acceptance):**
  - An assistant can read public config/availability and create a booking with the same validation outcomes as the existing public/GAS flow.
  - Every agent action writes an audit record with actor source, action, tool name, timestamp, outcome/error code, and a request correlation/idempotency identifier.
  - Duplicate create retries do not create duplicate bookings or duplicate side effects.
  - Invalid/spam booking rate is not higher than the public form baseline (baseline and threshold to define before build).
  - Agent write tools can be disabled by kill switch without affecting normal web bookings.

## Anchored hypothesis (from drill)

- Build a public MCP server (no API key) that exposes tools for availability lookup and booking create only (v1). Lookup/cancel/reschedule stay on existing public self-service flow.
- Hosting recommendation (proposed): run the MCP adapter on a Cloudflare Worker or equivalent small HTTP service. The adapter proxies to the existing Google [Apps Script](../GLOSSARY.md#apps-script-gas) [webhook](../GLOSSARY.md#webhook) / booking logic. Do not make the in-memory local Express server the [production](../GLOSSARY.md#production) path. Do not run MCP inside GAS.
- **Identity/trust model:** no identity proof beyond the current public-form trust model. RAnS does not verify the person's identity or the assistant provider account. The assistant acts on behalf of a person, but RAnS receives only the submitted booking data.
- Consent: the agent must pass an explicit consent signal and the current consent version. There is no human click on a RAnS page. The consent contract must define what evidence is sent and stored (see Risks & Mitigations).
- Abuse control: browser botCheck (honeypot + elapsedMs + browser clientId) is not enough for agents. Replace it with agent-safe controls: per-IP/per-tool rate limits, global quotas, payload size limits, server-issued nonce/challenge (or equivalent proof), idempotency keys, and confirmation-code attempt limits.
- Audit: agent actions must be distinguishable from normal public/browser actions.

## Analysis (stress-tested)

### 1. Public wizard

- **Current behavior:** `useBookingWizard` collects identity, schedule, purpose, donation notes, and consent. It blocks submit until required fields and consent are valid. It sends `botCheck` (`website` honeypot + `elapsedMs`) and relies on `callWebhook` to attach a browser `clientId`.
- **Risk:** an MCP path bypasses the wizard UI that shows visit rules, location, consent text, and field-level guidance. "Same as public form" is not the same as "same as public form experience."
- **Stress test:** if the assistant returns incorrect slot availability, the user may think a booking is confirmed when it is not. Tool results must return the same concrete errors and confirmation data the wizard shows.
- **Missing decision:** consent evidence model. A boolean does not prove the agent showed the current consent text/version to the user.

### 2. /api routes (local Express)

- **Current behavior:** `POST /api/bookings` enforces IP/email/global rate limits, validates with `validateNewBooking` (including botCheck), stores in memory, logs `BOOKING_CREATE` with actor `Public`, and returns the booking. Public read routes expose [sanitized](../GLOSSARY.md#sanitized-data) config/slots/calendar/bookings.
- **Risk:** local Express is in-memory and not durable. Using it as production MCP [backend](../GLOSSARY.md#backend) would lose data on restart and diverge from GAS behavior.
- **Stress test:** full self-service (lookup/cancel/reschedule) would require public routes with ID+confirmation-code checks. Current local public routes do not expose those actions; GAS does. v1 avoids this gap by scoping to create + availability only.
- **Missing decision:** production scope. Preferred v1 scope is GAS webhook only; local Express parity is out of scope unless a real local requirement exists.

### 3. Apps Script webhook

- **Current behavior:** `doPost` routes `create_booking` (public) and `admin_create_booking` (authenticated). Public create checks rate limits (`create-client`, `create-email`, `create-global`), validates booking (`buildValidatedBooking_`), is [idempotent](../GLOSSARY.md#idempotency--idempotent) for the same id+email, appends the row, sends email/admin notification, syncs calendar, and logs `BOOKING_CREATE` with actor `Public`.
- **Current behavior (self-service):** GAS also supports `lookup_public_booking`, `public_cancel_booking`, and `public_reschedule_booking` with policy checks, confirmation-code checks, sanitized responses, side effects, and audit logging.
- **Risk:** `clientId`/botCheck are shaped for browsers. A third-party agent cannot be trusted to provide meaningful honeypot/elapsed values. A no-key public MCP [endpoint](../GLOSSARY.md#endpoint) removes browser botCheck friction and allows automated high-rate calls.
- **Stress test:** exposing lookup/cancel/reschedule to agents would increase brute-force surface for booking ID + confirmation code. v1 excludes these actions.
- **Missing decision:** reuse existing GAS create action behind a thin adapter, or add explicit agent create action. Preferred direction: reuse existing action for validation/side effects; add agent-origin metadata in the adapter/logging layer.

### 4. Booking status, calendar, email side effects

- **Current behavior:** create may produce `pending` or `approved` depending on approval rules. Side effects run on create: pending/approval email, admin notification, and calendar [sync](../GLOSSARY.md#sync--synchronize) when applicable. Reschedule/cancel also send emails and sync calendar when policy allows.
- **Risk:** zero browser interaction plus immediate create means real emails and calendar events can be triggered for the wrong person if the assistant submits bad contact details. Recovery depends on the confirmation email and self-service cancel.
- **Stress test:** same trust as public form accepts this risk, but agent scale increases impact of bad or repeated submissions. A buggy assistant loop could create many bookings, send many emails, and fill calendar slots before limits catch it.
- **Missing decision:** idempotency key design. Assistants retry; without a clear idempotency contract, retries can create duplicates or conflicting cancellations/reschedules.

### 5. Audit logging

- **Current behavior:** `appendLog_` stores actor label plus request metadata and can resolve admin identity from request context. Public create logs actor `Public`; admin create logs `Admin` (resolved). Logs are visible in Log Aktivitas (admin audit log view) and can be copied.
- **Risk:** if agent traffic is logged as `Public`, operators cannot distinguish human web submissions from agent submissions during abuse or incident response.
- **Stress test:** v1 create/read actions need audit records with actor source = agent, tool name, caller metadata (safe), and outcome. Confirmation codes and [PII](../GLOSSARY.md#pii-personal-data) must not leak into logs. If lookup/cancel/reschedule are added later, they need the same audit fields plus failed-attempt logging.
- **Missing decision:** safe agent identity fields (for example request fingerprint hash, tool name, source). No API key and no verified user identity.

## Goals vs. Non-Goals

* **In-Scope Goals (v1):**
  * Define an MCP tool surface for availability lookup and booking create.
  * Keep booking validation and side-effect behavior consistent with existing public/GAS rules.
  * Make agent-created actions visible in audit logs.
  * Define abuse controls that work without browser botCheck.
  * Define idempotency and machine-readable error contracts suitable for AI tool calling.
* **Out-of-Scope Non-Goals (v1):**
  * Agent lookup/cancel/reschedule (uses existing confirmation-email/public self-service flow).
  * Proving the AI provider account belongs to the visitor.
  * Replacing the existing public wizard.
  * Adding WhatsApp/SMS ownership verification.
  * Building a new admin UI for agent management in the first concept.
  * Making local in-memory Express the production source of truth.
  * Local Express parity for public self-service actions (unless a later requirement is approved).

## Proposed Architecture

**Canonical source of truth (proposed):** Google Apps Script webhook (`doPost`) remains the booking logic and data source of truth.

**Components (proposed):**
- **MCP client:** personal AI assistant runtime (ChatGPT/Claude/Gemini or other MCP-capable client).
- **MCP adapter service:** Cloudflare Worker or equivalent small HTTP service. Exposes MCP tools, validates request shape, enforces agent-safe controls, maps tool calls to existing GAS actions, normalizes errors.
- **GAS webhook:** existing booking/config/public-self-service handlers.
- **Durable control store (adapter-owned):** small key-value store for nonce/challenge, rate-limit counters, idempotency records, and lockouts. This store must not be process memory only.

**Tool-to-action map (proposed, v1):**

| MCP tool (proposed) | Adapter responsibility | GAS action / path (existing or proposed) |
|---|---|---|
| `get_public_config` | Read-only; sanitize/cached as needed | existing public config read |
| `get_availability` | Read-only; validate date range | existing availability/slots path |
| `create_booking` | Validate schema, consent contract, nonce, idempotency | `create_booking` (or thin agent wrapper that reuses validator) |

**Deferred (v2+ candidate):** `lookup_booking`, `cancel_booking`, `reschedule_booking` mapped to existing `lookup_public_booking` / `public_cancel_booking` / `public_reschedule_booking` only after confirmation-code possession model and brute-force controls are designed.

**Data flow (proposed):** MCP client -> MCP adapter (authless public endpoint, but controlled) -> adapter validates limits/nonce/idempotency/consent contract -> adapter calls GAS webhook action -> GAS validates booking rules and performs side effects -> adapter returns machine-readable result/error.

**Error contract (proposed):** stable machine-readable `code`, human message, retryable flag, and safe details. Do not expose stack traces, secrets, or raw PII.

**Local development:** use GAS webhook or a stubbed adapter. Do not add local Express public self-service parity in v1.

## Risks & Mitigations

| Risk | Impact | Proposed mitigation | Residual risk / open decision |
|---|---|---|---|
| Public no-key endpoint abused by bots/assistant loops | Spam bookings, email/calendar spam, quota exhaustion | Per-IP and per-tool rate limits; global daily quota; payload size limit; kill switch for write tools; monitoring/alerts | Thresholds must be defined before build; no-key still increases abuse risk |
| Confirmation code brute force on lookup/cancel/reschedule (v2+) | Unauthorized booking access/cancel/reschedule attempts | Deferred from v1. If added later: attempt limit per booking ID/IP, cooldown/lockout, uniform errors, audit failed attempts | Out of scope for v1 by scope decision |
| No ownership verification / fake consent evidence | Wrong person affected; dispute over consent | Keep scope explicit; require consentVersion + consentTextHash/id + timestamp/locale; store evidence metadata only; provide lookup/cancel path in confirmation email | No proof user saw consent text in zero-browser flow |
| Duplicate retries cause duplicate side effects | Double bookings/emails/calendar actions | Idempotency key required for mutating tools; adapter stores key->result with TTL; GAS keeps existing create idempotency | Idempotency scope/TTL and replay format to define |
| Wrong contact details trigger real side effects | Wrong recipient gets emails/calendar artifacts | Same validation as public flow; clear tool result; confirmation email remains recovery path | Residual risk accepted only if abuse controls and scope are accepted |
| Agent traffic indistinguishable in logs | Slow incident response | Add agent source metadata (`source=agent_mcp`, tool name, outcome, fingerprint hash/idempotency key hash); keep actor semantics explicit | Final audit schema to define |
| PII/secrets leak into logs/errors | Privacy/security incident | Redact confirmation codes, raw email/phone, secrets, full payloads; structured safe errors | Redaction rules must be tested |
| GAS/Calendar/Mail quotas exhausted | Booking flow degraded for all users | Quota budget before launch; backpressure; disable agent writes/read-only mode; alerting | Exact quota math and limits to validate |
| MCP transport/client mismatch | Feature unusable by target assistants | Validate target assistant MCP connection model before build; keep contract transport-independent where possible | Which assistants can connect with zero user setup is unknown |
| Validation drift across adapter/GAS/Express | Inconsistent behavior/security gaps | Reuse existing GAS validators/actions; no duplicated booking validation logic in v1 | Adapter still needs schema validation and safe mapping |

## Alternatives Considered

* **In-page assistant in the wizard (human clicks submit):** lower abuse/fake-consent risk than direct agent create because the user confirms in the UI. Rejected for this request because it requires browser/wizard interaction, but kept as a fallback option.
* **[Draft](../GLOSSARY.md#draft-shared-config-draft) then one-click email/WhatsApp confirmation:** lower side-effect risk because it requires explicit user confirmation before create. Rejected for this request because it requires out-of-band confirmation.
* **Direct booking creation with no extra proof:** selected as the current trust-model hypothesis ("same as public form"), with acknowledged abuse/fake-consent risk.
* **Authenticated MCP (API key/OAuth/user-delegated token):** safer attribution and abuse control. Rejected for v1 because the user requested no API key and zero setup; can be revisited.
* **Read-only MCP + human-confirmed write:** reduces side effects and abuse. Rejected for v1 because it breaks zero-browser full self-service.
* **Provider-verified identity:** strongest identity signal. Rejected for v1 because provider integrations/verification are out of scope and not available uniformly.
* **Express-only MCP server:** rejected for production because Express mode is local and in-memory; acceptable only for local demos.
* **Direct GAS-hosted MCP endpoint:** fewer hops, but GAS runtime/protocol constraints need validation. Keep as an option only if it can satisfy MCP transport and control needs.
* **Cloudflare Worker MCP adapter proxying GAS/webhook:** recommended direction for production parity because GAS remains the source of truth and Worker can host MCP transport and adapter controls.
* **Reuse existing public actions without agent attribution:** rejected because it weakens auditability and incident response.
* **New agent-specific actions/endpoints:** possible, but avoid duplicating validation logic. Preferred: thin adapter over existing actions plus explicit agent audit metadata.

## Key Decisions & Staging for Next Steps

* **Decided (user):** external third-party personal assistants (ChatGPT/Claude/Gemini) are the caller.
* **Decided (user):** zero browser interaction; no wizard.
* **Decided (user):** same trust model as current public form (no ownership verification).
* **Decided (user):** MCP server endpoint, no API key.
* **Decided (this pass):** smallest safe v1 scope = `get_public_config` + `get_availability` + `create_booking` only. No agent lookup/cancel/reschedule in v1.
* **Recommended:** host MCP adapter on a Cloudflare Worker/service that proxies to existing GAS/webhook logic.
* **Proposed defaults (need confirmation in design):**
  * Reuse existing GAS actions/validators for booking validation and side effects; do not duplicate validators.
  * Require idempotency key for `create_booking`.
  * Require consentVersion + consentTextHash/id + timestamp/locale for create.
  * Add agent audit metadata without storing confirmation codes or raw PII.
  * Add kill switch for write tools and rate/global quotas before enabling create.
* **Open decisions (must be resolved in /egm-draft):**
  * Consent evidence model details (exact fields, text source, storage).
  * Agent-safe anti-abuse controls for create (nonce/challenge type, rate limits, quotas, idempotency TTL/store).
  * Tool schema and error contract (stable machine-readable codes).
  * Whether to add GAS action `agent_create_booking` or keep thin adapter over `create_booking`.
  * Audit schema for agent actor/source/client metadata without storing secrets/PII unnecessarily.
  * [Deployment](../GLOSSARY.md#deploy--deployment), secrets, monitoring, and rollback.
  * Which MCP-capable assistant clients can connect to this endpoint with zero user setup.
  * v2 gate for lookup/cancel/reschedule: confirmation-code possession model + brute-force protections.

## Suggested next step

Do not build yet. Draft a design (`/egm-draft`) for v1 scope (`get_public_config`, `get_availability`, `create_booking`) after resolving remaining trust/abuse/transport decisions. The draft should map the MCP contract field-by-field to the existing wizard, `create_booking` GAS action, side effects, and audit log rows. Keep GAS as the canonical validation/side-effect path; avoid Express production parity work.
