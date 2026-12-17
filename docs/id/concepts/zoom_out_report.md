# Zoom-Out Review — `concepts_brief.md`

**Mode:** REVIEW (fresh context)  
**Standard:** `/Users/gerryleonugroho/.cache/opencode/npm/opencode-egm@latest/1796342110078/node_modules/opencode-egm/assets/egm/resources/document_standards/zoom-out-standard.md`  
**Target:** `/Volumes/DATA/GoogleScripts/Rans-Booking/docs/concepts/concepts_brief.md` (lines 1-132)  
**Grounding checked in code:** `src/utils/gas/20-http-routes.gs` (public self-service actions, rate limits, audit), `src/utils/gas/40-bookings-and-slots.gs` (botCheck validation), `server/routes/*` (no public self-service routes), `src/utils/apiClient.ts` (no public self-service methods), `package.json` (no direct `@modelcontextprotocol/*` dependency).

## Findings (critique first)

### 1. [Blocker] Core trust decision creates an unsafe public control surface
- **Affected scope:** §Anchored hypothesis (lines 43-49), §Key Decisions & Staging (lines 114-129), §Analysis #4 (lines 74-79).
- **Simplicity rationale:** The brief locks "MCP server, no API key, zero browser interaction, full self-service" before proving a safe minimal shape. Existing GAS self-service already depends on booking ID + confirmation code and payload-supplied `clientId` rate limits (`checkPublicRateLimit_`, lines 180-203: 30/10min per client, 15/10min per booking; create 10/hr per client). `getPublicManageableBooking_` (lines 1388-1422) logs failed lookups (`PUBLIC_SELF_SERVICE_DENIED`) but the possession factor is still guessable/brute-forceable at agent scale. "Same trust as public form" is not true for a no-key machine endpoint that can retry fast. This is a likely dead-end: full mutating self-service on anonymous MCP expands blast radius (wrong contact data, email/calendar spam, slot fill) without a proportional control. Smallest safe concept: narrow v1 (availability + maybe create only) or keep mutating actions behind the same possession factor with clearly stronger server-side throttles and explicit scope cut; do not treat full self-service as default.

### 2. [Major] Proposed "agent-specific actions" risks duplicating an existing public self-service surface
- **Affected scope:** §Analysis #2-#3 (lines 60-72), §Alternatives Weighed (lines 102-111), §Open decisions (lines 124-125).
- **Simplicity rationale:** GAS already exposes the requested self-service primitives: `lookup_public_booking`, `public_cancel_booking`, `public_reschedule_booking` (`doPost` routes lines 280-282; handlers lines 1441-1580). They already enforce public-self-service policy, confirmation code match, status rules, slot revalidation, sanitized response, side effects, and audit logging. The brief prefers new `agent_*` actions for attribution, but does not prove a thin adapter over existing actions cannot carry agent origin metadata. New parallel actions duplicate validation and side-effect logic across GAS (and later Express parity), increasing drift risk. Simplest reuse path: one MCP adapter maps tools to existing public actions; extend shared validation/logging only where agent-origin attribution is genuinely missing.

### 3. [Major] New runtime/infrastructure assumed before proving need
- **Affected scope:** §Anchored hypothesis (line 44), §Alternatives Weighed (lines 107-109), §Key Decisions (line 119).
- **Simplicity rationale:** The brief recommends a Cloudflare Worker "or similar small service" and rejects Express for production. Repo reality: no Worker code; production source of truth is GAS webhook; local server is Express (`server.ts`); `package.json` declares no direct `@modelcontextprotocol/*` dependency. The concept picks infrastructure before defining deployment constraint. That adds a new service, deploy/secret/monitoring surface, and another integration hop. Simpler: decide based on actual target runtime. If GAS remains source of truth, smallest option is a narrow facade in the runtime already used for public HTTP exposure, or no new runtime until MCP transport requirements prove GAS/existing host cannot serve it.

### 4. [Major] Problem statement jumps to MCP without caller-capability evidence
- **Affected scope:** §Overview (lines 27-33), §Problem statement (lines 34-40), §Goals (lines 87-95).
- **Simplicity rationale:** The user problem is "book from chat without opening browser." The brief solves it with "MCP server" as the product shape. It gives no evidence that target personal assistants (ChatGPT/Claude/Gemini) can connect to this exact public MCP endpoint with zero user setup, or that MCP is the smallest common interface. This risks building the wrong surface. A zoomed-out concept should separate problem ("machine-callable booking") from transport ("MCP"). Missing decision: which assistant/client capability is actually supported; then pick the smallest compatible contract.

### 5. [Major] Consent model contradicts "same trust model as public form" and ignores existing botCheck contract
- **Affected scope:** §Analysis #1 (lines 52-59), §Analysis #3 (lines 66-72), §Open decisions (line 121).
- **Simplicity rationale:** Public form collects consent in UI and submits botCheck; GAS create validates botCheck (`src/utils/gas/40-bookings-and-slots.gs` lines 110-115) and stores booking via `buildValidatedBooking_` (`20-http-routes.gs` line 1039). The brief proposes "explicit consent signal and current consent version" with no human click, while claiming same trust model. That is weaker evidence and extra protocol complexity at once. It also does not state how agent create bypasses/replaces botCheck without weakening existing validation. Simplest direction: one explicit trust model. If equivalent to public form, define the exact same required fields/evidence and where stored; if different, do not call it "same trust model".

### 6. [Major] Local/production parity boundary is unresolved, but the brief assumes cross-surface behavior
- **Affected scope:** §Analysis #2 (lines 60-65), §Suggested next step (line 132).
- **Simplicity rationale:** The brief correctly notes local Express lacks public self-service routes (confirmed: no lookup/cancel/reschedule routes in `server/routes/*`; no public self-service methods in `src/utils/apiClient.ts`), while GAS has them. But it still asks draft to map to "existing wizard, `/api` routes, GAS webhook actions..." without deciding scope. That invites a second implementation for in-memory Express, which the same brief rejects as production. Simpler: state production target = GAS webhook only for v1; dev/test uses GAS or a stubbed adapter. Avoid parity work in Express unless a real local requirement exists.

### 7. [Major] Audit proposal is not grounded in existing audit model
- **Affected scope:** §Analysis #5 (lines 80-86), §Open decisions (line 125).
- **Simplicity rationale:** Existing logs already capture actor/action/request context (`appendLog_`, `setAuditRequestContext_` in `20-http-routes.gs`; public self-service denial logged as `PUBLIC_SELF_SERVICE_DENIED`). The brief asks for "actor source = agent, tool name, caller metadata..." but does not map these to existing log fields, actor vocabulary (`Public`/`Admin`), or PII constraints. That risks a parallel logging schema. Simpler: extend existing audit event shape minimally (source/tool/outcome) and reuse current request context/log helpers; define what must not be stored.

### 8. [Nit] Draft sequencing is backwards
- **Affected scope:** §Suggested next step (line 132).
- **Simplicity rationale:** It says "pick one safe MCP contract..." before resolving trust, abuse, idempotency, audit, and action-reuse decisions. Contract-first here will harden unresolved risk into schema. Simpler sequence: resolve trust/abuse/scope decisions, confirm reuse of existing GAS actions, then define the smallest machine contract.

## What already exists (reuse, do not rebuild)

- Public self-service actions in GAS: `lookup_public_booking`, `public_cancel_booking`, `public_reschedule_booking` with policy gates, confirmation-code checks, rate limits, sanitized payloads, side effects, and logs (`src/utils/gas/20-http-routes.gs`).
- Create path in GAS: `create_booking` with rate limits, validation, idempotent retry on same id+email, email/calendar side effects, `BOOKING_CREATE` audit (`20-http-routes.gs` lines 1037+).
- BotCheck/rate-limit primitives already exist (browser-shaped). Agent path needs an explicit compatibility decision, not a parallel booking system.
- No public self-service Express/API client surface exists today; treat as parity gap to cut, not to duplicate by default.

## Zoom-out verdict

**Not ready for draft as written.** The root problem is real, but the concept currently chooses a high-risk shape (public no-key MCP, full self-service, new runtime) before proving the smallest safe interface and before reusing existing GAS self-service primitives. Resolve trust/scope first, then draft the thinnest adapter over existing booking actions.
