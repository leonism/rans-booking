# Goldfish Annotated Review Report

Status: resolved (auto-accepted PROPOSE FIX items applied as one coherent edit pass to docs/concepts/concepts_brief.md; DECLINE items unchanged: structural-005, structural-006)

**Target:** `concepts_brief.md` (lines 1-132)

## Prioritized Findings & AI Suggestions

### [Issue 1] [egm-design] - Severity: High
*   **Affected Scope:** [Lines 44-48](./concepts_brief.md#L44-L48), [66-72](./concepts_brief.md#L66-L72), [120-130](./concepts_brief.md#L120-L130) (Anchored hypothesis / Analysis / Open decisions)
*   **Discrepancy Description:** Missing concrete architecture/data flow. "Worker/service proxies to existing GAS/webhook logic" is not an architecture. Missing per-tool MCP transport/schema location, Worker->GAS action mapping, state store for rate limits/idempotency (Worker stateless), timeout/retry behavior, and local Express parity path.
*   **Rationale:** Feature spec standard requires proposed architecture (component layout, data flows, ecosystem integration). Without it, draft cannot map contract to real runtime.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid. The brief needs a minimal architecture section grounded in existing GAS routes. No new product decision required.
*   ***Proposed Edit:***
    *   Location: Add `## Proposed Architecture` after Goals/Non-Goals (or before Alternatives).
    *   Change: Add section stating: source of truth = GAS webhook (`doPost` actions); MCP adapter is a thin HTTP facade; v1 tool->action map (`availability/config -> existing public read path or new read action`, `create -> create_booking`, `lookup/cancel/reschedule -> existing public_* actions`); stateful controls (rate limit/idempotency/nonce) need a small durable store owned by adapter runtime (not GAS-only in-memory); timeout/retry/error mapping rules; local Express out of scope for production parity.

### [Issue 2] [egm-design] - Severity: High
*   **Affected Scope:** [Lines 45-47](./concepts_brief.md#L45-L47), [52-57](./concepts_brief.md#L52-L57), [74-87](./concepts_brief.md#L74-L87), [120-128](./concepts_brief.md#L120-L128)
*   **Discrepancy Description:** Public no-key, zero-browser full self-service has no viable abuse/security mitigation. BotCheck replacement is only option names; no chosen controls/thresholds/quotas/challenge design. Confirmation-code brute-force surface unmitigated. Agent-loop blast radius has no circuit breaker.
*   **Rationale:** Public machine-callable write endpoints without ownership verification need explicit controls. Existing GAS rate limits are browser/clientId-shaped.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid. I can propose concrete minimum controls as proposed defaults in the doc without choosing a vendor. Core "no API key + full self-service" remains a product risk to confirm, but doc must state minimum bar.
*   ***Proposed Edit:***
    *   Location: `## Risks & Mitigations` and `## Open decisions` / abuse-control bullets.
    *   Change: Replace vague "strict rate limits..." with proposed minimums: per-IP and per-tool rate limits; global daily quota; bounded payload size; idempotency key required for mutating tools; confirmation-code attempt limit + lockout/cooldown for lookup/cancel/reschedule; server-issued nonce/challenge (or signed proof) verified server-side; kill switch to disable agent writes; monitoring alert thresholds. Mark as proposed defaults pending owner confirmation.

### [Issue 3] [egm-design] - Severity: High
*   **Affected Scope:** [Lines 108-118](./concepts_brief.md#L108-L118), [120-130](./concepts_brief.md#L120-L130)
*   **Discrepancy Description:** Alternatives rule not satisfied. Missing evaluation of authenticated MCP/API key/OAuth, delegated signed token, draft+out-of-band confirmation, provider-verified identity, direct GAS-hosted endpoint, read-only MCP + human-confirmed write.
*   **Rationale:** Feature spec standard requires alternatives considered and rejection reasons.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid. Add alternatives without changing the user's chosen direction; document tradeoffs/rejection reasons.
*   ***Proposed Edit:***
    *   Location: `## Alternatives Considered` (renamed).
    *   Change: Add rows/bullets for: authenticated MCP (API key/OAuth) — safer, rejected/descoped because user requested no API key/zero setup; read-only MCP + human confirmation link — lower abuse risk, rejected for zero-browser constraint; draft+out-of-band confirmation — safest for side effects, rejected for zero-browser; direct GAS MCP endpoint — fewer hops, rejected/limited by GAS runtime/protocol constraints (needs validation); Worker/adapter facade — selected direction pending transport proof.

### [Issue 4] [egm-structural] - Severity: High
*   **Affected Scope:** [Whole doc](./concepts_brief.md#L1-L132) (risks scattered at 48-53, 59-62, 66-69, 73-76, 80-83, 87-90, 126-128)
*   **Discrepancy Description:** Missing required `Risks & Mitigations` section. Risks are scattered and not auditable.
*   **Rationale:** Feature spec standard requires explicit constraints/failure modes/security/scalability risks and mitigations.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid.
*   ***Proposed Edit:***
    *   Location: New `## Risks & Mitigations` section.
    *   Change: Consolidate risks into a table/list: fake consent evidence, wrong contact/side effects, brute-force confirmation code, duplicate retries, agent-origin confusion/PII in logs, GAS/Calendar/Mail quota exhaustion, transport/client incompatibility. Each gets proposed mitigation and residual risk.

### [Issue 5] [egm-structural] - Severity: Medium
*   **Affected Scope:** [Whole doc](./concepts_brief.md#L1-L132) (fragments 33, 48-49, 109-113)
*   **Discrepancy Description:** Missing required `Proposed Architecture` section.
*   **Rationale:** Same as Issue 1.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid; handle together with Issue 1.
*   ***Proposed Edit:***
    *   Location: New `## Proposed Architecture`.
    *   Change: Same as Issue 1.

### [Issue 6] [egm-structural] - Severity: Medium
*   **Affected Scope:** [Line 106](./concepts_brief.md#L106) (TOC line 26)
*   **Discrepancy Description:** Section name mismatch: standard expects `Alternatives Considered`; doc uses `Alternatives Weighed`.
*   **Rationale:** Template conformance.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid, low risk.
*   ***Proposed Edit:***
    *   Location: Line 106 and TOC line 26.
    *   Change: Rename to `## Alternatives Considered`.

### [Issue 7] [egm-structural] - Severity: Medium
*   **Affected Scope:** [Line 37](./concepts_brief.md#L37) (TOC line 16)
*   **Discrepancy Description:** Section name mismatch: standard expects `Problem Statement`; doc uses `Problem statement and why`.
*   **Rationale:** Template conformance.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid.
*   ***Proposed Edit:***
    *   Location: Line 37 and TOC.
    *   Change: Rename to `## Problem Statement` (keep "why" content inside).

### [Issue 8] [egm-structural] - Severity: Low
*   **Affected Scope:** [Lines 46, 55, 115, 130](./concepts_brief.md#L46-L130)
*   **Discrepancy Description:** Extra non-standard sections (`Anchored hypothesis`, `Analysis (stress-tested)`, `Key Decisions & Staging for Next Steps`, `Suggested next step`).
*   **Rationale:** Structural drift, but sections carry useful context.
*   ***AI Suggestion:*** DECLINE
*   ***Justification:*** These sections are useful in a concept brief. Removing them loses traceability. Keep; the new required sections will satisfy the standard.

### [Issue 9] [egm-structural] - Severity: Low
*   **Affected Scope:** Whole doc
*   **Discrepancy Description:** Mixed bullet markers (`*` and `-`).
*   **Rationale:** Minor formatting inconsistency.
*   ***AI Suggestion:*** DECLINE
*   ***Justification:*** Nit; not worth churn in a concept doc.

### [Issue 10] [egm-structural] - Severity: Low
*   **Affected Scope:** [Lines 1, 35](./concepts_brief.md#L1-L35)
*   **Discrepancy Description:** Doc self-identifies as concept brief, not feature spec.
*   **Rationale:** Labeling gap against feature-spec standard.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Small clarification helps readers.
*   ***Proposed Edit:***
    *   Location: Line 35.
    *   Change: "This brief is a stress-tested concept brief. It is not an approved design. It captures..." (keep meaning; add "concept brief" label consistently).

### [Issue 11] [egm-design] - Severity: Medium
*   **Affected Scope:** [Lines 50-90, 120-130](./concepts_brief.md#L50-L90)
*   **Discrepancy Description:** Risks identified but mitigations not specified.
*   **Rationale:** Standard requires mitigations.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid; combine with Issue 4.
*   ***Proposed Edit:***
    *   Location: New `## Risks & Mitigations`.
    *   Change: Add mitigation/owner placeholder/residual risk for each identified risk.

### [Issue 12] [egm-design] - Severity: Medium
*   **Affected Scope:** [Lines 44-48, 74-87, 120-130](./concepts_brief.md#L44-L48)
*   **Discrepancy Description:** No cost/quota/capacity economics.
*   **Rationale:** Public endpoint + GAS/Calendar/Mail quotas can block normal bookings.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid. Add budget/limit assumptions as proposed defaults.
*   ***Proposed Edit:***
    *   Location: `## Risks & Mitigations` or `## Proposed Architecture`.
    *   Change: Add "Capacity/quota assumptions (to validate)": MCP write rate per IP/tool, daily global cap, GAS script runtime/concurrency/UrlFetch limits, Sheets write contention, Calendar/MailApp daily quotas, retry amplification; degraded mode = disable agent writes/read-only.

### [Issue 13] [egm-design] - Severity: Medium
*   **Affected Scope:** [Lines 52-57, 122](./concepts_brief.md#L52-L57)
*   **Discrepancy Description:** Consent evidence model undefined.
*   **Rationale:** Zero-browser flow cannot rely on page click; boolean is not evidence.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid. Define minimal contract.
*   ***Proposed Edit:***
    *   Location: Analysis #1 / Open decisions.
    *   Change: Propose required fields: `consentVersion`, `consentTextHash` (or server-known version id), `consentAcceptedAt` (client timestamp), `consentLocale`; server validates version is current; store version/hash/timestamp only (no full chat transcript). State residual risk: no proof user saw text.

### [Issue 14] [egm-design] - Severity: Medium
*   **Affected Scope:** [Lines 59-90, 126-129](./concepts_brief.md#L59-L90)
*   **Discrepancy Description:** Data/behavior parity and side-effect safety gaps across MCP/Express/GAS.
*   **Rationale:** GAS already has self-service actions; Express does not. Duplicate logic likely.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid.
*   ***Proposed Edit:***
    *   Location: Proposed Architecture / Risks.
    *   Change: State "Canonical validation/side effects: existing GAS public actions/validators. MCP adapter maps to them; no duplicated booking validation logic." Add idempotency key scope/TTL/replay response for mutating tools. Mark Express parity out of scope for v1.

### [Issue 15] [egm-design] - Severity: Medium
*   **Affected Scope:** [Lines 86-90, 127](./concepts_brief.md#L86-L90)
*   **Discrepancy Description:** Audit/logging contract insufficient for incident response.
*   **Rationale:** Agent traffic must be distinguishable without storing secrets/PII.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid. Can map to existing `appendLog_` model.
*   ***Proposed Edit:***
    *   Location: Risks/Open decisions.
    *   Change: Propose audit fields: `actor=PublicAgent` (or `Public` + `source=agent_mcp`), action, tool name, outcome/error code, request fingerprint/idempotency key hash, timestamp. Forbid logging confirmation codes, raw email/phone, secrets, full payload.

### [Issue 16] [egm-design] - Severity: Medium
*   **Affected Scope:** [Lines 38, 91-106](./concepts_brief.md#L38-L106)
*   **Discrepancy Description:** Success criteria not measurable/testable.
*   **Rationale:** Standard expects clear goals/success.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid.
*   ***Proposed Edit:***
    *   Location: Problem statement / Goals.
    *   Change: Add proposed v1 acceptance metrics: tool-call create/lookup/cancel/reschedule parity with GAS validation outcomes; 100% agent actions carry agent source in audit; duplicate retries do not create duplicate side effects (idempotency); brute-force attempts rate-limited/locked; zero PII/secret fields in logs.

### [Issue 17] [egm-design] - Severity: Low
*   **Affected Scope:** [Lines 31-33, 36, 46, 113, 121](./concepts_brief.md#L31-L33)
*   **Discrepancy Description:** Identity wording ambiguous ("logged-in person" vs no ownership verification).
*   **Rationale:** Readers may infer verified identity.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid.
*   ***Proposed Edit:***
    *   Location: Overview / Decisions.
    *   Change: "assistant used by a person" and "RAnS does not verify the person's identity or the assistant provider account."

### [Issue 18] [egm-design] - Severity: Low
*   **Affected Scope:** [Lines 130-132](./concepts_brief.md#L130-L132)
*   **Discrepancy Description:** Deployment/ops boundaries under-specified.
*   **Rationale:** No minimum v1 ops readiness.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid.
*   ***Proposed Edit:***
    *   Location: Open decisions / Risks.
    *   Change: Add minimum ops readiness: feature flag/kill switch, secret storage, structured logs/metrics, alert thresholds, rollback procedure.

### [Issue 19] [egm-style] - Severity: Medium
*   **Affected Scope:** [Line 29](./concepts_brief.md#L29)
*   **Discrepancy Description:** 62-word sentence packs multiple claims.
*   **Rationale:** Hard to scan.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid.
*   ***Proposed Edit:***
    *   Location: Line 29.
    *   Change: Split into 2-3 sentences.

### [Issue 20] [egm-style] - Severity: Medium
*   **Affected Scope:** [Line 39](./concepts_brief.md#L39)
*   **Discrepancy Description:** "clear audit records" unmeasurable.
*   **Rationale:** Not testable.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid; combine with Issue 16.

### [Issue 21] [egm-style] - Severity: Medium
*   **Affected Scope:** [Line 45](./concepts_brief.md#L45)
*   **Discrepancy Description:** `"Actual person" proof` informal and conflicts with no ownership verification.
*   **Rationale:** Ambiguous trust claim.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid; combine with Issue 17.

### [Issue 22] [egm-style] - Severity: Medium
*   **Affected Scope:** [Line 47](./concepts_brief.md#L47)
*   **Discrepancy Description:** "strict..." and "or equivalent" leave controls open.
*   **Rationale:** Unverifiable.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid; combine with Issue 2.

### [Issue 23] [egm-style] - Severity: Medium
*   **Affected Scope:** [Line 58](./concepts_brief.md#L58)
*   **Discrepancy Description:** "boolean alone is weak evidence" subjective.
*   **Rationale:** Replace with factual gap.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid.

### [Issue 24] [egm-style] - Severity: Medium
*   **Affected Scope:** [Line 68](./concepts_brief.md#L68)
*   **Discrepancy Description:** 60-word sentence mixes concerns.
*   **Rationale:** Low scanability.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid.

### [Issue 25] [egm-style] - Severity: Medium
*   **Affected Scope:** [Line 106](./concepts_brief.md#L106)
*   **Discrepancy Description:** "strongest safety control" subjective superlative.
*   **Rationale:** Not measurable.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid.

### [Issue 26] [egm-style] - Severity: Low
*   **Affected Scope:** [Line 31](./concepts_brief.md#L31)
*   **Discrepancy Description:** "current working hypothesis" redundant.
*   **Rationale:** Wordiness.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Low-risk edit.

### [Issue 27] [egm-style] - Severity: Low
*   **Affected Scope:** [Lines 44, 55, 57, 69, 78, 104](./concepts_brief.md#L44-L104)
*   **Discrepancy Description:** Vague/jargon terms ("similar small service", "UX", "hallucinates", "easier than browser form", "blast radius", "lower risk").
*   **Rationale:** Precision/clarity.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Low-risk wording fixes.

### [Issue 28] [egm-style] - Severity: Low
*   **Affected Scope:** [Lines 39, 94](./concepts_brief.md#L39-L94)
*   **Discrepancy Description:** Abuse/invalid-spam terms not testable.
*   **Rationale:** Needs threshold/marker.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Combine with Issue 16.

### [Issue 29] [egm-style] - Severity: Low
*   **Affected Scope:** [Line 29](./concepts_brief.md#L29)
*   **Discrepancy Description:** "RAnS" not expanded once.
*   **Rationale:** Fresh-reader clarity (also in comprehension).
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** Valid small fix.

## Resolution summary
- PROPOSE FIX: 26
- CONTEST: 0
- ESCALATE: 0
- DECLINE: 2 (structural-005, structural-006)
- Note: Several fixes overlap; apply as one coherent edit pass to avoid churn.
