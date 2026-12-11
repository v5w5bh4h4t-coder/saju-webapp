import { useEffect, useMemo, useState } from 'react';
import { Feed, FreeSection } from './components/Feed';
import { Columns, Footer, Header } from './components/Layout';
import { Result } from './components/Result';
import { SajuForm } from './components/SajuForm';
import { TodayHero } from './components/TodayHero';
import { AdSlot, useToast } from './components/ui';
import { isDataReady, loadSajuData, matchReading, type Mode } from './lib/match';
import { iljuOnlyResult, isValidIlju, todayPillar, type SajuResult } from './lib/saju';
import { computeScores } from './lib/score';

function initialResult(): SajuResult | null {
  const code = new URLSearchParams(location.search).get('ilju');
  return isValidIlju(code) ? iljuOnlyResult(code) : null;
}

const BASE_TITLE = document.title;
// 첫 화면을 그리는 동안 풀이 데이터를 미리 받아 둔다
const dataPromise = loadSajuData();

export default function App() {
  const [result, setResult] = useState<SajuResult | null>(initialResult);
  const [mode, setMode] = useState<Mode>('A');
  const [ready, setReady] = useState(isDataReady);
  useEffect(() => {
    let alive = true;
    dataPromise.then(() => alive && setReady(true), () => alive && setReady(false));
    return () => { alive = false; };
  }, []);
  const toast = useToast();
  const date = useMemo(() => new Date(), []);
  const today = useMemo(() => todayPillar(date), [date]);

  // 결과 객체는 한 번만 계산 — 모드 전환은 텍스트 필드만 바꾼다
  const reading = useMemo(() => (result && ready ? matchReading(result) : null), [result, ready]);
  const scores = useMemo(() => (result ? computeScores(result) : null), [result]);

  useEffect(() => {
    document.title = result && !result.full ? `내 일주는 ${result.ilju} — 무료 팩폭 사주` : BASE_TITLE;
  }, [result]);

  // ?ilju= 로 들어오면 입력 폼을 건너뛰고 결과로 바로 이동
  useEffect(() => {
    if (ready && result && !result.full) requestAnimationFrame(() => scrollTo('sec-result'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function goForm() {
    scrollTo('sec-input');
    window.setTimeout(() => document.querySelector<HTMLInputElement>('#sec-input input')?.focus({ preventScroll: true }), 450);
  }
  function go(id: string, needsFull?: boolean) {
    const resultSection = id.startsWith('sec-') && !['sec-today', 'sec-input', 'sec-free', 'sec-columns', 'sec-feed'].includes(id);
    if ((needsFull && !result?.full) || (resultSection && !result)) return goForm();
    if (id === 'sec-input') return goForm();
    scrollTo(id);
  }
  function showResult(r: SajuResult) {
    setResult(r);
    if (r.full && location.search) history.replaceState(null, '', location.pathname + location.hash);
    dataPromise.then(() => requestAnimationFrame(() => scrollTo('sec-result')));
  }

  return (
    <>
      <Header go={go} />
      <main className="mx-auto max-w-[1040px] px-4 sm:px-6">
        <TodayHero today={today} date={date} result={ready ? result : null} mode={mode} onStart={goForm} onSeeResult={() => scrollTo('sec-result')} />
        <AdSlot slot="top" label="상단 배너 광고 (모바일 320×100 · PC 728×90)" />
        <div className="mx-auto max-w-[720px]">
          <SajuForm onResult={showResult} />
        </div>
        {result && reading && (
          <Result
            key={result.ilju + (result.full?.seedKey ?? '')}
            result={result} reading={reading} scores={scores} mode={mode} setMode={setMode}
            onRetry={goForm} toast={toast.show}
          />
        )}
        <Feed result={result} go={go} />
        <FreeSection onPick={(code) => showResult(iljuOnlyResult(code))} />
        <AdSlot slot="bottom" label="하단 배너 광고" />
        <Columns />
      </main>
      <Footer />
      {toast.node}
    </>
  );
}
