import { useCallback, useEffect, useRef, useState } from 'react';
import { PARTY_CONFIG } from './config/partyConfig';
import { BgmPlayer, type BgmPlayerHandle } from './components/BgmPlayer';
import { BottomActionBar } from './components/BottomActionBar';
import { CountdownSection } from './components/CountdownSection';
import { DetailsAndTimelineSection } from './components/DetailsAndTimelineSection';
import { DirectionsSection } from './components/DirectionsSection';
import { HeroSection } from './components/HeroSection';
import { IntroSplash } from './components/IntroSplash';
import { YearEndLetterSection } from './components/YearEndLetterSection';

export function App() {
  const hasIntroSplash = Boolean(
    PARTY_CONFIG.INTRO_SPLASH?.enabled &&
      PARTY_CONFIG.INTRO_SPLASH.items.some((item) => Boolean(item.src.trim())),
  );
  const [hasEntered, setHasEntered] = useState(!hasIntroSplash);
  const [toastText, setToastText] = useState<string>('');
  const [toastOpen, setToastOpen] = useState(false);
  const toastTimerRef = useRef<number | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const bgmPlayerRef = useRef<BgmPlayerHandle | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = PARTY_CONFIG.CURRENT_THEME;
    document.title = `${PARTY_CONFIG.EVENT_TITLE} | ${PARTY_CONFIG.HOST_NAME}`;
  }, []);

  // 상단 읽기 진행 헤어라인 (GPU scaleX 전용, 스크롤 리렌더 없음)
  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastText(message);
    setToastOpen(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastOpen(false);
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

  const handleOpenStart = useCallback(() => {
    bgmPlayerRef.current?.playFromStart();
  }, []);

  const handleEnterInvitation = useCallback(() => {
    setHasEntered(true);
  }, []);

  return (
    <div
      data-theme={PARTY_CONFIG.CURRENT_THEME}
      className="desktop-stage min-h-dvh w-full md:py-8"
    >
      {!hasEntered && PARTY_CONFIG.INTRO_SPLASH && (
        <IntroSplash
          year={PARTY_CONFIG.EVENT_YEAR}
          splash={PARTY_CONFIG.INTRO_SPLASH}
          bgmTitle={PARTY_CONFIG.BGM?.src?.trim() ? PARTY_CONFIG.BGM.title : undefined}
          onOpenStart={handleOpenStart}
          onEnter={handleEnterInvitation}
        />
      )}

      <div className="invite-shell relative mx-auto min-h-dvh w-full max-w-[430px] overflow-x-clip pb-24 md:min-h-0 md:rounded-[28px] md:pb-0">
        <div className="scroll-progress" aria-hidden="true">
          <div ref={progressBarRef} className="scroll-progress__bar" />
        </div>
        <BgmPlayer
          ref={bgmPlayerRef}
          bgm={PARTY_CONFIG.BGM}
          active={hasEntered}
          onToast={showToast}
        />

        <HeroSection config={PARTY_CONFIG} active={hasEntered} />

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

        {/* 복사 · 공유 · 일정 저장 피드백 토스트 (부드러운 등장/퇴장 및 재트리거 중단 지원) */}
        <div
          role="status"
          aria-live="polite"
          aria-hidden={!toastOpen}
          className={`invite-toast text-meta ${toastOpen ? 'is-open' : ''}`}
        >
          {toastText}
        </div>
      </div>
    </div>
  );
}

export default App;
