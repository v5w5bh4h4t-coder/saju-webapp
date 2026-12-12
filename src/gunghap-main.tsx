import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { GunghapApp } from './components/Gunghap';

// 정적 페이지의 계산기 부분을 클라이언트에서 살린다
const el = document.getElementById('gunghap-app');
if (el) {
  const app = <StrictMode><GunghapApp /></StrictMode>;
  // 서버에서 그려 둔 계산기를 그대로 살린다(hydrate). 비어 있으면(개발 서버 등) 새로 그린다
  if (el.firstElementChild) hydrateRoot(el, app);
  else createRoot(el).render(app);
}
