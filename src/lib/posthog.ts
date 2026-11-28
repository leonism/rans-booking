import posthog from 'posthog-js';

const projectToken = import.meta.env.VITE_POSTHOG_KEY;
const host = import.meta.env.VITE_POSTHOG_HOST;
export const isPostHogConfigured = Boolean(projectToken && host);

if (!projectToken || !host) {
  if (import.meta.env.DEV) {
    const missingVariable = !projectToken ? 'VITE_POSTHOG_KEY' : 'VITE_POSTHOG_HOST';
    throw new Error(
      `${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`
    );
  }
} else {
  posthog.init(projectToken, {
    api_host: host,
    capture_exceptions: true,
    logs: {
      serviceName: 'rans-booking-web',
      environment: import.meta.env.MODE
    }
  });
}

export default posthog;
