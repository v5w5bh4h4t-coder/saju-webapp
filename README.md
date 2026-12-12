# 팩폭사주 · 내편사주 — 무료 사주 웹앱

정적 사이트(Vite + React + TypeScript + Tailwind CSS v4). 서버·DB·로그인·AI API 없음.
사주 계산은 브라우저에서 [`manseryeok`](https://www.npmjs.com/package/manseryeok)(KASI 정본 기반)로만 한다.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm test         # 계산·매칭·점수·공유 테스트 (vitest)
npm run build    # dist/ 정적 빌드 + 정적 페이지 84개 생성 (GitHub Pages / Cloudflare Pages)
```

빌드 단계: ① 클라이언트 빌드(메인 앱 + /2027/ 계산기) → ② SSR 빌드(`src/static/render.tsx`)
→ ③ `scripts/prerender.mjs`가 60일주·12띠·칼럼·정책 페이지 HTML과 sitemap.xml·robots.txt 생성.

## 배포

- **GitHub Pages**: `.github/workflows/deploy.yml` — `main`에 푸시하면 자동 배포.
  처음 한 번 저장소 Settings → Pages → Source를 **GitHub Actions**로 바꿔야 한다.
- **Cloudflare Pages**: 빌드 명령 `npm run build`, 출력 폴더 `dist`, 환경변수 `VITE_SITE_URL=https://도메인/`.
- 커스텀 도메인을 쓰면 `BASE_PATH=/`, `VITE_SITE_URL=https://도메인/`으로 빌드한다 (AdSense ads.txt는 도메인 루트에 있어야 함).

## 설정 (`src/config.ts`)

- `AD_SLOTS` — AdSense 광고 단위 ID (비어 있으면 해당 자리는 숨김, 자동 광고는 스크립트가 배치)
- `CONTACT_EMAIL` — 문의 이메일 (비어 있으면 GitHub 이슈 링크로 안내)

광고 슬롯 자리 확인: `?adpreview` 를 붙여 열기 (기본은 display:none).

## 구조

```
src/
  data/saju-data.json   # 60일주 풀이 데이터 v2.0.0 (원본 saju-data-full.json 그대로, 지연 로드)
  lib/constants.ts      # 천간·지지·오행 표, 시진 옵션
  lib/saju.ts           # manseryeok 호출 → 원국·오행 카운트·십신·대운·오늘 일진
  lib/match.ts          # JSON 매칭 (일주 풀이 / 오행 / 십신 / 대운 문장, fallback 템플릿)
  lib/score.ts          # 종합·재물·연애·직업 점수(결정적, 60~99) + 오늘 점수
  lib/share.ts          # X·카카오 공유 문구, ?ilju= 링크
  lib/newyear.ts        # 2027 정미년 세운 계산 (십신·지지 관계·오행 변화·대운·참고 점수)
  lib/branch-relations.ts # 지지 육합·삼합·방합·충·형·해·파·원진 표
  content/columns.ts    # 사주 기초 칼럼 5편
  components/           # TodayHero, SajuForm, Result, FiveElements, ShareCard, Feed, NewYear, Layout, ui
  static/               # 정적 페이지 컴포넌트(pages.tsx)와 생성 엔트리(render.tsx)
scripts/prerender.mjs   # 정적 HTML·sitemap 생성
```

## 페이지

| 경로 | 내용 |
|---|---|
| `/` | 오늘의 운세 + 내 사주 (입력·결과·공유) |
| `/2027/` | 2027 신년운세 계산기 + 일간별·띠별 요약 + FAQ |
| `/ilju/`, `/ilju/{gap-ja…}/` | 60일주 목록 / 일주별 풀이 60페이지 |
| `/tti/`, `/tti/{jwi…}/` | 띠별 목록 / 12띠 정미년 관계 페이지 |
| `/columns/`, `/columns/{slug}/` | 사주 기초 칼럼 5편 |
| `/about/`, `/privacy/`, `/contact/` | 사이트 소개 · 개인정보처리방침 · 문의 |

## 문서

- `saju-webapp-spec.md` — 기획 명세서
- `saju-claude-handoff.md` — 단계별 전달 메모
- `saju-webaeb-peurototaib.html` — 프로토타입 (화면·동작 기준)
