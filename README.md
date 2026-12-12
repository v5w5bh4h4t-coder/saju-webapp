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
- **Cloudflare Pages**: 빌드 명령 `npm run build`, 출력 폴더 `dist`. 환경변수는 필요 없다.

## 사이트 주소 · GA · AdSense (`site.config.json` — 여기 한 곳만 고친다)

```json
{
  "SITE_URL": "https://yangmyeonsaju.kr/",
  "GA_MEASUREMENT_ID": "G-…",
  "ADSENSE_CLIENT": "ca-pub-2750000457808966",
  "GOOGLE_SITE_VERIFICATION": "",
  "NAVER_SITE_VERIFICATION": "",
  "CONTACT_EMAIL": "",
  "ADS_ENABLED": false,
  "AD_SLOTS": { "homeTop": "", "resultMiddle": "", "resultBottom": "", "columnMiddle": "", "bottom": "" }
}
```

- `SITE_URL` — 정식 주소(끝에 `/`). canonical, og:url·og:image, sitemap.xml, robots.txt, 공유 링크(X·카톡·행운 번호·궁합·신년운세)가 모두 이 값으로 만들어진다.
  배포 경로(vite `base`)도 주소의 경로 부분에서 자동으로 정해진다 (도메인 루트 `https://yangmyeonsaju.kr/` → `/`, 서브 경로 `…/repo/` → `/repo/`).
- `GA_MEASUREMENT_ID` — Google Analytics 4 측정 ID(`G-XXXXXXXXXX`). **비어 있으면 GA 태그를 넣지 않는다.** 넣으면 모든 페이지 `<head>`에 gtag가 들어간다.
- `ADSENSE_CLIENT` — AdSense 게시자 ID.
- `GOOGLE_SITE_VERIFICATION` · `NAVER_SITE_VERIFICATION` — 구글 서치콘솔·네이버 서치어드바이저 소유확인 메타 태그의 content 값(태그 전체를 붙여 넣어도 된다). 비어 있으면 태그를 넣지 않고, 넣으면 모든 페이지 `<head>`에 들어간다.
- `CONTACT_EMAIL` — 문의 이메일. 넣으면 문의 페이지에 이메일이 보이고, 비어 있으면 GitHub 이슈 링크로 안내한다.
- `ADS_ENABLED` · `AD_SLOTS` — 수동 광고 자리 5개: `homeTop`(홈 상단) · `resultMiddle`(사주 결과 중간) · `resultBottom`(사주 결과 맨 아래, 공유·모드 전환 버튼 다음) · `columnMiddle`(칼럼 본문 중간) · `bottom`(홈·정적 페이지 하단). AdSense 콘솔(광고 › 광고 단위)에서 만든 숫자 ID를 넣고 `ADS_ENABLED`를 `true`로 바꾸면 그 자리에만 광고가 나온다. ID가 빈 자리는 아무것도 그리지 않는다(빈 상자·여백 없음). 자동 광고는 쓰지 않는다. 자리 확인은 주소 뒤에 `?adpreview`.
  자동 광고(페이지 수준 광고)는 코드에서 켜지 않는다 — AdSense 콘솔의 자동 광고도 꺼 둔 상태로 둔다. AdSense 스크립트는 사이트 확인을 위해 항상 `<head>`에 들어간다.

**yangmyeonsaju.kr로 옮길 때**: `SITE_URL`을 `"https://yangmyeonsaju.kr/"`로 바꾸고 `main`에 푸시하면 끝.
빌드가 `dist/CNAME`도 자동으로 만든다. 그 밖에 할 일은 코드 밖의 설정뿐이다 —
저장소 Settings → Pages → Custom domain에 도메인 입력, DNS 연결, `public/ads.txt`가 도메인 루트(`https://yangmyeonsaju.kr/ads.txt`)에서 열리는지 확인, Search Console·AdSense 사이트 목록에 새 도메인 추가.

임시로 다른 주소로 빌드할 때만 환경변수 `SITE_URL=https://…/ npm run build`로 덮어쓸 수 있다.

## 그 밖의 설정 (`src/config.ts`)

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
| `/saju/` | 말투 선택 → 입력 → 고른 모드의 결과 → "반대 버전도 보기" (`?mode=A\|B`, 일주만 `?ilju=갑자`) |
| `/s/{일주}/`, `/s/{일주}/cheer/` | 공유 링크 (빌드 때 120개 생성, noindex). 일주별 미리보기 이미지 `og/ilju/{일주}-{direct\|cheer}.png`(1200×630)를 달고, 열리면 `/saju/?ilju=…&mode=…`로 넘어간다 |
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

일주별 공유 미리보기 이미지는 `scripts/prerender.mjs`가 빌드 때 `@napi-rs/canvas`로 그린다(그림은 `src/lib/scorecard.ts`의 `drawOgCard`, 글꼴은 `pretendard` 패키지의 OTF). 점수는 일주만으로 본 `iljuBaseScore`라 생년월일로 계산한 개인 점수와 다를 수 있고, 일주만으로 들어온 결과 화면에도 같은 값이 나온다.

`public/`의 `favicon.svg`·`favicon.ico`·`favicon-32.png`·`favicon-192.png`·`icon-512.png`·`apple-touch-icon.png`·`og-default.png`(1200×630)는 모두 반반 동그라미 로고예요.
OG 이미지를 바꾸면 `scripts/prerender.mjs`의 `og-default.png?v=2` 숫자를 올려 주세요 (카카오톡·X가 예전 이미지를 캐시해서).

## 문서

- `saju-webapp-spec.md` — 기획 명세서
- `saju-claude-handoff.md` — 단계별 전달 메모
- `saju-webaeb-peurototaib.html` — 프로토타입 (화면·동작 기준)
