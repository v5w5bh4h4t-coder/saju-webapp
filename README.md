# 팩폭사주 · 내편사주 — 무료 사주 웹앱

정적 사이트(Vite + React + TypeScript + Tailwind CSS v4). 서버·DB·로그인·AI API 없음.
사주 계산은 브라우저에서 [`manseryeok`](https://www.npmjs.com/package/manseryeok)(KASI 정본 기반)로만 한다.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm test         # 계산·매칭·점수·공유 테스트 (vitest)
npm run build    # dist/ 정적 빌드 (GitHub Pages / Cloudflare Pages)
```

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
  components/           # TodayHero, SajuForm, Result, FiveElements, ShareCard, Feed, Layout, ui
```

## 문서

- `saju-webapp-spec.md` — 기획 명세서
- `saju-claude-handoff.md` — 단계별 전달 메모
- `saju-webaeb-peurototaib.html` — 프로토타입 (화면·동작 기준)
