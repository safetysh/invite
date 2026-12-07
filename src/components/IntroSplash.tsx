import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MailOpen, Music2 } from 'lucide-react';
import type { IntroSplashConfig } from '../config/partyConfig';
import { HeroYearEndArtwork } from './FallbackIllustrations';

interface IntroSplashProps {
  year: string;
  splash: IntroSplashConfig;
  bgmTitle?: string;
  onOpenStart?: () => void;
  onEnter: () => void;
}

/**
 * 초대장 본문 진입 전에 두 주인공의 GIF를 상·하 풀폭으로 먼저 보여주고,
 * '초대장 열기' 버튼 클릭 시 부드럽게 본문으로 전환하는 오프닝 화면입니다.
 */
export function IntroSplash({ year, splash, bgmTitle, onOpenStart, onEnter }: IntroSplashProps) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [failedIndexes, setFailedIndexes] = useState<Record<number, boolean>>({});
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const finishedRef = useRef(false);

  const visibleItems = splash.items.filter((item, idx) => Boolean(item.src.trim()) && !failedIndexes[idx]);

  // 배경 스크롤 잠금 및 다이얼로그 초기 포커스 (마우스/터치 진입 시 버튼 포커스 링 미노출)
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      dialogRef.current?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const finishEnter = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onEnter();
  };

  const handleOpenClick = () => {
    if (isLeaving) return;
    onOpenStart?.();
    setIsLeaving(true);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(finishEnter, prefersReduced ? 170 : 290);
  };

  // 모든 이미지가 로드 실패하면 즉시 본문으로 안전 진입
  useEffect(() => {
    if (visibleItems.length === 0) {
      finishEnter();
    }
  });

  if (visibleItems.length === 0) return null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="초대장 오프닝"
      className={`intro-splash desktop-stage outline-none md:py-8 ${isLeaving ? 'is-leaving' : ''}`}
      onTransitionEnd={(e) => {
        if (isLeaving && e.target === e.currentTarget && e.propertyName === 'opacity') {
          finishEnter();
        }
      }}
    >
      <div className="intro-splash__card invite-shell hero-atmosphere relative mx-auto my-auto flex min-h-dvh w-full max-w-[430px] flex-col justify-center px-5 py-7 md:min-h-0 md:rounded-[28px]">
        <div className="hero-enter hero-enter-1 mb-4">
          <HeroYearEndArtwork year={year} />
        </div>

        <div className="flex flex-col gap-3.5">
          {splash.items.map((item, idx) => {
            if (!item.src.trim() || failedIndexes[idx]) return null;
            const accentVar =
              item.accent === 'secondary' ? 'var(--accent-secondary)' : 'var(--accent-primary)';
            return (
              <figure
                key={`${item.src}-${idx}`}
                className={`hero-enter ${idx === 0 ? 'hero-enter-2' : 'hero-enter-3'} m-0 overflow-hidden rounded-2xl`}
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="eager"
                    decoding="async"
                    onError={() =>
                      setFailedIndexes((prev) => ({
                        ...prev,
                        [idx]: true,
                      }))
                    }
                    className="h-full w-full object-cover object-center"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-9"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(12, 17, 32, 0.72) 0%, transparent 100%)',
                    }}
                    aria-hidden="true"
                  />
                </div>
                {(item.roleLabel || item.label) && (
                  <figcaption className="flex items-baseline gap-2 px-4 py-2.5">
                    {item.roleLabel && (
                      <span
                        className="text-meta shrink-0 font-semibold"
                        style={{ color: accentVar }}
                      >
                        {item.roleLabel}
                      </span>
                    )}
                    {item.roleLabel && item.label && (
                      <span aria-hidden="true" style={{ color: 'var(--border-strong)' }}>
                        ·
                      </span>
                    )}
                    {item.label && (
                      <span
                        className="text-body truncate font-bold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.label}
                      </span>
                    )}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>

        <div className="hero-enter hero-enter-4 mt-5">
          <button
            type="button"
            onClick={handleOpenClick}
            className="pressable text-body flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 font-bold hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-on-primary)',
              outlineColor: 'var(--accent-primary)',
            }}
          >
            <MailOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{splash.buttonLabel || '초대장 열기'}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>

          {bgmTitle && (
            <p
              className="text-meta mt-3 flex items-center justify-center gap-1.5 text-center"
              style={{ color: 'var(--text-muted)' }}
            >
              <Music2
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: 'var(--accent-primary)' }}
                aria-hidden="true"
              />
              <span>{bgmTitle}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
