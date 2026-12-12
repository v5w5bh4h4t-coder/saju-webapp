import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { NewYearApp } from './components/NewYear';

// /2027/ 정적 페이지의 계산기 부분만 클라이언트에서 다시 그린다
const el = document.getElementById('ny-app');
if (el) {
  el.replaceChildren();
  createRoot(el).render(<StrictMode><NewYearApp /></StrictMode>);
}
