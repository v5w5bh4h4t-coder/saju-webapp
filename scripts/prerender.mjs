/**
 * 정적 페이지 생성: dist-ssr/render.js(SSR 빌드)로 HTML을 만들어 dist/에 쓴다.
 * 함께 만드는 것: sitemap.xml, robots.txt, 메인 index.html의 canonical.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = join(root, 'dist');
const BASE = process.env.BASE_PATH || '/';
const SITE_URL = process.env.VITE_SITE_URL || 'https://v5w5bh4h4t-coder.github.io/saju-webapp/';
const ADSENSE = 'ca-pub-2750000457808966';

const manifest = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'));
const mainEntry = manifest['index.html'];
const nyEntry = manifest['src/newyear-main.tsx'];
const cssFiles = [...new Set([...(mainEntry.css ?? [])])];

const { renderAll } = await import(pathToFileURL(join(root, 'dist-ssr/render.js')).href);
const pages = await renderAll();

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const asset = (f) => BASE + f;

/** 정적 페이지 모드 전환 (팩폭/응원) — 저장하지 않는다 */
const MODE_SCRIPT = `document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-set-mode]');if(!b)return;var m=b.getAttribute('data-set-mode');document.documentElement.setAttribute('data-mode',m);document.querySelectorAll('[data-set-mode]').forEach(function(x){x.setAttribute('aria-pressed',String(x.getAttribute('data-set-mode')===m))})});`;

function htmlDoc(p) {
  const url = SITE_URL + p.path;
  const scripts = [];
  if (p.entry === 'newyear') {
    for (const imp of nyEntry.imports ?? []) scripts.push(`<link rel="modulepreload" href="${asset(manifest[imp].file)}">`);
    scripts.push(`<script type="module" src="${asset(nyEntry.file)}"></script>`);
  }
  return `<!doctype html>
<html lang="ko" data-mode="A">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f5efe3">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="팩폭사주 · 내편사주">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}og-default.png">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@600;700;900&display=swap">
${cssFiles.map((c) => `<link rel="stylesheet" href="${asset(c)}">`).join('\n')}
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}" crossorigin="anonymous"></script>
${p.jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
${p.body}
<script>${MODE_SCRIPT}</script>
${scripts.join('\n')}
</body>
</html>
`;
}

for (const p of pages) {
  const file = join(dist, p.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, htmlDoc(p));
}

// 메인 페이지: canonical·og:url·og:image 절대 주소
const indexFile = join(dist, 'index.html');
let index = readFileSync(indexFile, 'utf8');
index = index
  .replace('<!--CANONICAL-->', `<link rel="canonical" href="${SITE_URL}">\n  <meta property="og:url" content="${SITE_URL}">`)
  .replace('content="./og-default.png"', `content="${SITE_URL}og-default.png"`);
writeFileSync(indexFile, index);

// sitemap.xml · robots.txt
const today = new Date().toISOString().slice(0, 10);
const urls = [{ path: '', priority: 1 }, ...pages];
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE_URL}${u.path}</loc><lastmod>${today}</lastmod><priority>${u.priority.toFixed(1)}</priority></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
writeFileSync(join(dist, '.nojekyll'), '');
rmSync(join(dist, '.vite'), { recursive: true, force: true });
if (existsSync(join(root, 'dist-ssr'))) rmSync(join(root, 'dist-ssr'), { recursive: true });
console.log(`prerendered ${pages.length} pages → dist/ (base ${BASE}, site ${SITE_URL})`);
