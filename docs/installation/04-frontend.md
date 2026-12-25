# Phase 4: Deploy the Frontend

Publish the visitor booking website and administrator entry point through Cloudflare Pages.

## Before you begin

Complete Phase 3. Have the deployed Worker origin and Google OAuth Web Client ID available. Do not put Worker secrets in frontend build variables.

## 8. Deploy the frontend and Pages Functions

### 8.1 Create the Pages project

1. In Cloudflare Dashboard, open **Workers & Pages -> Create -> Pages -> Connect to Git**.
2. Select the repository and production branch.
3. Configure build command `npm run build` and output directory `dist`.
4. Add build variables:
   - `VITE_GOOGLE_CLIENT_ID`: Client ID from section 6.
   - `VITE_WEBHOOK_URL`: your Apps Script `/exec` URL if you want it to seed frontend connection configuration.
   - Optional analytics variables.
5. Deploy Pages. The repository's `functions/` directory supplies Pages Functions for `/api/*` and `/mcp`.

`VITE_WEBHOOK_URL` is not the Worker webhook secret.

### 8.2 Set the Pages gateway origin

In Cloudflare Dashboard, open Pages project -> **Settings -> Variables and Secrets**. Add a production runtime variable:

~~~text
RANS_BOOKING_GATEWAY_ORIGIN=https://<your-worker-host>
~~~

Use only the Worker origin, without `/api`, `/mcp`, or a trailing path. This is a Pages runtime variable, not a `VITE_*` build variable.

Pages Functions proxy same-origin browser API requests to the Worker. The Pages `/mcp` Function forwards MCP client requests to the Worker through `functions/mcp.ts`; clients may also connect directly to the Worker endpoint. AI clients can connect directly to the Worker endpoint.

### 8.3 Verify the frontend

- Open the Pages URL and confirm the public booking wizard loads.
- Open `/api/health` on the Pages origin. It should return the Worker gateway health response.
- Open `/api/config` and `/api/public/bookings`. Confirm valid JSON and verify the public feed contains no visitor PII.
- Open `/buna/` and confirm Google Sign-In loads.

## Complete when

You have completed the instructions in this phase and verified the expected result.

## Next step

Continue to [Phase 5: Initialize the System](/installation/05-initialize).
