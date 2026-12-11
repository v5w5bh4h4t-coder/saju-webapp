import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// 정적 사이트: GitHub Pages(서브 경로)에서도 동작하도록 상대 경로로 빌드한다.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { target: 'es2019', chunkSizeWarningLimit: 320 },
  test: { environment: 'node' },
});
