# Critic Review — `concepts_brief.md` (Stage 7)

**Target:** `/Volumes/DATA/GoogleScripts/Rans-Booking/docs/concepts/concepts_brief.md`  
**Range:** full file (lines 1-132)  
**Mode:** REVIEW (fresh-context reviewers)  
**Standards:** `feature-spec-standard.md` for `egm-design`, `egm-structural`; none for `egm-style`

## Reviewer status
- `egm-design` (design_critic): completed (retry via workspace persona/standard copy after external path read permission block).
- `egm-structural` (structural): completed (retry via workspace persona/standard copy after external path read permission block).
- `egm-style` (style): completed (persona file read blocked by external path permission; task instructions used; findings returned).

## Consolidated findings (flat)

### design-001
- **Severity:** 🔴 Blocker
- **Reviewer:** egm-design
- **Scope:** lines 44-48, 66-72, 120-130
- **Finding:** Missing concrete architecture/data flow. "Worker/service proxies to existing GAS/webhook logic" is not an architecture. Missing per-tool MCP transport/schema location, Worker->GAS action mapping, state store for rate limits/idempotency (Worker stateless), timeout/retry behavior, and local Express parity path.
- **Recommendation:** Add minimal architecture section: components, request/response flow per tool, source of truth (GAS), stateful controls storage, failure semantics, explicit GAS action contract mapping.

### design-002
- **Severity:** 🔴 Blocker
- **Reviewer:** egm-design
- **Scope:** lines 45-47, 52-57, 74-87, 120-128
- **Finding:** Public no-key, zero-browser full self-service has no viable abuse/security mitigation. BotCheck replacement is only option names; no chosen controls/thresholds/quotas/challenge design. Confirmation-code brute-force surface unmitigated. Agent-loop blast radius has no circuit breaker.
- **Recommendation:** Define mandatory controls before draft approval: per-IP/client/tool rate limits, global quotas, idempotency keys, bounded payloads, confirmation-code attempt limits/lockout, zero-browser automation friction (server-issued nonce/proof-of-work/signed challenge), kill-switch/monitoring thresholds.

### design-003
- **Severity:** 🔴 Blocker
- **Reviewer:** egm-design
- **Scope:** lines 108-118, 120-130
- **Finding:** Alternatives rule not satisfied. Key viable options not evaluated (authenticated MCP/API key/OAuth, user-delegated signed token, draft+out-of-band confirmation, provider-verified identity, direct GAS-hosted endpoint, read-only MCP + human-confirmed write). "Draft then one-click confirmation" rejected only by zero-browser constraint. No-key/same-trust decisions lack documented security/abuse tradeoff.
- **Recommendation:** Add alternatives matrix with rejection reasons (security, abuse, UX, ops cost, feasibility). Justify why public no-key write access is acceptable over safer verified/confirm alternatives.

### structural-001
- **Severity:** 🔴 Blocker
- **Reviewer:** egm-structural
- **Scope:** whole document (risk content scattered: 48-53, 59-62, 66-69, 73-76, 80-83, 87-90, 126-128)
- **Finding:** Missing required `Risks & Mitigations` section. Standard requires explicit constraints, failure modes, security implications, scalability limits, and mitigations. Risks exist but are scattered and not auditable.
- **Recommendation:** Add consolidated `## Risks & Mitigations` section mapping each risk to mitigation/residual risk.

### structural-002
- **Severity:** 🟡 Major
- **Reviewer:** egm-structural
- **Scope:** whole document (fragments at 33, 48-49, 109-113)
- **Finding:** Missing required `Proposed Architecture` section (component layout, data flows, ecosystem integration).
- **Recommendation:** Add dedicated `## Proposed Architecture` section.

### structural-003
- **Severity:** 🟡 Major
- **Reviewer:** egm-structural
- **Scope:** line 106 (TOC line 26)
- **Finding:** Required section name mismatch: `Alternatives Considered` expected; doc uses `Alternatives Weighed`.
- **Recommendation:** Rename section/header/TOC to match standard.

### structural-004
- **Severity:** 🟡 Major
- **Reviewer:** egm-structural
- **Scope:** line 37 (TOC line 16)
- **Finding:** Required section name mismatch: `Problem Statement` expected; doc uses `Problem statement and why`.
- **Recommendation:** Rename section/header/TOC to match standard.

### structural-005
- **Severity:** 🟢 Nit
- **Reviewer:** egm-structural
- **Scope:** lines 46, 55, 115, 130 (+ subsections)
- **Finding:** Non-standard extra sections without standard mapping (`Anchored hypothesis`, `Analysis (stress-tested)`, `Key Decisions & Staging for Next Steps`, `Suggested next step`) create structural drift and mask required sections.
- **Recommendation:** Map/merge into standard sections or label as appendix/supporting sections.

### structural-006
- **Severity:** 🟢 Nit
- **Reviewer:** egm-structural
- **Scope:** whole document (mixed `*` and `-` bullets)
- **Finding:** Inconsistent bullet marker style.
- **Recommendation:** Use one marker style.

### structural-007
- **Severity:** 🟢 Nit
- **Reviewer:** egm-structural
- **Scope:** line 1, line 35
- **Finding:** Document self-identifies as "concept brief, not an approved design" while being reviewed as feature spec; no structural status/conformance label.
- **Recommendation:** Declare document type/status relative to feature-spec standard.

### design-004
- **Severity:** 🟡 Major
- **Reviewer:** egm-design
- **Scope:** lines 50-90, 120-130
- **Finding:** Risks identified but mitigations not specified. Most risk subsections end in "Missing decision". Fake/misrepresented consent, wrong contact details causing side effects, duplicate retries, agent-origin confusion, PII/secret leakage lack concrete mitigations/owners/residual risk.
- **Recommendation:** For each risk add mitigation, owner, residual risk; convert open decisions into proposed defaults with acceptance criteria.

### design-005
- **Severity:** 🟡 Major
- **Reviewer:** egm-design
- **Scope:** lines 44-48, 74-87, 120-130
- **Finding:** No cost/quota/capacity economics. Missing peak MCP QPS, Worker limits, state-store cost, GAS quotas (runtime/concurrency/UrlFetch/LockService), Sheets throughput, Calendar/MailApp daily quotas, retry amplification.
- **Recommendation:** Provide budget assumptions, quota math per dependency, throttling/backpressure, degraded mode (disable agent writes/read-only).

### design-006
- **Severity:** 🟡 Major
- **Reviewer:** egm-design
- **Scope:** lines 52-57, 122
- **Finding:** Consent evidence model undefined. Zero-browser flow cannot show how consent text/version shown, what stored as evidence, or audit/dispute handling.
- **Recommendation:** Specify consent contract (`consent_version`, `consent_text_hash`/snapshot id, timestamp, locale), text source, server validation, audit storage (no PII). If evidence cannot be strong, scope down.

### design-007
- **Severity:** 🟡 Major
- **Reviewer:** egm-design
- **Scope:** lines 59-90, 126-129
- **Finding:** Data/behavior parity and side-effect safety gaps across MCP/Express/GAS. Express lacks public self-service actions; dev parity undecided; side effects real; no idempotency contract; new agent-specific actions risk validation duplication.
- **Recommendation:** Define one canonical validation path, idempotency key scope/TTL/response replay, side-effect dedupe rules, explicit parity matrix.

### design-008
- **Severity:** 🟡 Major
- **Reviewer:** egm-design
- **Scope:** lines 86-90, 127
- **Finding:** Audit/logging contract insufficient for incident response. Agent identity undefined; no schema for actor/source/tool/action/outcome/idempotency key/request fingerprint; no redaction rule beyond general PII warning.
- **Recommendation:** Define audit schema/redaction: actor=Agent, source=mcp, tool name, sanitized metadata, correlation/idempotency ids, outcome/error code; forbid confirmation codes/secrets/raw contact PII in logs.

### design-009
- **Severity:** 🟡 Major
- **Reviewer:** egm-design
- **Scope:** lines 38, 91-106
- **Finding:** Success criteria not measurable/testable ("to define before build"). No targets for parity, invalid/spam rate, abuse rate, latency, audit completeness, rollback criteria.
- **Recommendation:** Set v1 acceptance metrics (validation parity cases pass, 100% agent actions audit-attributed, max duplicate side effects under retry, abuse thresholds triggering disable).

### design-010
- **Severity:** 🟢 Nit
- **Reviewer:** egm-design
- **Scope:** lines 31-33, 36, 46, 113, 121
- **Finding:** Identity wording ambiguous ("logged-in person" conflicts with no ownership verification).
- **Recommendation:** Reword to "assistant used by a person" and state RAnS does not verify person/provider-account ownership.

### design-011
- **Severity:** 🟢 Nit
- **Reviewer:** egm-design
- **Scope:** lines 130-132
- **Finding:** Deployment/ops boundaries under-specified (no minimum v1 boundary for disable/telemetry/secrets/rollback).
- **Recommendation:** Add minimum ops readiness: feature flag/kill switch, secret storage, structured logs/metrics, alert thresholds, rollback procedure.

### style-001
- **Severity:** 🟡 Major
- **Reviewer:** egm-style
- **Scope:** line 29
- **Finding:** One 62-word sentence packs product definition, caller examples, scope, and no-browser constraint.
- **Recommendation:** Split into 2-3 sentences.

### style-002
- **Severity:** 🟡 Major
- **Reviewer:** egm-style
- **Scope:** line 39
- **Finding:** "with clear audit records" is unmeasurable.
- **Recommendation:** State verifiable audit criteria (actor source, action, timestamp, outcome).

### style-003
- **Severity:** 🟡 Major
- **Reviewer:** egm-style
- **Scope:** line 45
- **Finding:** `"Actual person" proof` is informal and conflicts with "same trust model as today's public form".
- **Recommendation:** State exact trust claim: no identity proof beyond current public-form trust model.

### style-004
- **Severity:** 🟡 Major
- **Reviewer:** egm-style
- **Scope:** line 47
- **Finding:** "strict rate limits..." and "or equivalent" leave control requirements open.
- **Recommendation:** Specify minimum required controls or mark as explicit open decision with acceptance bar.

### style-005
- **Severity:** 🟡 Major
- **Reviewer:** egm-style
- **Scope:** line 58
- **Finding:** "A boolean alone is weak evidence" is subjective.
- **Recommendation:** State factual gap: boolean does not prove consent text/version was shown to user.

### style-006
- **Severity:** 🟡 Major
- **Reviewer:** egm-style
- **Scope:** line 68
- **Finding:** One 60-word sentence mixes validation/idempotency/side effects/audit.
- **Recommendation:** Split by concern.

### style-007
- **Severity:** 🟡 Major
- **Reviewer:** egm-style
- **Scope:** line 106
- **Finding:** "strongest safety control" is subjective superlative.
- **Recommendation:** State concrete property (requires explicit user confirmation before create).

### style-008
- **Severity:** 🟢 Nit
- **Reviewer:** egm-style
- **Scope:** line 31
- **Finding:** "current working hypothesis" redundant.
- **Recommendation:** "working hypothesis".

### style-009
- **Severity:** 🟢 Nit
- **Reviewer:** egm-style
- **Scope:** line 44
- **Finding:** "(or similar small service)" vague.
- **Recommendation:** Name allowed class or remove.

### style-010
- **Severity:** 🟢 Nit
- **Reviewer:** egm-style
- **Scope:** line 55
- **Finding:** "UX" jargon.
- **Recommendation:** "wizard UI/pages".

### style-011
- **Severity:** 🟢 Nit
- **Reviewer:** egm-style
- **Scope:** line 57
- **Finding:** "hallucinates" is slang/anthropomorphic.
- **Recommendation:** "returns incorrect slot availability".

### style-012
- **Severity:** 🟢 Nit
- **Reviewer:** egm-style
- **Scope:** line 69
- **Finding:** "easier than browser form" comparative without mechanism.
- **Recommendation:** State mechanism (removes browser botCheck friction; allows automated high-rate calls).

### style-013
- **Severity:** 🟢 Nit
- **Reviewer:** egm-style
- **Scope:** line 78
- **Finding:** "blast radius" metaphor.
- **Recommendation:** "increases impact of bad or repeated submissions".

### style-014
- **Severity:** 🟢 Nit
- **Reviewer:** egm-style
- **Scope:** line 104
- **Finding:** "lower risk" lacks compared dimension.
- **Recommendation:** Specify lower abuse/fake-consent risk than direct agent create.

### style-015
- **Severity:** 🟢 Nit
- **Reviewer:** egm-style
- **Scope:** lines 39, 94
- **Finding:** "abuse controls" / "invalid/spam bookings" not testable.
- **Recommendation:** Add threshold or explicit "define threshold before build" marker.

## Notes / overlaps
- Architecture gap appears in both design and structural findings (design-001 / structural-002).
- Risks/mitigations gap appears in both design and structural findings (design-004 / structural-001).
- Consent/evidence gap appears in design/style and earlier zoom-out/comprehension reports.
- Abuse-control specificity appears in design/style/zoom-out.

## Summary
- Blockers: 4
- Major: 13
- Nit: 12
- Total: 29
