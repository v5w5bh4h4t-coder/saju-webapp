/**
 * 정적 페이지 생성: dist-ssr/render.js(SSR 빌드)로 HTML을 만들어 dist/에 쓴다.
 * 함께 만드는 것: sitemap.xml, robots.txt, 메인 index.html의 canonical, (자체 도메인이면) CNAME.
 * 주소·GA·AdSense 값은 site.config.json에서 온다 (scripts/site.mjs).
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = join(root, 'dist');
import { BASE_PATH as BASE, CUSTOM_DOMAIN, SITE_URL, headTags } from './site.mjs';

const manifest = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'));
const mainEntry = manifest['index.html'];
const ENTRIES = {
  newyear: manifest['src/newyear-main.tsx'],
  gunghap: manifest['src/gunghap-main.tsx'],
  dream: manifest['src/dream-main.tsx'],
  tarot: manifest['src/tarot-main.tsx'],
  tojeong: manifest['src/tojeong-main.tsx'],
  samjae: manifest['src/samjae-main.tsx'],
};
const cssFiles = [...new Set([...(mainEntry.css ?? [])])];
/** 웹폰트 CSS — 렌더링을 막지 않게 media=print로 받았다가 다 받으면 적용 */
const fontCss = manifest['src/fonts.css']?.file;
const fontLink = fontCss
  ? `<link rel="stylesheet" href="${BASE}${fontCss}" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="${BASE}${fontCss}"></noscript>`
  : '';

const { renderAll, notFoundPage, sharePages, drawOgCard, OG_W, OG_H } = await import(pathToFileURL(join(root, 'dist-ssr/render.js')).href);
const pages = await renderAll();

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const asset = (f) => BASE + f;

/** 정적 페이지 모드 전환 (직설/응원) — 저장하지 않는다 */
const MODE_SCRIPT = `document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-set-mode]');if(!b)return;var m=b.getAttribute('data-set-mode');document.documentElement.setAttribute('data-mode',m);document.querySelectorAll('[data-set-mode]').forEach(function(x){x.setAttribute('aria-pressed',String(x.getAttribute('data-set-mode')===m))})});`;

/** 한글 경로(zodiac/양자리/)는 주소에서 퍼센트 인코딩 */
const urlOf = (path) => SITE_URL + encodeURI(path);

function htmlDoc(p) {
  const url = p.noindex ? SITE_URL : urlOf(p.path);
  const scripts = [];
  const entry = p.entry && ENTRIES[p.entry];
  if (entry) {
    for (const imp of entry.imports ?? []) scripts.push(`<link rel="modulepreload" href="${asset(manifest[imp].file)}">`);
    scripts.push(`<script type="module" src="${asset(entry.file)}"></script>`);
  }
  return `<!doctype html>
<html lang="ko" data-mode="A">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="양면사주">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}og-default.png?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="양면사주 로고 — 빨강과 초록으로 반반 나뉜 동그라미">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE_URL}og-default.png?v=2">
<link rel="icon" href="${asset('favicon.ico')}" sizes="any">
<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${asset('favicon-32.png')}" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="${asset('apple-touch-icon.png')}">
<link rel="manifest" href="${asset('site.webmanifest')}">
${cssFiles.map((c) => `<link rel="stylesheet" href="${asset(c)}">`).join('\n')}
${fontLink}
${headTags()}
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

// 루트 404.html — GitHub Pages가 없는 주소마다 이 파일을 보여 준다 (자산은 모두 절대 경로)
writeFileSync(join(dist, '404.html'), htmlDoc({ ...notFoundPage(), noindex: true }));

// 메인 페이지: canonical·og:url·og:image 절대 주소
const indexFile = join(dist, 'index.html');
let index = readFileSync(indexFile, 'utf8');
index = index
  .replace('<!--CANONICAL-->', `<link rel="canonical" href="${SITE_URL}">\n  <meta property="og:url" content="${SITE_URL}">`)
  .replaceAll('content="./og-default.png"', `content="${SITE_URL}og-default.png?v=2"`)
  .replace('</head>', `  ${fontLink}\n</head>`);
writeFileSync(indexFile, index);

// 사주 페이지(/saju/): 메인 앱과 같은 번들, 제목·설명·canonical만 다르게
const SAJU = {
  path: 'saju/',
  title: '무료 사주 풀이 — 정통 직설 사주 · 내편 응원 사주 | 양면사주',
  description: '생년월일만 넣으면 사주 원국·오행 균형·십신·대운과 점수를 무료로. 정통 직설 사주와 내편 응원 사주 중 하나를 골라 읽고, 반대 버전도 바로 볼 수 있어요.',
  priority: 0.9,
};
const sajuHtml = index
  .replace(/<title>[^<]*<\/title>/, `<title>${esc(SAJU.title)}</title>`)
  .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${esc(SAJU.description)}"`)
  .replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${esc(SAJU.title)}"`)
  .replace(`<link rel="canonical" href="${SITE_URL}">`, `<link rel="canonical" href="${SITE_URL}saju/">`)
  .replace(`<meta property="og:url" content="${SITE_URL}">`, `<meta property="og:url" content="${SITE_URL}saju/">`);
mkdirSync(join(dist, 'saju'), { recursive: true });
writeFileSync(join(dist, 'saju/index.html'), sajuHtml);

// 공유 링크 페이지(s/{일주}/, s/{일주}/cheer/) + 일주별 미리보기 이미지(og/ilju/*.png)
// 링크 미리보기 봇은 자바스크립트를 실행하지 않고 ?ilju= 같은 쿼리는 정적 호스팅에서 같은 파일이 되므로,
// 일주마다 정적 페이지를 만들어 og:image를 다르게 달고, 사람이 열면 사주 결과(saju/?ilju=…)로 바로 넘긴다.
const { createCanvas, GlobalFonts, loadImage } = await import('@napi-rs/canvas');
const fontDir = join(root, 'node_modules/pretendard/dist/public/static');
for (const w of ['SemiBold', 'Bold', 'ExtraBold']) GlobalFonts.registerFromPath(join(fontDir, `Pretendard-${w}.otf`), 'Pretendard');
const mascots = {
  A: await loadImage(join(root, 'public/mascot/direct.webp')).catch(() => null),
  B: await loadImage(join(root, 'public/mascot/cheer.webp')).catch(() => null),
};
const shares = await sharePages();
for (const sp of shares) {
  const canvas = createCanvas(OG_W, OG_H);
  drawOgCard(canvas, sp.card, mascots[sp.card.mode]);
  const png = join(dist, sp.ogPath);
  mkdirSync(dirname(png), { recursive: true });
  writeFileSync(png, await canvas.encode('png'));

  const url = urlOf(sp.path);
  const img = SITE_URL + sp.ogPath;
  const slug = sp.path.split('/')[1];
  const go = `<script>history.replaceState(null,'',${JSON.stringify(BASE + sp.target)}+location.hash)</script>`;
  const html = sajuHtml
    .replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n  ${go}\n  <meta name="robots" content="noindex, follow">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(sp.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${esc(sp.description)}"`)
    .replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${esc(sp.title)}"`)
    .replace(/<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${esc(sp.description)}"`)
    .replace(/<meta property="og:image:alt" content="[^"]*"/, `<meta property="og:image:alt" content="${esc(`${sp.card.ilju}일주 종합 ${sp.card.total}점 카드`)}"`)
    .replaceAll(`content="${SITE_URL}og-default.png?v=2"`, `content="${img}"`)
    .replace(`<link rel="canonical" href="${SITE_URL}saju/">`, `<link rel="canonical" href="${SITE_URL}ilju/${slug}/">`)
    .replace(`<meta property="og:url" content="${SITE_URL}saju/">`, `<meta property="og:url" content="${url}">`);
  const file = join(dist, sp.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// sitemap.xml · robots.txt (공유 링크 페이지는 noindex라 넣지 않는다)
const today = new Date().toISOString().slice(0, 10);
const urls = [{ path: '', priority: 1 }, SAJU, ...pages];
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${urlOf(u.path)}</loc><lastmod>${today}</lastmod><priority>${u.priority.toFixed(1)}</priority></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
writeFileSync(join(dist, '.nojekyll'), '');
// 자체 도메인(예: yangmyeonsaju.kr)이면 GitHub Pages가 읽는 CNAME도 같이 만든다
if (CUSTOM_DOMAIN) writeFileSync(join(dist, 'CNAME'), `${CUSTOM_DOMAIN}\n`);
rmSync(join(dist, '.vite'), { recursive: true, force: true });
if (existsSync(join(root, 'dist-ssr'))) rmSync(join(root, 'dist-ssr'), { recursive: true });
console.log(`share pages ${shares.length} + og images → dist/s/, dist/og/ilju/`);
console.log(`prerendered ${pages.length + 1} pages → dist/ (base ${BASE}, site ${SITE_URL})`);
