import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://1edbb4f3511facf406392ee6fa9c90d5@o4511717928927232.ingest.de.sentry.io/4511717961760848",
  environment: import.meta.env.MODE || "production",
  tracesSampleRate: 0.2,
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 0,
});
