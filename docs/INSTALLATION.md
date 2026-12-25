# RAnS Booking Installation

This guide walks you through publishing a new RAnS Booking website for your organization. Follow the six phases in order. Each phase explains what you are setting up, what you need beforehand, and how to check that it worked.

> **Important:** Use organization-owned Google and Cloudflare resources. Never reuse another organization's Apps Script deployment, spreadsheet, OAuth client, webhook secret, Worker, or production credentials. Never commit secrets. Use a separate test spreadsheet and Apps Script deployment for testing.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Before you start](#before-you-start)
- [Choose your installation path](#choose-your-installation-path)
- [Installation phases](#installation-phases)
- [What will be set up for you](#what-will-be-set-up-for-you)
- [What gets deployed](#what-gets-deployed)
- [Recommended sequence](#recommended-sequence)
- [Related documentation](#related-documentation)

</details>

## Before you start

[**↑ Back to TOC**](#table-of-contents)



You will need someone with access to your organization's Google, Cloudflare, and GitHub accounts. Some steps use a command-line terminal. If you are installing RAnS for the first time and are not familiar with these tools, ask your technical administrator to work through the steps with you.

**You do not need to understand every technical term before you begin.** Each phase explains the terms it uses and what you need to do.

## Choose your installation path

[**↑ Back to TOC**](#table-of-contents)



- **New environment:** Start at Phase 1 and follow the phases in order. Complete Phases 1 to 5 to bring the core booking system online. Phase 6 adds deployment automation and operational handover.
- **Existing deployment or component replacement:** Open only the phase that covers the component you are replacing. Preserve existing resource ownership and credentials, and verify the changed layer with read-only checks. Do not repeat initial account setup or change production resources unless required and explicitly approved.

## Installation phases

[**↑ Back to TOC**](#table-of-contents)



| Phase | What you will do | Outcome |
|---|---|---|
| [1. Prepare the environment](/installation/01-prepare) | Check accounts and tools, clone the repository, and prepare a clean environment. | A ready local project and dedicated service accounts. |
| [2. Configure Google services](/installation/02-google-services) | Configure Google OAuth, create the spreadsheet, and deploy Apps Script. | A working Google-backed system of record. |
| [3. Deploy the backend](/installation/03-backend) | Configure and deploy the Cloudflare Worker gateway. | A live REST and MCP gateway connected to Apps Script. |
| [4. Deploy the frontend](/installation/04-frontend) | Create the Cloudflare Pages project and configure its gateway origin. | A public booking website and administrator entry point. |
| [5. Initialize the system](/installation/05-initialize) | Sign in as the first administrator, configure the system, and run final checks. | A verified core RAnS Booking installation. |
| [6. Automation and maintenance](/installation/06-automation) | Configure optional GitHub Actions deployment and document configuration ownership. | A repeatable deployment process and operational handover. |

## What will be set up for you

[**↑ Back to TOC**](#table-of-contents)



You do not need to understand the internal design of each component to install the system. The steps will connect them together. This section simply explains what each part does.

## What gets deployed

[**↑ Back to TOC**](#table-of-contents)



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

The website uses Cloudflare to send booking requests to the Google backend. You will connect these services during Phases 2 to 4. Optional AI-agent setup is documented separately in [AI Agent Integration](/AI_AGENT).

## Recommended sequence

[**↑ Back to TOC**](#table-of-contents)



1. Complete each phase in order for a new installation.
2. Do not proceed while a phase's verification steps are failing.
3. Keep credentials in an approved password manager and configure secrets only in their designated services.
4. Use a separate staging spreadsheet and Apps Script deployment for write tests. Do not use real visitor bookings as deployment health checks.

## Related documentation

[**↑ Back to TOC**](#table-of-contents)



- [Environment variables and secrets](/ENVIRONMENT_VARIABLES)
- [Architecture](/ARCHITECTURE)
- [Authentication and access](/AUTHENTICATION)
- [AI Agent Integration](/AI_AGENT)
- [Operations Runbook](/OPERATION-RUNBOOK)


