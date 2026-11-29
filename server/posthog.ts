import { PostHog } from 'posthog-node';

const projectToken = process.env.POSTHOG_PROJECT_TOKEN?.trim();
const host = process.env.POSTHOG_HOST?.trim();
const isProduction = process.env.NODE_ENV === 'production';

function warnIfUnconfigured(variable: string): void {
  if (!isProduction) {
    console.warn(
      `${variable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${variable} is configured`
    );
  }
}

if (!projectToken) warnIfUnconfigured('POSTHOG_PROJECT_TOKEN');
if (!host) warnIfUnconfigured('POSTHOG_HOST');

export const posthog = projectToken && host
  ? new PostHog(projectToken, {
      host,
      enableExceptionAutocapture: true,
    })
  : undefined;
