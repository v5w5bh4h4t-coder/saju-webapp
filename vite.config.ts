import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { ADSENSE_CLIENT, ADS_ENABLED, AD_SLOTS, BASE_PATH, CONTACT_EMAIL, GA_MEASUREMENT_ID, SITE_URL, headTags } from './scripts/site.mjs';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// 정적 사이트. 주소·base·GA·AdSense는 모두 site.config.json에서 온다 (scripts/site.mjs)
export default defineConfig({
  base: BASE_PATH,
  define: {
    __SITE_URL__: JSON.stringify(SITE_URL),
    __GA_MEASUREMENT_ID__: JSON.stringify(GA_MEASUREMENT_ID),
    __ADSENSE_CLIENT__: JSON.stringify(ADSENSE_CLIENT),
    __ADS_ENABLED__: JSON.stringify(ADS_ENABLED),
    __AD_SLOTS__: JSON.stringify(AD_SLOTS),
    __CONTACT_EMAIL__: JSON.stringify(CONTACT_EMAIL),
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      // 웹폰트: 첫 방문엔 기본 글꼴로 바로 그리고, 받아 둔 글꼴은 다음 화면부터 (글꼴 교체로 인한 화면 밀림 없음)
      name: 'font-display-optional',
      transform: (code, id) => (/pretendardvariable-dynamic-subset|src\/fonts\.css/.test(id) ? code.replace(/font-display:\s*swap/g, 'font-display: optional') : undefined),
    },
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
        tarot: r('./src/tarot-main.tsx'),
        tojeong: r('./src/tojeong-main.tsx'),
        samjae: r('./src/samjae-main.tsx'),
        fonts: r('./src/fonts.css'),
      },
    },
  },
  test: { environment: 'node' },
});
