import * as Sentry from '@sentry/node';
import express from 'express';
import path from 'path';
import { setupExpressErrorHandler } from 'posthog-node';
import { fileURLToPath } from 'url';
import { posthog } from './server/posthog.js';
import { registerAdminAuthRoutes } from './server/routes/adminAuthRoutes.js';
import { registerAdminBookingRoutes } from './server/routes/adminBookingRoutes.js';
import { registerAdminConfigRoutes } from './server/routes/adminConfigRoutes.js';
import { registerAdminUserRoutes } from './server/routes/adminUserRoutes.js';
import { registerPublicRoutes } from './server/routes/publicRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});

// Route groups. Auth is enforced inside the admin modules via `requirePermission`.
registerPublicRoutes(app);
registerAdminAuthRoutes(app);
registerAdminBookingRoutes(app);
registerAdminConfigRoutes(app);
registerAdminUserRoutes(app);

app.get("/debug-sentry", function mainHandler(_req, _res) {
  // Send a log before throwing the error
  Sentry.logger.info('User triggered test error', {
    action: 'test_error_endpoint',
  });
  // Send a test metric before throwing the error
  Sentry.metrics.count('test_counter', 1);
  throw new Error("My first Sentry error!");
});

// ================= STATIC OR VITE DEV MIDDLEWARE ================= //

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  if (posthog) {
    setupExpressErrorHandler(posthog, app);
  }

  app.listen(PORT, () => {
    if (!process.env.GOOGLE_OAUTH_CLIENT_ID) {
      console.warn(
        '[security] GOOGLE_OAUTH_CLIENT_ID is not set; Google Sign-In verification will fail until configured.'
      );
    }
    if (isProduction && !process.env.RANS_DEV_AUTH) {
      console.log('[security] Legacy key login is disabled in production. Use Google Sign-In.');
    }
    console.log(
      `Rumah Anak Surga server running on http://localhost:${PORT} (${isProduction ? 'production' : 'development'}, api mode)`
    );
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
