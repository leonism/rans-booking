import posthog from '@posthog/rollup-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  process.env = {...process.env, ...loadEnv(mode, process.cwd(), '')};

  const posthogApiKey = process.env.POSTHOG_API_KEY;
  const posthogProjectId = process.env.POSTHOG_PROJECT_ID;

  return {
    plugins: [
      react(),
      tailwindcss(),
      posthog({
        personalApiKey: posthogApiKey ?? '',
        projectId: posthogProjectId,
        host: process.env.POSTHOG_HOST,
        sourcemaps: {
          enabled: Boolean(posthogApiKey && posthogProjectId),
          deleteAfterUpload: true,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve('.'),
      },
    },
    build: {
      sourcemap: 'hidden',
      target: 'es2022',
      minify: 'esbuild' as const,
      cssMinify: true,
      cssCodeSplit: false,
      reportCompressedSize: true,
      // Single-bundle output is intentionally larger than split chunks.
      chunkSizeWarningLimit: 2000,
      rollupOptions: {
        output: {
          codeSplitting: false,
        } as any,
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
