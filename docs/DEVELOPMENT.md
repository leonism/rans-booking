# Developer Quickstart

This guide helps a contributor run RAnS Booking locally, understand the safe development mode, and find the right project references. It does not authorize or require changes to the live RAnS environment.

<details>
<summary>Table of Contents</summary>

- [1. Prerequisites](#1-prerequisites)
- [2. Clone and install](#2-clone-and-install)
- [3. Make local data access safe before starting](#3-make-local-data-access-safe-before-starting)
- [4. Run the application](#4-run-the-application)
- [5. Work on the documentation site](#5-work-on-the-documentation-site)
- [6. Useful project commands](#6-useful-project-commands)
- [7. Repository orientation](#7-repository-orientation)
- [8. Safe contribution workflow](#8-safe-contribution-workflow)

</details>

## Table of Contents

<details>
<summary>Show / hide</summary>

- [1. Prerequisites](#1-prerequisites)
- [2. Clone and install](#2-clone-and-install)
- [3. Make local data access safe before starting](#3-make-local-data-access-safe-before-starting)
- [4. Run the application](#4-run-the-application)
- [5. Work on the documentation site](#5-work-on-the-documentation-site)
- [6. Useful project commands](#6-useful-project-commands)
- [7. Repository orientation](#7-repository-orientation)
- [8. Safe contribution workflow](#8-safe-contribution-workflow)

</details>

## 1. Prerequisites

[↑ Back to TOC](#table-of-contents)

- Node.js 22 or newer and npm.
- Git access to the repository.
- A terminal and a code editor.
- Optional: a separate Google OAuth test client if you need to test administrator sign-in.

Use a dedicated local environment. Do not copy production credentials, Apps Script URLs, Worker secrets, or spreadsheet identifiers into a local `.env` file.

## 2. Clone and install

[↑ Back to TOC](#table-of-contents)

~~~bash
git clone https://github.com/leonism/rans-booking.git
cd rans-booking
git switch dev
npm ci
cp .env.example .env
~~~

Use `npm ci` so the dependency tree follows the committed lockfile.

## 3. Make local data access safe before starting

[↑ Back to TOC](#table-of-contents)

The development server can use the configured webhook. A local browser can also retain an earlier connection setting. Do not assume that `npm run dev` automatically creates an isolated sandbox.

1. Open `.env` and set `VITE_WEBHOOK_URL=""`.
2. Do not add a production Apps Script `/exec` URL or production gateway origin.
3. Keep `RANS_DEV_AUTH="false"` unless a specific, reviewed test requires the legacy local auth bridge.
4. Use a fresh browser profile for local work, or remove the old `rans-config` entry from that local origin's browser storage.
5. Start the server and check `http://localhost:3000/api/health`. For the isolated local Express path, expect `mode: "api"`. If it reports `mode: "webhook"`, stop before creating or changing any booking and correct the connection configuration.

The local Express data store is in memory. Data is not durable and is lost when the process restarts. Do not treat it as a production database.

## 4. Run the application

[↑ Back to TOC](#table-of-contents)

~~~bash
npm run dev
~~~

- Public booking page: `http://localhost:3000/`
- Administrator portal: `http://localhost:3000/buna/`

The administrator portal requires Google Sign-In and a provisioned account. Use a dedicated test OAuth client and test account if you need to exercise that flow. Do not enable legacy key authentication as a shortcut for routine development.

## 5. Work on the documentation site

[↑ Back to TOC](#table-of-contents)

In a second terminal:

~~~bash
npm run docs:dev
~~~

VitePress serves the documentation locally. The command first synchronizes the documentation assets used by the site.

## 6. Useful project commands

[↑ Back to TOC](#table-of-contents)

| Goal | Command |
|---|---|
| Type-check TypeScript | `npm run lint` |
| Run the complete Node test suite | `npm test` |
| Run focused unit tests | `npm run test:unit` |
| Run server/API integration tests | `npm run test:integration` |
| Run Worker tests | `npm run test:worker` |
| Run component tests | `npm run test:component` |
| Run browser end-to-end tests | `npm run test:e2e` |
| Build the documentation site | `npm run docs:build` |
| Check recursive English/Indonesian doc counterpart check | `npm run docs:check:i18n` |
| Build the complete application | `npm run build` |

For test scope and prerequisites, see [Testing](./TESTING.md). For environment ownership, see [Environment Variables](./ENVIRONMENT_VARIABLES.md).

## 7. Repository orientation

[↑ Back to TOC](#table-of-contents)

| Area | Purpose |
|---|---|
| `src/` | React application, UI components, booking domain logic, and client-side state |
| `server.ts`, `server/` | Local Express server and API implementation |
| `src/utils/gas/` | Canonical Apps Script source modules |
| `workers/booking-mcp/` | Cloudflare Worker REST gateway and remote MCP service |
| `functions/` | Cloudflare Pages Functions proxy routes |
| `docs/` | VitePress documentation, including integration and operations references |
| `tests/` | Node, integration, component, and browser tests |

Read [Application Architecture](./ARCHITECTURE.md) for module boundaries and [Integration Architecture](./integrations/INTEGRATION_ARCHITECTURE.md) for deployed service topology.

## 8. Safe contribution workflow

[↑ Back to TOC](#table-of-contents)

- Work on a focused feature or documentation branch.
- Read `AGENTS.md` and the relevant architecture/design guide before changing behavior or UI.
- Run the narrowest relevant tests, then the broader checks required by the change.
- Never commit `.env`, secrets, personal data, production exports, or generated organization-specific credentials.
- Do not use live booking mutations as a test. Use isolated test resources for integration tests that write data.
- Do not deploy, change DNS, rotate secrets, or publish Apps Script from a local development task unless the task explicitly authorizes it.

