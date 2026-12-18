import { useCallback, useEffect, useMemo, useState } from 'react';
import { BASE, MODE_NAME, SITE_NAME, href } from './config';
import { FreeSection, LottoCard, ModeEntryCards, NewYearBanner, ZodiacTodayCard } from './components/Home';
import { Columns, Footer, Header, Page, TabBar } from './components/Layout';
import { Mascot } from './components/Mascot';
import { Result } from './components/Result';
import { SajuForm } from './components/SajuForm';
import { TodayHero } from './components/TodayHero';
import { AdSlot, useToast } from './components/ui';
import { isDataReady, loadSajuData, matchReading, tenGodBody, todayReading, type Mode } from './lib/match';
import { useToday } from './lib/today';
import { iljuOnlyResult, isValidIlju, todayPillar, type BirthInput, type SajuResult } from './lib/saju';

type Route = 'home' | 'saju';

/** 홈(/)과 사주(/saju/)는 한 앱 안에서 페이지를 바꾼다 — 입력한 생년월일을 다시 묻지 않으려고 (메모리에만 보관) */
function routeOf(pathname: string): Route {
  const rest = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, '');
  return /^saju\/?/.test(rest) ? 'saju' : 'home';
}
const parseMode = (v: string | null): Mode | null => (v === 'A' || v === 'B' ? v : null);

const TITLES: Record<Route, string> = {
  home: `${SITE_NAME} — 무료 사주 · 오늘의 운세 · 궁합 · 별자리 · 꿈해몽`,
  saju: `무료 사주 풀이 — ${MODE_NAME.A} · ${MODE_NAME.B} | ${SITE_NAME}`,
};

// 첫 화면을 그리는 동안 풀이 데이터를 미리 받아 둔다
const dataPromise = loadSajuData();

function initial() {
  const q = new URLSearchParams(location.search);
  const ilju = q.get('ilju');
  let route = routeOf(location.pathname);
  // 예전 공유 링크(/?ilju=갑자)는 사주 페이지로 옮긴다
  if (route === 'home' && isValidIlju(ilju)) {
    route = 'saju';
    history.replaceState(null, '', href('saju/') + location.search);
  }
  const shared = route === 'saju' && isValidIlju(ilju) ? iljuOnlyResult(ilju) : null;
  return { route, shared, mode: parseMode(q.get('mode')) ?? (shared ? 'A' : null) };
}

export default function App() {
  const init = useMemo(initial, []);
  // 404 페이지 등에서 /#sec-today로 들어오면 첫 화면을 그린 뒤 그 자리로
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!/^sec-[a-z-]+$/.test(id)) return;
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
  }, []);
  const [route, setRoute] = useState<Route>(init.route);
  const [mode, setMode] = useState<Mode | null>(init.mode);
  /** 홈 오늘 점수용 (생년월일만) */
  const [birth, setBirth] = useState<{ input: BirthInput; result: SajuResult } | null>(null);
  /** 사주 페이지 결과 (시간·성별까지) */
  const [result, setResult] = useState<SajuResult | null>(init.shared);
  const [ready, setReady] = useState(isDataReady);
  const toast = useToast();
  const date = useToday(); // 자정이 지나면 바뀐다 → 오늘의 운세·별자리·행운 번호 다시 계산
  const today = useMemo(() => todayPillar(date), [date]);

  useEffect(() => {
    let alive = true;
    dataPromise.then(() => alive && setReady(true), () => alive && setReady(false));
    return () => { alive = false; };
  }, []);

  const navigate = useCallback((to: Route, opts: { mode?: Mode | null; replace?: boolean } = {}) => {
    const m = opts.mode !== undefined ? opts.mode : mode;
    // 고른 말투는 주소(?mode=)에 남겨 새로고침해도 유지한다. 생년월일은 주소·저장소에 넣지 않는다
    const url = (to === 'home' ? href('') : href('saju/')) + (m ? `?mode=${m}` : '');
    history[opts.replace ? 'replaceState' : 'pushState'](null, '', url);
    setRoute(to);
    if (opts.mode !== undefined) setMode(opts.mode);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [mode]);

  // 뒤로 가기 / 앞으로 가기
  useEffect(() => {
    const onPop = () => {
      setRoute(routeOf(location.pathname));
      setMode(parseMode(new URLSearchParams(location.search).get('mode')));
    };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  // 탭바·헤더의 홈/사주 링크는 페이지를 새로 불러오지 않고 앱 안에서 이동
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[data-spa]') as HTMLAnchorElement | null;
      if (!a) return;
      e.preventDefault();
      a.closest('details')?.removeAttribute('open');
      const to = routeOf(new URL(a.href).pathname);
      navigate(to);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate, result, mode]);

  useEffect(() => {
    document.title = route === 'saju' && result && !result.full ? `내 일주는 ${result.ilju} — 무료 사주 | ${SITE_NAME}` : TITLES[route];
  }, [route, result]);

  const reading = useMemo(() => (result && ready ? matchReading(result) : null), [result, ready]);

  /** 양면 카드: 그 말투를 고른 채로 사주 입력으로 (홈에서 넣은 생년월일은 그대로) */
  function pickMode(m: Mode) {
    navigate('saju', { mode: m });
  }
  /** 홈 오늘 점수 옆 말투 칩: 페이지는 그대로, 말투만 고른다 */
  function pickHomeMode(m: Mode) {
    setMode(m);
    history.replaceState(null, '', href('') + `?mode=${m}`);
  }
  function showResult(r: SajuResult, input: BirthInput) {
    setResult(r);
    setBirth({ input, result: r });
    history.replaceState(null, '', href('saju/') + (mode ? `?mode=${mode}` : ''));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function flip() {
    const next: Mode = mode === 'A' ? 'B' : 'A';
    setMode(next);
    history.replaceState(null, '', href('saju/') + `?mode=${next}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function retry() {
    setResult(null);
    history.replaceState(null, '', href('saju/') + (mode ? `?mode=${mode}` : ''));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  const todayResult = result?.full ? result : birth?.result ?? null;
  // 양면 카드 예시: 생년월일을 넣었으면 내 오늘 풀이 한 줄을 두 말투로
  const todayTr = todayResult && ready ? todayReading(todayResult, today) : null;
  const examples = todayTr ? { A: tenGodBody(todayTr.tenGod, 'A'), B: tenGodBody(todayTr.tenGod, 'B') } : undefined;

  return (
    <>
      <Header current={route} />
      <Page>
        {route === 'home' ? (
          <>
            <NewYearBanner date={date} />
            <TodayHero today={today} date={date} result={todayResult} picked={mode} ready={ready}
              onBirth={(r, input) => {
                setBirth({ input, result: r });
                // 오늘 점수가 나오면 말투 토글은 정통 직설(A)이 기본으로 골라진 상태 — 사주 보기에서 말투 고르기를 다시 묻지 않는다
                if (!mode) setMode('A');
              }}
              onPickMode={pickHomeMode}
              // 홈에서 말투를 골랐으면 말투 고르기를 건너뛰고 시간·성별 입력으로, 안 골랐으면 고르기 화면으로
              onSeeSaju={() => navigate('saju', { mode: mode ?? 'A' })}
              onReset={() => { setBirth(null); setResult(null); }} toast={toast.show}
              modes={<ModeEntryCards onPick={pickMode} examples={examples} lead={examples ? `${todayResult!.ilju}일주의 오늘 풀이를 두 말투로 나란히 놓았어요.` : undefined} />} />
            <LottoCard result={todayResult} date={date} toast={toast.show} />
            <AdSlot slot="homeTop" label="홈 상단 광고 (모바일 320×100 · PC 728×90)" />
            <ZodiacTodayCard result={todayResult} date={date} />
            <FreeSection />
            <Columns />
            <AdSlot slot="bottom" label="페이지 하단 광고" />
          </>
        ) : (
          <div className="pt-6">
            {!mode ? (
              <>
                <header className="pb-1">
                  <p className="kicker m-0">무료 사주 풀이</p>
                  <h1 className="m-0 mt-1 text-[30px] leading-tight font-extrabold tracking-[-0.04em] sm:text-[36px]">어떤 말투로 들을까요?</h1>
                  <p className="m-0 mt-2 text-[16px] text-ink-2">같은 사주를 두 가지로 풀어요. 하나를 고르면 그 버전으로만 보여 드려요.</p>
                </header>
                <ModeEntryCards onPick={pickMode} heading={false} />
              </>
            ) : result && reading ? (
              <Result key={result.ilju + (result.full?.seedKey ?? '')} result={result} reading={reading} mode={mode}
                onFlip={flip} onRetry={retry} toast={toast.show} />
            ) : result ? (
              <Loading label="풀이를 불러오는 중이에요" />
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <Mascot mode={mode} size={40} className="h-10 w-10" />
                    <span className={`tag px-3 py-1 text-[13px] text-white ${mode === 'A' ? 'bg-ju-deep' : 'bg-cheong-deep'}`}>{MODE_NAME[mode]}</span>
                  </span>
                  <button type="button" className="text-[14px] font-semibold text-muted underline-offset-4 hover:underline" onClick={() => navigate('saju', { mode: null, replace: true })}>
                    말투 바꾸기
                  </button>
                </div>
                <SajuForm key={birth ? 'prefill' : 'empty'} initial={birth?.input} onResult={showResult}
                  title={birth ? '시간·성별만 더하면 끝' : '생년월일을 알려 주세요'}
                  desc={birth ? '홈에서 넣은 생년월일을 그대로 가져왔어요. 태어난 시간을 알면 더 자세히 볼 수 있어요.' : '생년월일은 이 브라우저 안에서만 계산하고, 어디에도 보내거나 저장하지 않아요.'}
                  submitLabel={`${MODE_NAME[mode]} 보기`} />
              </>
            )}
          </div>
        )}
      </Page>
      <Footer />
      <TabBar current={route} />
      {toast.node}
    </>
  );
}

/** 풀이 데이터(약 260KB)를 받는 동안 보여 주는 로딩 표시 */
function Loading({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center justify-center gap-4 py-24">
      <span className="h-12 w-12 animate-spin rounded-full border-4 border-paper-2 border-t-ju" aria-hidden />
      <p className="m-0 text-[15px] font-semibold text-muted">{label}</p>
    </div>
  );
}
