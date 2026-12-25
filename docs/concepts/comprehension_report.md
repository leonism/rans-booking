> [!NOTE]
> **Historical proposal:** this concept/report predates the deployed remote MCP gateway. Treat proposed tool scope, authentication choices, and implementation status as design history, not current runtime documentation. The current implementation is described in [AI Agent Integration](../AI_AGENT.md) and [Integration Architecture](../integrations/INTEGRATION_ARCHITECTURE.md).

## What this proposes
Add public MCP server so personal AI assistant (ChatGPT/Claude/Gemini) can do RAnS visit booking for logged-in person without browser or RAnS wizard. v1 covers full self-service: read public config/availability, create booking, lookup booking, cancel, reschedule. Proposal picks trust model like current public form (no ownership verification), no API key, Cloudflare Worker/service proxying to existing Google Apps Script webhook logic, and requires agent-safe abuse controls, consent signal, and audit distinction.

## How the existing system works, per this document
Visitors now book via 4-step public wizard at `/`: read rules, pick slot, fill form, pass bot checks, submit, then save booking ID and confirmation code. Wizard collects identity/schedule/purpose/donation notes/consent, sends botCheck (`website` honeypot + `elapsedMs`) and browser `clientId`. Local Express `/api` routes enforce rate limits, validate, store in memory, log actor `Public`, expose sanitized public read routes; Express is not durable production source. GAS webhook handles public create and admin create, applies rate limits/validation/idempotency, writes row, sends emails/admin notification, syncs calendar, logs; GAS also supports public lookup/cancel/reschedule with ID+confirmation-code checks. Create can become `pending` or `approved` and triggers side effects; audit logs store actor/request metadata in Log Aktivitas.

## Findings

1. **Severity:** Major
   **Affected Scope:** Overview / whole doc (term "MCP", line 1, 29, 43, 49, 63, 69, 71, 85, 90, 107-110, 118, 123, 125, 132)
   **Discrepancy Description & Rationale:** "MCP" never expanded or defined. Doc says "machine-callable MCP server" and "MCP tool surface/calls" but does not say what MCP stands for or what protocol/contract an MCP server exposes. Fresh reader cannot tell if MCP is transport, API style, product, or auth model. Add one-line definition or link to MCP docs.

2. **Severity:** Blocker
   **Affected Scope:** Problem statement, Analysis #2/#3/#4, Goals, Key Decisions (lines 37, 63, 70, 76, 78, 126)
   **Discrepancy Description & Rationale:** "Confirmation code" (and to lesser degree "booking ID") is central but undefined. Doc assumes reader knows what confirmation code is, who issues it, where visitor obtains/stores it, format/lifetime, and why it is safe enough for lookup/cancel/reschedule. Without this, self-service flow and brute-force risk cannot be understood. Define both identifiers inline or link to existing booking/self-service doc.

3. **Severity:** Major
   **Affected Scope:** Anchored hypothesis #4, Analysis #1, Key Decisions #121 (lines 46, 55, 58, 121)
   **Discrepancy Description & Rationale:** "Consent text/version" and "explicit consent signal" undefined. Doc requires agent to pass consent signal and current consent version, but never states where consent text comes from, what "version" means, what counts as a valid signal, or what evidence RAnS stores. Fresh reader cannot evaluate proposed consent model. Define consent artifact/versioning/evidence fields.

4. **Severity:** Major
   **Affected Scope:** Analysis #4, Analysis #1 (lines 75, 56)
   **Discrepancy Description & Rationale:** "Approval rules" / booking outcome rules not defined or linked. Doc says create may produce `pending` or `approved` "depending on approval rules" and references "visit rules" shown by wizard, but gives no rule source or conditions. Reader cannot predict when side effects happen or what "same validation outcomes" means. Link/define approval-rule source and key outcomes.

5. **Severity:** Major
   **Affected Scope:** Analysis #2/#3, Anchored hypothesis #2 (lines 44, 60-72)
   **Discrepancy Description & Rationale:** System boundaries unclear for "local Express" vs "GAS webhook / booking logic" vs "Worker proxy". Doc states Express is in-memory local and GAS is source of truth for self-service actions, but does not define which backend is authoritative in which environment, or what "proxy to existing ... logic" means concretely (HTTP call to deployed webhook? shared code?). Fresh reader cannot map proposed MCP hosting to real runtime path. Define current production path and target call chain.

6. **Severity:** Major
   **Affected Scope:** Analysis #1/#3, Anchored hypothesis #5 (lines 47, 54, 69)
   **Discrepancy Description & Rationale:** "botCheck" internals assumed. Terms `website` honeypot, `elapsedMs`, and browser `clientId` are named but not defined (what each proves, how generated, server checks). Doc proposes replacing them for agents, but baseline is unclear. Define botCheck fields/checks or link to implementation doc.

7. **Severity:** Nit
   **Affected Scope:** Overview / Problem statement (lines 29, 35)
   **Discrepancy Description & Rationale:** "RAnS" expanded nowhere in this doc. Project context implies Rumah Anak Surga, but fresh reader gets acronym only. Add expansion once.

8. **Severity:** Nit
   **Affected Scope:** Analysis #5 (line 82)
   **Discrepancy Description & Rationale:** "Log Aktivitas" is project-specific UI label, not defined. Minor, but fresh reader may not know it means audit log view in admin UI. Add short label/context or link.

9. **Severity:** Nit
   **Affected Scope:** Overview (line 29)
   **Discrepancy Description & Rationale:** "4-step public wizard" named but steps not listed; later text lists collected fields, not step boundaries. Small clarity gap for readers mapping "no wizard" to removed UX. List step names or map fields to steps.
