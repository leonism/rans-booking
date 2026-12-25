# RAnS Booking Installation

This is the starting point for deploying a new RAnS Booking environment. The installation is divided into six phases so you can complete, verify, and understand one part of the system before moving to the next.

> **Important:** Use organization-owned Google and Cloudflare resources. Never reuse another organization's Apps Script deployment, spreadsheet, OAuth client, webhook secret, Worker, or production credentials. Never commit secrets. Use a separate test spreadsheet and Apps Script deployment for testing.

## Choose your installation path

- **New environment:** Start at Phase 1 and follow the phases in order. Complete Phases 1 to 5 to bring the core booking system online. Phase 6 adds deployment automation and operational handover.
- **Existing deployment or component replacement:** Open only the phase that covers the component you are replacing. Preserve existing resource ownership and credentials, and verify the changed layer with read-only checks. Do not repeat initial account setup or change production resources unless required and explicitly approved.

## Installation phases

| Phase | What you will do | Outcome |
|---|---|---|
| [01. Prepare the environment](/installation/01-prepare) | Check accounts and tools, clone the repository, and prepare a clean environment. | A ready local project and dedicated service accounts. |
| [02. Configure Google services](/installation/02-google-services) | Configure Google OAuth, create the spreadsheet, and deploy Apps Script. | A working Google-backed system of record. |
| [03. Deploy the backend](/installation/03-backend) | Configure and deploy the Cloudflare Worker gateway. | A live REST and MCP gateway connected to Apps Script. |
| [04. Deploy the frontend](/installation/04-frontend) | Create the Cloudflare Pages project and configure its gateway origin. | A public booking website and administrator entry point. |
| [05. Initialize the system](/installation/05-initialize) | Sign in as the first administrator, configure the system, and run final checks. | A verified core RAnS Booking installation. |
| [06. Automation and maintenance](/installation/06-automation) | Configure optional GitHub Actions deployment and document configuration ownership. | A repeatable deployment process and operational handover. |

## What gets deployed

| Component | Responsibility | Where it runs |
|---|---|---|
| React + Vite frontend | Visitor booking wizard and `/buna/` administrator portal | Cloudflare Pages |
| Pages Functions | Same-origin `/api/*` and optional `/mcp` proxy | Cloudflare Pages |
| Booking gateway | REST API, remote MCP tools, validation, rate limits, confirmation enforcement | Cloudflare Worker in `workers/booking-mcp` |
| Booking system of record | Booking rules, Google Sheets writes, administrator RBAC, audit, notifications, and calendar automation | Google Apps Script Web App |
| Durable data | Bookings, settings, users, roles, sessions, and audit/idempotency records | Google Spreadsheet |

Production request paths:

~~~text
Visitor browser
  -> Cloudflare Pages frontend
  -> Pages Function /api/*
  -> Cloudflare Worker REST gateway
  -> Apps Script /exec
  -> Google Sheets
  -> Gmail / Google Calendar (configured side effects)
~~~

The Worker must use Apps Script as its production upstream. Pages Functions require the runtime variable `RANS_BOOKING_GATEWAY_ORIGIN`. AI clients connect to the Worker `/mcp` endpoint; AI setup and mandatory confirmation rules are documented separately in [AI Agent Integration](/AI_AGENT).

## Recommended sequence

1. Complete each phase in order for a new installation.
2. Do not proceed while a phase's verification steps are failing.
3. Keep credentials in an approved password manager and configure secrets only in their designated services.
4. Use a separate staging spreadsheet and Apps Script deployment for write tests. Do not use real visitor bookings as deployment health checks.

## Related documentation

- [Environment variables and secrets](/ENVIRONMENT_VARIABLES)
- [Architecture](/ARCHITECTURE)
- [Authentication and access](/AUTHENTICATION)
- [AI Agent Integration](/AI_AGENT)
- [Operations Runbook](/OPERATION-RUNBOOK)
