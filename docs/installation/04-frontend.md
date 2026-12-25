# Phase 4: Deploy the Frontend

Now publish the website. This is the address visitors will open to make bookings and administrators will use to sign in.

## Table of Contents

<details>
<summary>Show / hide</summary>

- [What are Cloudflare Pages and the gateway address?](#what-are-cloudflare-pages-and-the-gateway-address)
- [Before you begin](#before-you-begin)
- [Deploy the frontend and Pages Functions](#deploy-the-frontend-and-pages-functions)
  - [Create the Pages project](#create-the-pages-project)
  - [Set the Pages gateway origin](#set-the-pages-gateway-origin)
  - [Verify the frontend](#verify-the-frontend)
- [Check that Phase 4 is complete](#check-that-phase-4-is-complete)
- [Next step](#next-step)

</details>

## What are Cloudflare Pages and the gateway address?

[**↑ Back to TOC**](#table-of-contents)



**Cloudflare Pages** hosts the website people open in their browser. The **Worker** from Phase 3 handles the requests the website sends to the booking system.

The setting `RANS_BOOKING_GATEWAY_ORIGIN` tells Pages where to find that Worker. It is an address, not a password. Copy the Worker address from Phase 3 and paste it into this setting.

## Before you begin

[**↑ Back to TOC**](#table-of-contents)



Complete Phase 3. Keep the Worker address and Google Sign-In Client ID nearby. These are connection details, not passwords. Never enter either of the private backend passwords into the website build settings.

## Deploy the frontend and Pages Functions

[**↑ Back to TOC**](#table-of-contents)



### Create the Pages project

1. In Cloudflare Dashboard, open **Workers & Pages -> Create -> Pages -> Connect to Git**.
2. Select the repository and production branch.
3. Configure build command `npm run build` and output directory `dist`.
4. Add build variables:
   - `VITE_GOOGLE_CLIENT_ID`: paste the Google Sign-In Client ID you saved in Phase 2. This tells Google which website is requesting sign-in.
   - `VITE_WEBHOOK_URL`: optional. This is the Apps Script connection address ending in `/exec`, not a password. Leave it blank if you are unsure; the website will use the Worker connection configured below.
   - Optional analytics variables can be left blank for a first installation.
5. Deploy Pages. The repository's `functions/` directory supplies Pages Functions for `/api/*` and `/mcp`.

`VITE_WEBHOOK_URL` is an optional connection address, not the private webhook secret. Never paste a private secret into any setting beginning with `VITE_`.

### Set the Pages gateway origin

In Cloudflare Dashboard, open Pages project -> **Settings -> Variables and Secrets**. Add a production runtime variable:

~~~text
RANS_BOOKING_GATEWAY_ORIGIN=https://<your-worker-host>
~~~

Copy the Worker website address from Phase 3 and use only the main address, for example `https://your-worker.your-account.workers.dev`. Do not add `/api`, `/mcp`, or another path. This tells the website service where to send booking requests.

The project includes small Pages Functions that forward website requests to the Worker. You do not need to edit these files. The optional AI-agent connection also uses the Worker and is configured separately in the AI Agent Integration guide.

### Verify the frontend

- Open the Pages URL and confirm the public booking wizard loads.
- Open `/api/health` on the Pages origin. It should return the Worker gateway health response.
- Open `/api/config` and `/api/public/bookings`. Confirm valid JSON and verify the public feed contains no visitor PII.
- Open `/buna/` and confirm Google Sign-In loads.

## Check that Phase 4 is complete

[**↑ Back to TOC**](#table-of-contents)



Open the Cloudflare Pages address in a browser. The public booking page should load. The `/api/health` address should show a successful response, and `/buna/` should display the Google Sign-In option. You now have a published website, but finish Phase 5 before inviting visitors to use it.

## Next step

[**↑ Back to TOC**](#table-of-contents)



Continue to [Phase 5: Initialize the System](/installation/05-initialize).


