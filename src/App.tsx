import { useCallback, useEffect, useRef, useState } from 'react';
import { PARTY_CONFIG } from './config/partyConfig';
import { BgmPlayer } from './components/BgmPlayer';
import { BottomActionBar } from './components/BottomActionBar';
import { CountdownSection } from './components/CountdownSection';
import { DetailsAndTimelineSection } from './components/DetailsAndTimelineSection';
import { DirectionsSection } from './components/DirectionsSection';
import { HeroSection } from './components/HeroSection';
import { YearEndLetterSection } from './components/YearEndLetterSection';

export function App() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = PARTY_CONFIG.CURRENT_THEME;
    document.title = `${PARTY_CONFIG.EVENT_TITLE} | ${PARTY_CONFIG.HOST_NAME}`;
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  return (
    <div
      data-theme={PARTY_CONFIG.CURRENT_THEME}
      className="min-h-dvh w-full md:py-8"
      style={{ backgroundColor: 'var(--bg-backdrop)' }}
    >
      <div className="invite-shell relative mx-auto min-h-dvh w-full max-w-[430px] overflow-x-clip pb-28 md:min-h-0 md:rounded-[28px] md:border md:border-[var(--border-subtle)]">
        <BgmPlayer bgm={PARTY_CONFIG.BGM} onToast={showToast} />
        <HeroSection config={PARTY_CONFIG} />

        <main>
          <YearEndLetterSection config={PARTY_CONFIG} />
          <CountdownSection config={PARTY_CONFIG} />
          <DetailsAndTimelineSection config={PARTY_CONFIG} />
          <DirectionsSection config={PARTY_CONFIG} onToast={showToast} />
        </main>

        <footer
          className="text-meta border-t px-5 py-8 text-center"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <p className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {PARTY_CONFIG.HOST_NAME}
          </p>
          <p className="font-display mt-1 tracking-[0.04em]">
            {PARTY_CONFIG.EVENT_YEAR} Year-End · Farewell &amp; Birthday Night
          </p>
        </footer>

        <BottomActionBar config={PARTY_CONFIG} onToast={showToast} />

        {/* 복사 · 공유 · 일정 저장 피드백 토스트 */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="animate-toast text-meta fixed inset-x-0 bottom-[86px] z-40 mx-auto w-[calc(100%-32px)] max-w-[398px] rounded-xl px-4 py-3 text-center font-semibold shadow-lg"
            style={{
              backgroundColor: 'var(--toast-bg)',
              color: 'var(--toast-text)',
            }}
          >
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
