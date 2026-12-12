import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { ADSENSE_CLIENT, BASE_PATH, GA_MEASUREMENT_ID, SITE_URL, headTags } from './scripts/site.mjs';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// 정적 사이트. 주소·base·GA·AdSense는 모두 site.config.json에서 온다 (scripts/site.mjs)
export default defineConfig({
  base: BASE_PATH,
  define: {
    __SITE_URL__: JSON.stringify(SITE_URL),
    __GA_MEASUREMENT_ID__: JSON.stringify(GA_MEASUREMENT_ID),
    __ADSENSE_CLIENT__: JSON.stringify(ADSENSE_CLIENT),
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'site-head-tags',
      transformIndexHtml: (html) => html.replace('<!--HEAD_TAGS-->', headTags()),
    },
  ],
  build: {
    target: 'es2019',
    chunkSizeWarningLimit: 320,
    manifest: true,
    rollupOptions: {
      input: {
        main: r('./index.html'),
        newyear: r('./src/newyear-main.tsx'),
        gunghap: r('./src/gunghap-main.tsx'),
        dream: r('./src/dream-main.tsx'),
      },
    },
  },
  test: { environment: 'node' },
});
