# Testing and Validation

This guide explains which checks are available, what they cover, and how to run them before opening a pull request. Run tests against local or dedicated test resources only. Do not use live booking mutations as test cases.

<details>
<summary>Table of Contents</summary>

- [1. Quick validation sequence](#1-quick-validation-sequence)
- [2. Available commands](#2-available-commands)
- [3. Browser end-to-end tests](#3-browser-end-to-end-tests)
- [4. What CI validates](#4-what-ci-validates)
- [5. Recommended checks by change type](#5-recommended-checks-by-change-type)
- [6. Interpreting failures](#6-interpreting-failures)

</details>

## Table of Contents

<details>
<summary>Show / hide</summary>

- [1. Quick validation sequence](#1-quick-validation-sequence)
- [2. Available commands](#2-available-commands)
- [3. Browser end-to-end tests](#3-browser-end-to-end-tests)
- [4. What CI validates](#4-what-ci-validates)
- [5. Recommended checks by change type](#5-recommended-checks-by-change-type)
- [6. Interpreting failures](#6-interpreting-failures)

</details>

## 1. Quick validation sequence

[↑ Back to TOC](#table-of-contents)

For a documentation-only change:

~~~bash
npm ci
npm run docs:check:i18n
npm run docs:build
~~~

For an application or Worker change, start with the relevant focused checks, then run the broader CI-equivalent sequence described below.

## 2. Available commands

[↑ Back to TOC](#table-of-contents)

| Command | What it checks |
|---|---|
| `npm run lint` | TypeScript type-checking with no emit. |
| `npm run test:unit` | Focused domain, validation, persistence, and utility tests. |
| `npm run test:integration` | Express/API, authentication, RBAC, and public agent API integration tests. |
| `npm run test:component` | React component tests. |
| `npm run test:worker` | Worker REST gateway, MCP, and concurrency tests. |
| `npm run test:e2e` | Browser end-to-end tests using Playwright. |
| `npm test` | Complete Node test suite across `tests/*.test.ts` and `tests/*.test.tsx`. |
| `npm run docs:check:i18n` | Recursive check that each English Markdown page has an Indonesian counterpart. |
| `npm run docs:build` | Build the VitePress documentation site. |
| `npm run build` | Full build: Apps Script generation, docs, frontend, Markdown exports, and compression. |

## 3. Browser end-to-end tests

[↑ Back to TOC](#table-of-contents)

The Playwright configuration uses a local production-like server on port 4173 by default. It builds the frontend and starts the local Express server for the test run.

~~~bash
npx playwright install chromium
npm run test:e2e
~~~

On macOS, the repository configuration selects the installed Chrome channel. On Linux and CI, Playwright Chromium is used.

To point Playwright at an already-running test environment, set `E2E_BASE_URL`. When this variable is set, Playwright does not start its own web server. Use only an isolated test deployment, never the production booking site.

Before running browser tests, follow the local safety steps in [Developer Quickstart](./DEVELOPMENT.md): blank `VITE_WEBHOOK_URL`, remove stale `rans-config` connection settings, and confirm the local API mode before any test that writes data.

## 4. What CI validates

[↑ Back to TOC](#table-of-contents)

The repository validation workflow currently:

1. Installs dependencies with `npm ci` on Node.js 22.
2. Checks that every English Markdown page has an Indonesian counterpart, including nested integration and environment references.
3. Installs Playwright Chromium.
4. Regenerates Apps Script output from canonical source and checks that committed `Code.gs` is current.
5. Syntax-checks generated Apps Script and type-checks TypeScript.
6. Runs unit, integration, and component tests.
7. Installs Worker dependencies, type-checks the Worker, validates its Wrangler bundle with a dry run, and runs Worker tests.
8. Builds the documentation and frontend, generates Markdown exports, and compresses build assets.
9. Runs Playwright end-to-end tests.

The validation workflow does not publish Apps Script or deploy the Worker. Cloudflare Pages pull-request previews are separate preview builds and must not be confused with production deployment.

## 5. Recommended checks by change type

[↑ Back to TOC](#table-of-contents)

| Change | Minimum focused checks | Broader checks |
|---|---|---|
| Documentation text or navigation | `npm run docs:check:i18n`, `npm run docs:build` | Full validation workflow |
| React UI or booking behavior | Relevant unit/component tests, `npm run lint` | `npm test`, `npm run test:e2e`, `npm run build` |
| Express/API or Apps Script source | Relevant integration tests, `npm run lint`, `npm run build:gas` | Full validation workflow |
| Worker REST/MCP | Worker typecheck and `npm run test:worker` | Full validation workflow |
| Environment or deployment configuration | Review variable/secret ownership and perform read-only validation | Wrangler dry run and relevant preview checks |

## 6. Interpreting failures

[↑ Back to TOC](#table-of-contents)

- **Type errors:** fix the source types rather than suppressing errors broadly.
- **Unit or integration failures:** inspect the failing test and affected domain contract before changing expected results.
- **Apps Script stale output:** run `npm run build:gas` without organization-specific spreadsheet or email overrides, then commit the regenerated canonical output when the source change requires it.
- **Worker dry-run failure:** check the Worker package, bindings, and Wrangler configuration. A dry run is not a deployment.
- **Documentation build failure:** check Markdown syntax, VitePress routes, links, frontmatter, and custom components.
- **Playwright failure:** inspect the trace/logs and verify the test uses isolated data and the intended local server.

Do not mark a pull request validated based only on a successful Pages preview. Confirm the repository validation workflow and the relevant tests have completed successfully.

