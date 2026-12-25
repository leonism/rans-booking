# Phase 1: Prepare the Environment

Prepare the accounts, local tools, and repository before creating any cloud resources.

## Before you begin

You do not need an existing RAnS deployment. Make sure you can access the organization-owned accounts that will own the new installation.

## 3. Accounts and prerequisites

Prepare accounts you control:

- GitHub access to `leonism/rans-booking`.
- Google account to own the new Spreadsheet and Apps Script deployment.
- Google Cloud project access to create an OAuth 2.0 Web Client ID.
- Cloudflare account with Pages and Workers enabled.
- Google account email for the initial Super Admin. It may be the deployer account.
- Node.js 22 or newer, npm, Git, and a terminal.

Choose the Pages production hostname before creating OAuth credentials, for example `https://<project>.pages.dev`. Add every development and production frontend origin to the OAuth client.

## 4. Clone and prepare the repository

~~~bash
git clone https://github.com/leonism/rans-booking.git
cd rans-booking
git switch main
npm ci
cp .env.example .env
~~~

Do not use the repository's existing live endpoints or credentials as the backend for a new organization.

For isolated local development, leave `VITE_WEBHOOK_URL` blank and ensure browser storage does not contain an old `rans-config` webhook URL. Local Express uses in-memory data and is not a durable production database.

## Complete when

You have completed the instructions in this phase and verified the expected result.

## Next step

Continue to [Phase 2: Configure Google Services](/installation/02-google-services).
