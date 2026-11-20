import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { registerAdminAuthRoutes } from './server/routes/adminAuthRoutes.js';
import { registerAdminBookingRoutes } from './server/routes/adminBookingRoutes.js';
import { registerAdminConfigRoutes } from './server/routes/adminConfigRoutes.js';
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

// Route groups. Auth is enforced inside the admin modules via `requireAuth`.
registerPublicRoutes(app);
registerAdminAuthRoutes(app);
registerAdminBookingRoutes(app);
registerAdminConfigRoutes(app);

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

  app.listen(PORT, () => {
    if (isProduction && !process.env.ADMIN_KEY) {
      console.warn('[security] ADMIN_KEY is not set; the default local key is in use.');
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
