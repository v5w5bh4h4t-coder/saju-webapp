import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// 정적 사이트. BASE_PATH: 서브 경로 배포(예: GitHub Pages 프로젝트 사이트 '/saju-webapp/')
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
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
