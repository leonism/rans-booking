# PostHog error tracking

> ⚠️ **Needs your attention**
> - In the active Cloudflare Pages or Vercel production project, add `POSTHOG_API_KEY`, `POSTHOG_PROJECT_ID`, and `POSTHOG_HOST` to the production build environment; the repository does not identify which provider is active.
> - Ensure the production build has usable Git/provider release metadata (release name plus commit/version) when it runs `npm run build`.
> - If you run the optional self-hosted Express server, provide `POSTHOG_PROJECT_TOKEN` and `POSTHOG_HOST` to the environment running `npm start`; that process does not load the local `.env` automatically.

## What you still need to do

1. The source-map upload API key is already configured locally as `POSTHOG_API_KEY`; no new key is required for this run. If the active deployment provider does not use that configured secret, create a personal API key at [the source-map key form](https://us.posthog.com/source-maps-key) with the **Source map upload** preset.
2. In the active Cloudflare Pages or Vercel project settings, add these production build variables exactly:
   - `POSTHOG_API_KEY`: the personal PostHog source-map upload key, stored as a secret.
   - `POSTHOG_PROJECT_ID`: `775163`.
   - `POSTHOG_HOST`: the configured PostHog host.
   Do not add these to the validation-only GitHub workflow unless that workflow is intentionally changed to deploy.
3. Run the production build from a checkout or provider environment that exposes release identity metadata, then use the existing production command `npm run build`. If the optional self-hosted deployment is used, also set `POSTHOG_PROJECT_TOKEN` and `POSTHOG_HOST` in the runtime environment that executes `npm start`.

## What is working now

Uncaught errors reach PostHog through the server-side `posthog-node` client in `server/posthog.ts`. It enables SDK exception autocapture when `POSTHOG_PROJECT_TOKEN` and `POSTHOG_HOST` are available. The Express error middleware registered in `server.ts` uses `setupExpressErrorHandler` after the application's routes and static middleware, so framework-caught exceptions are forwarded to PostHog without scattered manual captures. The client is guarded, so the server still starts when configuration is absent, but capture is inactive until the runtime variables are supplied.

The project now has PostHog's Node SDK initialized; it was already declared in the project and the integration is wired into the shipped Express entry point. The local `.env` contains the configured runtime and upload variables, but the production server must receive its runtime variables directly because `npm start` does not load that file.

Source-map upload is wired into `vite.config.ts` with `@posthog/rollup-plugin`; `package.json` and `package-lock.json` carry the dependency. The exact production build command is:

```sh
npm run build
```

With `POSTHOG_API_KEY`, `POSTHOG_PROJECT_ID`, and `POSTHOG_HOST` present, every production build uploads its JavaScript source maps and deletes the uploaded maps from the deploy artifact. Uploading was verified with the credentialed build: one JavaScript/source-map pair was found, one chunk uploaded, and zero chunks were skipped. The build then completed successfully. The exact generated release identifier was not retained in the verification handoff.

The build was verified by reusing the configure task's completed final build rather than running a duplicate: `npm run build` passed with exit status 0. The uploaded symbol set is already available in PostHog. The repository's GitHub workflow remains validation-only, and the active external deployment provider could not be traced or configured from repository files, so its settings still need the variables above. The build configuration skips upload when the API key or project ID is absent; uploads start once those variables are present where the production build runs.

No release-linking integration was wired. Local runs, tests, and pull-request builds therefore remain unchanged and do not receive a release ID.

## How to verify

1. Trigger an error in the deployed server and open [PostHog Error Tracking](https://us.posthog.com/project/775163/error_tracking).
2. View uploaded symbol sets at [Error Tracking configuration](https://us.posthog.com/project/775163/error_tracking/configuration).
3. For a production SPA build, confirm the provider build logs show the source-map upload and that the resulting exception has a readable stack trace.
