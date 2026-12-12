import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// 웹폰트는 배포 빌드에서 첫 화면 뒤에 따로 붙는다(prerender.mjs). 개발 서버에서만 여기서 불러온다
if (import.meta.env.DEV) import('./fonts.css');
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
