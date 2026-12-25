# Phase 1: Prepare the Environment

Prepare the accounts and tools that will be used to publish your organization's own RAnS Booking website.

**On this page**

- [Before you begin](#before-you-begin)
- [Accounts and prerequisites](#accounts-and-prerequisites)
- [Clone and prepare the repository](#clone-and-prepare-the-repository)
- [Check that Phase 1 is complete](#check-that-phase-1-is-complete)
- [Next step](#next-step)

## Before you begin

You do not need an existing RAnS deployment. Make sure you can access the organization-owned accounts that will own the new installation.

## Accounts and prerequisites

Prepare accounts you control:

| Account or tool | Why you need it |
|---|---|
| GitHub | Where the RAnS Booking software is stored. |
| Google account | Owns the booking spreadsheet and Apps Script backend. |
| Google Cloud | Configures the Google Sign-In button used by administrators. |
| Cloudflare | Hosts the website and the service that connects it to Google. |
| Node.js and npm | Tools that prepare the software for deployment. |
| Git and terminal | Git downloads the project; the terminal is where you run the commands below. |


- GitHub access to `leonism/rans-booking`.
- Google account to own the new Spreadsheet and Apps Script deployment.
- Google Cloud project access to create an OAuth 2.0 Web Client ID.
- Cloudflare account with Pages and Workers enabled.
- Google account email for the initial Super Admin. It may be the deployer account.
- Node.js 22 or newer, npm, Git, and a terminal (the app where you type commands). If you are not comfortable using a terminal, ask your technical administrator to complete the command-line steps with you.

Decide the website address you want to use. If you do not have a custom domain, use the free Cloudflare address ending in `.pages.dev`. You will create the Pages project in Phase 4. Write down the project name because you will need its address when setting up Google Sign-In in Phase 2.

## Clone and prepare the repository

~~~bash
git clone https://github.com/leonism/rans-booking.git
cd rans-booking
git switch main
npm ci
~~~

What each command does:

- `git clone` downloads a copy of the software project from GitHub to your computer.
- `cd` opens the downloaded project folder in the terminal.
- `git switch main` selects the stable release branch.
- `npm ci` downloads the exact software packages needed by the project. It may take a few minutes.

**Important:** You are downloading the software files only. This does not publish the website or connect it to an existing RAnS installation. Do not reuse another organization's live connection details or credentials.


## Check that Phase 1 is complete

You should now have access to the required Google, Cloudflare, and GitHub accounts, the required tools installed, and a local copy of the RAnS Booking project. No website has been published yet.

## Next step

Continue to [Phase 2: Configure Google Services](/installation/02-google-services).
