import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const __dirname = import.meta.dirname;

/**
 * Standalone desktop-web preview: always pretend to be the Tauri shell so the
 * desktop-only layout and pages can be reviewed in a normal browser. There is
 * no backend in this lab, so API requests fall back to the built-in
 * browser-sandbox mock data automatically.
 */
function desktopMarkerPlugin(): Plugin {
  const markerScript = `if (!window.__FOLIOBRANCH_DESKTOP__) {
  window.__FOLIOBRANCH_DESKTOP__ = Object.freeze({
    runtime: 'tauri',
    version: 'dev',
    platform: 'browser',
    machineId: 'FB-DEV-PREVIEW'
  });
}`;
  return {
    name: 'foliobranch-desktop-marker',
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          attrs: {type: 'text/javascript'},
          children: markerScript,
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      desktopMarkerPlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
