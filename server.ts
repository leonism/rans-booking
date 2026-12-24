import * as Sentry from '@sentry/node';
import express from 'express';
import path from 'path';
import { setupExpressErrorHandler } from 'posthog-node';
import { fileURLToPath } from 'url';
import { posthog } from '@/server/posthog.js';
import { registerAdminAuthRoutes } from '@/server/routes/adminAuthRoutes.js';
import { registerAdminBookingRoutes } from '@/server/routes/adminBookingRoutes.js';
import { registerAdminConfigRoutes } from '@/server/routes/adminConfigRoutes.js';
import { registerAdminUserRoutes } from '@/server/routes/adminUserRoutes.js';
import { registerGasProxyRoutes } from '@/server/routes/gasProxyRoutes.js';
import { registerPublicRoutes } from '@/server/routes/publicRoutes.js';
import { attachRequestContext } from '@/server/requestContext.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
// Only trust proxy headers when explicitly deployed behind a proxy/CDN.
// Trusting them unconditionally would let clients spoof their IP and defeat
// the rate limiter.
if (process.env.TRUST_PROXY === '1' || process.env.TRUST_PROXY === 'true') {
  app.set('trust proxy', 1);
}
app.use(attachRequestContext);
app.use(express.json({ limit: '2mb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=(), payment=()');
  // Restricts framing/base/plugin embedding without constraining the app's
  // third-party sign-in, analytics, and monitoring scripts.
  res.setHeader('Content-Security-Policy', "frame-ancestors 'none'; base-uri 'self'; object-src 'none'");
  if (isProduction && (req.secure || req.headers['x-forwarded-proto'] === 'https')) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Route groups. Auth is enforced inside the admin modules via `requirePermission`.
registerPublicRoutes(app);
registerAdminAuthRoutes(app);
registerAdminBookingRoutes(app);
registerAdminConfigRoutes(app);
registerGasProxyRoutes(app);
registerAdminUserRoutes(app);

app.get("/debug-sentry", function mainHandler(_req, res) {
  if (isProduction && process.env.SENTRY_DEBUG_ROUTE !== 'true') {
    return res.status(404).json({ success: false, error: 'Not found' });
  }
  // Send a log before throwing the error
  Sentry.logger.info('User triggered test error', {
    action: 'test_error_endpoint',
  });
  // Send a test metric before throwing the error
  Sentry.metrics.count('test_counter', 1);
  throw new Error("My first Sentry error!");
});

// JSON errors for local/self-hosted API instead of HTML stack traces.
app.use((err: any, req: any, res: any, next: any) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const requestId = res.locals?.requestId || '';
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    res.status(400).json({
      success: false,
      code: 'INVALID_JSON',
      error: 'Payload JSON tidak valid.'
    });
    return;
  }
  if (err?.type === 'entity.too.large') {
    res.status(413).json({
      success: false,
      code: 'PAYLOAD_TOO_LARGE',
      error: 'Payload terlalu besar.'
    });
    return;
  }
  console.error('unhandled_request_error', {
    requestId,
    method: req?.method,
    path: req?.path,
    message: err instanceof Error ? err.message : 'unknown'
  });
  res.status(500).json({
    success: false,
    code: 'INTERNAL_ERROR',
    error: 'Terjadi kesalahan pada layanan reservasi.'
  });
});

// ================= STATIC OR VITE DEV MIDDLEWARE ================= //

async function startServer() {
  // Docs site (VitePress build output in public/docs). Works in dev and prod.
  const docsDir = path.join(__dirname, 'public', 'docs');
  app.use('/docs', express.static(docsDir, { extensions: ['html'] }));

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('/{*splat}', (_req, res) => {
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
