// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import AstroPWA from '@vite-pwa/astro';
import { rehypeFracGlue } from './src/lib/frac-glue.ts';
import { topicJsBuild } from './scripts/lib/js-budget-build.ts';
import { firstFramePreload } from './scripts/lib/first-frame-preload.ts';
import { uiWordChunks } from './src/i18n/ui-build.ts';
import { engineClientModules } from './src/engines/core/loading-build.ts';

/**
 * `ATLAS_BASE` lets the same build be served from a sub-path (e.g. GitHub Pages)
 * or packaged by Capacitor. Default `/`.
 */
const rawBase = process.env.ATLAS_BASE ?? '/';
const base = rawBase.startsWith('/') ? rawBase : `/${rawBase}`;

/**
 * Part of every script's file name. `/_astro/*` is cached for a year, so when a wrong answer has been cached under a
 * name (2026-12-28: the root page, served for scripts a Cloudflare edge did not have yet), change this and deploy.
 */
const SCRIPT_NAMES = '2026-12-28b';

/** PWA scope / start_url must carry the base, with a trailing slash. */
const pwaBase = base.endsWith('/') ? base : `${base}/`;

export default defineConfig({
  output: 'static',
  base,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  i18n: {
    locales: ['en', 'zh'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: true,
      // `/` is handled by src/pages/index.astro (honours a saved locale).
      redirectToDefaultLocale: false,
    },
  },
  integrations: [
    react(),
    mdx({ rehypePlugins: [rehypeFracGlue] }),
    // Before AstroPWA: it adds modulepreload links to the 3D and map topic pages the service worker then precaches.
    firstFramePreload(),
    // Dev server: no service worker (devOptions.enabled is false by default).
    AstroPWA({
      base: pwaBase,
      scope: pwaBase,
      registerType: 'autoUpdate',
      // BaseLayout owns registration so the native shell can skip it.
      injectRegister: false,
      includeAssets: ['favicon.svg'],
      manifest: {
        id: pwaBase,
        name: 'Atlas',
        short_name: 'Atlas',
        description:
          'A bilingual (English / 中文) interactive textbook: watch history unfold and take things apart, one scene at a time.',
        lang: 'en',
        start_url: pwaBase,
        scope: pwaBase,
        display: 'standalone',
        // Paper theme: --paper (#e9e4d8) and --ink (#2a2824), see src/theme/tokens.css.
        theme_color: '#e9e4d8',
        background_color: '#e9e4d8',
        // Relative to the manifest, so they follow the base path.
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell: pages, JS, CSS, icons. The big GeoJSON basemaps (/geo), models (/models),
        // per-topic engine data (/topics/<slug>/data.json, fetched by SceneHost) and the webp
        // illustrations are deliberately NOT precached; they are cached on first use below.
        // Recorded narration (/narration, added at deploy time) is never precached nor cached by the
        // worker: the HTTP cache keeps clips (immutable names), the index always revalidates.
        globPatterns: ['**/*.{html,js,css,svg,png,webmanifest}'],
        // The app's entry page (/play, docs/94) is not on the website at all.
        globIgnores: ['geo/**', 'models/**', 'topics/**/data.json', 'narration/**', 'play/**', '*/play/**', '404.html'],
        // Deep links carry scene state in the query string (?ch=...&t=...).
        ignoreURLParametersMatching: [/.*/],
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        // BaseLayout registers the worker itself and never posts SKIP_WAITING, so without these
        // a new deploy waits behind any open tab forever and keeps serving the old precache.
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          {
            // Independently licensed same-origin stellar catalogues stay available after a visit.
            urlPattern: /\/catalogues\/solar-system\/[a-z0-9-]+\.json$/,
            handler: 'CacheFirst',
            options: { cacheName: 'atlas-catalogues', expiration: { maxEntries: 8, maxAgeSeconds: 60 * 60 * 24 * 30 }, cacheableResponse: { statuses: [200] } },
          },
          {
            // A deep-time topic has ten lazy frames plus independent modern evidence files.
            // Keep its visited local assets together, apart from the eight-entry historical map cache.
            urlPattern: /\/geo\/(?:de-|sample-de-)[^/]+\.json$/,
            handler: 'CacheFirst',
            options: { cacheName: 'atlas-deep-time-geo', expiration: { maxEntries: 32, maxAgeSeconds: 60 * 60 * 24 * 30 }, cacheableResponse: { statuses: [200] } },
          },
          {
            urlPattern: /\/geo\/[^/]+\.json$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'atlas-geo',
              expiration: { maxEntries: 8, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            urlPattern: /\/topics\/[^/]+\/data\.json$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'atlas-topic-data',
              expiration: { maxEntries: 16, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            urlPattern: /\/models\/[^/]+\.glb$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'atlas-models',
              expiration: { maxEntries: 16, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // Covers and chapter figures: a visited topic keeps its pictures offline.
            urlPattern: /\/illustrations\/.+\.webp$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'atlas-illustrations',
              expiration: { maxEntries: 240, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  vite: {
    // Worktrees share node_modules; keep Vite's writable cache local to this checkout.
    cacheDir: '.astro/vite',
    build: {
      // Terser is already supplied by the locked Vite toolchain. Keep all safe defaults;
      // additional compression passes reduce the shared renderer without changing its API.
      minify: 'terser',
      terserOptions: { compress: { passes: 2 }, maxWorkers: 2 },
    },
    plugins: [tailwindcss(), topicJsBuild(), uiWordChunks(), engineClientModules(), { name: 'atlas:script-names', augmentChunkHash: () => SCRIPT_NAMES }],
  },
  devToolbar: { enabled: false },
});
