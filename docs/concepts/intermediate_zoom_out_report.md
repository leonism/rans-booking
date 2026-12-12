# Stage 8 — Intermediate Zoom-Out Review

**Mode:** REVIEW (fresh context, read-only)  
**Standard:** `/Users/gerryleonugroho/.cache/opencode/npm/opencode-egm@latest/1796342110078/node_modules/opencode-egm/assets/egm/resources/document_standards/zoom-out-standard.md` (workspace copy used for retry)  
**Target:** `/Volumes/DATA/GoogleScripts/Rans-Booking/docs/concepts/concepts_brief.md` (full, 196 lines)  
**Compared against:** `zoom_out_report.md` (Stage 5), `comprehension_report.md` (Stage 6), `critic_report.md` (Stage 7), `goldfish_review_report.md` (resolution decisions)

## Scope of this pass

Focused on post-Stage-5/6/7 additions and mitigations: new TOC/structure, expanded Overview/Problem/Goals, Proposed Architecture, Risks & Mitigations table, expanded Alternatives, resolved decisions/defaults, and revised next step. Old items reported only where still unresolved.

## Prior Stage 5 zoom-out findings — status

### 1. [Blocker, Stage 5] Unsafe public control surface (no-key, zero-browser, full self-service) — **Partially resolved; core shape still unsafe**

Mitigations added: rate limits, global quota, payload cap, nonce/challenge, idempotency keys, confirmation-code attempt limits/lockout, kill switch/read-only mode, monitoring, redaction (lines 47-49, 145-155, 180-183). Residual risks are now named honestly (lines 145-149, 153).

Not resolved: the concept still defaults to the same high-risk product shape the user decided (lines 172-176): public no-key MCP, zero browser, full mutating self-service (create/cancel/reschedule). The controls are a large control plane added around that shape, not evidence the shape is the smallest safe one. The doc also admits kill switch/read-only mode (line 145, 152), which undercuts confidence in full write scope as default v1.

Tension remains in framing: line 45/55/174 says "same trust model as current public form"; lines 145-149 and 153 correctly say agent scale and no-key/no-browser change the risk. "Same submitted-data trust" and "same control surface" are different claims. The doc still mixes them.

Smallest safe direction is still unresolved: read-only + human-confirmed write, or create-only with tight limits, or verified/delegated identity. Alternatives now list these (158-167) but do not explain why the chosen full-scope/no-key shape is acceptable beyond "user requested."

### 2. [Major, Stage 5] Agent-specific actions duplicate existing public self-service surface — **Resolved**

Fixed. The brief now prefers reuse of existing GAS actions/validators and adapter-side agent metadata (lines 74, 82, 126-135, 154, 167-168, 179). This is the right reuse direction.

### 3. [Major, Stage 5] New runtime/infrastructure assumed before proving need — **Partially resolved; complexity increased**

Improved: direct GAS-hosted MCP endpoint kept as option (line 165); MCP transport/client mismatch is now an explicit risk/open decision (lines 153, 192); hosting is framed as recommendation/proposed (lines 54, 177).

Not resolved: Worker/service is still the recommended default without evidence GAS/existing host cannot satisfy MCP transport/control needs. New infrastructure also grew: "Durable control store (adapter-owned)" is now required for nonce, rate limits, idempotency, and lockouts (line 122, 136). That adds a second state system beside GAS state/rate limits. The brief does not evaluate whether GAS-native durable primitives (`CacheService`/`PropertiesService`/sheet state) or existing GAS rate-limit records can cover part of this, nor the consistency boundary when adapter and GAS both enforce limits.

### 4. [Major, Stage 5] Problem jumps to MCP without caller-capability evidence — **Partially resolved**

Improved: risk and open decision now call out unknown zero-setup client connectivity (lines 153, 192). "MCP (Model Context Protocol)" is defined (line 33).

Not resolved: the problem is still framed as "MCP server" everywhere (title, overview, goals, architecture, next step). The transport-independent need ("machine-callable booking contract") is not separated from MCP. If target assistants cannot connect with zero setup, the chosen surface fails the core requirement.

### 5. [Major, Stage 5] Consent model contradicts "same trust model" and ignores botCheck — **Partially resolved**

Improved: consent contract fields are proposed (`consentVersion + consentTextHash/id + timestamp/locale`, lines 56, 148, 181); residual risk is explicit ("No proof user saw consent text in zero-browser flow", line 148); boolean-only evidence rejected (line 67).

Not resolved: botCheck replacement is still undefined. "Server-issued nonce/challenge (or equivalent proof)" (lines 57, 145) is named but not chosen, not threat-modeled, and may add no real security for a public no-key endpoint (a bot can fetch a nonce the same way it calls the tool). That is extra mechanism without a proven threat reduction. Also, consent "text source, storage" remains open (line 185); validating `consentTextHash` requires one canonical text source shared by adapter and GAS, but ownership is not assigned.

### 6. [Major, Stage 5] Local/production parity boundary unresolved — **Resolved**

Fixed clearly: GAS webhook is canonical source of truth (line 116), local Express not production (lines 54, 64, 111, 139), local Express parity out of scope for v1 (lines 74, 112, 139).

### 7. [Major, Stage 5] Audit proposal not grounded in existing audit model — **Partially resolved**

Improved: agent source metadata, tool name, outcome, fingerprint/idempotency hash, and PII/secret redaction are named (lines 58, 96, 150, 182). Log target remains Log Aktivitas (line 93).

Not resolved: no mapping to existing GAS audit shape/fields (`appendLog_`, actor vocabulary `Public`/`Admin`, request context fields named in codebase). "Keep actor semantics explicit" (line 150) is a note, not a schema decision. `actor=PublicAgent` was suggested in Stage 7 triage notes but the brief does not pick a concrete field contract. Risk of parallel schema remains small but real.

### 8. [Nit, Stage 5] Draft sequencing backwards — **Resolved**

Fixed. Line 196 gates draft on resolving open trust/abuse/scope decisions.

## New zoom-out findings (introduced or exposed by fixes)

### ZO-1 [Major] Control-plane complexity now rivals the feature

The fix for abuse risk adds: adapter service, durable KV store, nonce/challenge issuance/verification, per-IP/per-tool limits, global quotas, idempotency store with TTL/replay, confirmation-code lockout, kill switch, monitoring/alerts, and structured error redaction (lines 122, 136, 145-155). Each is reasonable in isolation, but together they define a new distributed control system for a "no API key, zero setup" convenience path. The brief does not ask the simplest question: does this control cost fit the problem size? A narrower v1 (read-only availability/config, or human-confirmed write) would delete most of this.

### ZO-2 [Major] Dual enforcement boundary is undefined

The architecture says adapter enforces limits/nonce/idempotency/consent contract, then GAS validates booking rules and performs side effects (line 136). GAS also already enforces rate limits, idempotency for create, confirmation-code checks, and validation (lines 71, 78-83). The brief does not define which system is authoritative for each control, what happens when they disagree, or how adapter idempotency keys relate to GAS's existing "same id+email" create idempotency (line 78). Reuse is stated, but the runtime split creates coordination work.

### ZO-3 [Major] Confirmation-code/booking-ID model still missing (context sufficiency)

Stage 6 marked this Blocker; it remains unresolved in the current doc. The whole mutating self-service model depends on booking ID + confirmation code as the possession factor (lines 72, 79, 81, 89, 131-133, 146), but the doc never defines what a confirmation code is, where it comes from, where the user gets it, or its strength/lifetime. This blocks safe review of brute-force risk and of the "same trust as public form" claim.

### ZO-4 [Nit] Read-tool mapping is vague

Architecture maps `get_public_config` and `get_availability` to "existing public config read" / "existing availability/slots path" (lines 130-131). For a concept brief this is minor, but draft should name the concrete GAS actions/endpoints or mark them as new read actions. Otherwise "reuse existing actions" looks broader than it is.

## Verdict

**Not ready for draft.**

The rewrite fixed real Stage 5 problems: action reuse, local/production boundary, draft sequencing, and it made risks/alternatives visible. The main blocker remains: a public no-key, zero-browser, full mutating self-service MCP remains the default shape, now wrapped in a heavy proposed control plane. Before draft, resolve three decisions at concept level: (1) smallest acceptable v1 scope (read-only / create-only / full self-service) given the abuse model; (2) one authoritative control/enforcement boundary (adapter vs GAS, and how they compose); (3) whether target MCP clients can actually connect with zero setup. Also define the confirmation-code possession factor so the trust model is reviewable.
