# 양면사주 — 무료 사주 웹앱

한 사주를 두 가지 말투로 풀어요: **정통 직설 사주** / **내편 응원 사주**. 오늘의 운세, 궁합, 별자리, 꿈해몽, 행운 번호까지 전부 무료.

정적 사이트(Vite + React + TypeScript + Tailwind CSS v4). 서버·DB·로그인·AI API 없음.
사주 계산은 브라우저에서 [`manseryeok`](https://www.npmjs.com/package/manseryeok)(KASI 정본 기반)로만 한다.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm test         # 계산·매칭·점수·공유·궁합·별자리·꿈해몽·로또 테스트 (vitest)
npm run build    # dist/ 정적 빌드 + 정적 페이지 100개 생성 (GitHub Pages / Cloudflare Pages)
```

빌드 단계: ① 클라이언트 빌드(메인 앱(홈·사주) + /2027/·/gunghap/·/dream/ 계산기) → ② SSR 빌드(`src/static/render.tsx`)
→ ③ `scripts/prerender.mjs`가 /saju/ 셸, 60일주·12띠·12별자리·궁합·꿈해몽·칼럼·정책 페이지 HTML과 sitemap.xml·robots.txt 생성.

## 배포

- **GitHub Pages**: `.github/workflows/deploy.yml` — `main`에 푸시하면 자동 배포.
  처음 한 번 저장소 Settings → Pages → Source를 **GitHub Actions**로 바꿔야 한다.
- **Cloudflare Pages**: 빌드 명령 `npm run build`, 출력 폴더 `dist`, 환경변수 `VITE_SITE_URL=https://도메인/`.
- 커스텀 도메인을 쓰면 `BASE_PATH=/`, `VITE_SITE_URL=https://도메인/`으로 빌드한다 (AdSense ads.txt는 도메인 루트에 있어야 함).

## 설정 (`src/config.ts`)

- `AD_SLOTS` — AdSense 광고 단위 ID (비어 있으면 해당 자리는 숨김, 자동 광고는 스크립트가 배치)
- `CONTACT_EMAIL` — 문의 이메일 (**현재 비어 있음** — 운영자가 직접 넣기. 비어 있으면 GitHub 이슈 링크로 안내)
- `SITE_NAME`, `MODE_NAME` — 사이트·모드 이름

광고 슬롯 자리 확인: `?adpreview` 를 붙여 열기 (기본은 display:none).

## 구조

```
saju-data-v2.1.json        # 60일주 풀이 데이터 v2.1 (메인, 지연 로드) — questionCard·luckyItem·goodAction·strengthTendency 포함
zodiac-data.json           # 12별자리 데이터
dream-dictionary-data.json # 꿈해몽 상징어 120개
saju-data-full.json        # 이전 데이터 v2.0 (보관용, 사용 안 함)
src/
  App.tsx               # 홈(/)·사주(/saju/) — 한 앱 안에서 이동해 생년월일을 다시 묻지 않음 (메모리에만 보관)
  lib/saju.ts           # manseryeok 호출 → 원국·오행·십신·대운·오늘 일진
  lib/match.ts          # JSON 매칭 (일주 풀이 + v2.1 필드 / 오행 / 십신 / 대운)
  lib/score.ts          # 직설: 종합·재물·연애·직업 + 주의 지표 / 응원: 종합·강점·잠재력·회복력 (결정적, 60~99)
  lib/gunghap.ts        # 일주 궁합 점수(60~99)·한 줄 풀이
  lib/zodiac.ts         # 별자리 판정·오늘의 한 줄·원소 궁합·오행 연결
  lib/dream.ts          # 꿈해몽 키워드 검색
  lib/lotto.ts          # 이번 주 행운 번호 (일주·오행 + 주간, 결정적)
  lib/scorecard.ts      # 결과 점수 카드 이미지 (1080×1080 canvas, 외부 라이브러리 없음)
  lib/share.ts, newyear.ts, branch-relations.ts, constants.ts, slugs.ts
  components/           # Layout(헤더·하단 탭바·푸터), Home, TodayHero, SajuForm, Result, Gunghap, Dream, NewYear …
  static/               # 정적 페이지 (pages.tsx, feature-pages.tsx) + 생성 엔트리(render.tsx)
scripts/prerender.mjs   # 정적 HTML·sitemap 생성
```

## 페이지

| 경로 | 내용 |
|---|---|
| `/` | 홈: 오늘의 운세·점수, 행운 번호, 입구 카드(직설/응원), 오늘의 별자리, 무료 풀이 |
| `/saju/` | 말투 선택 → 입력 → 고른 모드의 결과 → "반대 버전도 보기" (`?mode=A\|B`, 공유 `?ilju=갑자`) |
| `/gunghap/` | 궁합 무료로 보기 (두 사람 생년월일 → 점수·한 줄 풀이·공유) |
| `/zodiac/`, `/zodiac/{양자리…}/` | 12별자리 목록 / 별자리별 운세·성격·궁합 |
| `/dream/` | 꿈해몽 사전 (키워드 + 카테고리 칩) |
| `/2027/` | 2027 신년운세 계산기 |
| `/ilju/`, `/ilju/{gap-ja…}/` | 60일주 목록 / 일주별 풀이 |
| `/tti/`, `/tti/{jwi…}/` | 띠별 운세 |
| `/columns/`, `/columns/{slug}/` | 사주 칼럼 5편 |
| `/about/`, `/privacy/`, `/contact/` | 사이트 소개 · 개인정보처리방침 · 문의 |

모바일은 하단 탭바 [홈·사주·궁합·별자리·꿈해몽], 데스크톱은 상단 메뉴. 나머지 페이지는 헤더 '전체 메뉴'와 푸터에서 들어가요.

## 아이콘 · 공유 이미지

`public/`의 `favicon.svg`·`favicon.ico`·`favicon-32.png`·`favicon-192.png`·`icon-512.png`·`apple-touch-icon.png`·`og-default.png`(1200×630)는 모두 반반 동그라미 로고예요.
OG 이미지를 바꾸면 `scripts/prerender.mjs`의 `og-default.png?v=2` 숫자를 올려 주세요 (카카오톡·X가 예전 이미지를 캐시해서).

## 문서

- `saju-webapp-spec.md` — 기획 명세서
- `saju-claude-handoff.md` — 단계별 전달 메모
- `saju-webaeb-peurototaib.html` — 프로토타입 (화면·동작 기준)
