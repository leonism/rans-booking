import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { registerAdminAuthRoutes } from './server/routes/adminAuthRoutes.js';
import { registerAdminBookingRoutes } from './server/routes/adminBookingRoutes.js';
import { registerAdminConfigRoutes } from './server/routes/adminConfigRoutes.js';
import { registerAdminUserRoutes } from './server/routes/adminUserRoutes.js';
import { registerPublicRoutes } from './server/routes/publicRoutes.js';
import { initializePostHogLogs, shutdownPostHogLogs } from './server/posthogLogs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const posthogLogger = initializePostHogLogs();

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

  const server = app.listen(PORT, () => {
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
    posthogLogger?.emit({
      severityText: 'INFO',
      body: 'booking API server started',
      attributes: { environment: isProduction ? 'production' : 'development', transport: 'http' }
    });
  });

  const shutdown = () => {
    server.close(() => {
      void shutdownPostHogLogs();
    });
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
