import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { MemoryPhoto } from '../config/partyConfig';

export interface LightboxSession {
  photos: MemoryPhoto[];
  index: number;
  title?: string;
}

interface PhotoLightboxProps {
  session: LightboxSession | null;
  triggerEl: HTMLElement | null;
  onClose: () => void;
  onIndexChange: (nextIndex: number) => void;
}

/**
 * 하이라이트 스트립과 추억 갤러리가 공유하는 단일 접근성 라이트박스입니다.
 * - 열기 240ms(expo-out) / 닫기 160ms(중단 가능) 전환
 * - 열기 시 닫기 버튼 포커스 이동, 닫기 시 원래 트리거 버튼으로 포커스 자동 복귀
 * - 좌우 버튼 · 키보드 방향키 · 영역 클릭 · 터치 스와이프 시 방향성 슬라이드 전환
 */
export function PhotoLightbox({
  session,
  triggerEl,
  onClose,
  onIndexChange,
}: PhotoLightboxProps) {
  const isOpen = session !== null;
  const [cachedSession, setCachedSession] = useState<LightboxSession | null>(session);
  const [flipDirection, setFlipDirection] = useState<'none' | 'next' | 'prev'>('none');
  const [flipSeq, setFlipSeq] = useState(0);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const justSwipedRef = useRef(false);
  const wasOpenRef = useRef(false);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (session) {
      setCachedSession(session);
    }
  }, [session]);

  useEffect(() => {
    if (isOpen && triggerEl) {
      lastTriggerRef.current = triggerEl;
    }
  }, [isOpen, triggerEl]);

  const activeSession = session ?? cachedSession;
  const count = activeSession?.photos.length ?? 0;
  const activeIndex = activeSession?.index ?? 0;
  const activePhoto = activeSession ? activeSession.photos[activeIndex] ?? null : null;

  const showPrev = useCallback(() => {
    if (!session || session.photos.length <= 1) return;
    setFlipDirection('prev');
    setFlipSeq((seq) => seq + 1);
    onIndexChange((session.index - 1 + session.photos.length) % session.photos.length);
  }, [session, onIndexChange]);

  const showNext = useCallback(() => {
    if (!session || session.photos.length <= 1) return;
    setFlipDirection('next');
    setFlipSeq((seq) => seq + 1);
    onIndexChange((session.index + 1) % session.photos.length);
  }, [session, onIndexChange]);

  const handleStageClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      if (count <= 1) return;
      if (justSwipedRef.current) {
        justSwipedRef.current = false;
        return;
      }
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      if (clickX < rect.width / 2) {
        showPrev();
      } else {
        showNext();
      }
    },
    [count, showPrev, showNext],
  );

  // 배경 스크롤 잠금 + 키보드 탐색 + 포커스 진입/복귀 관리
  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        setFlipDirection('none');
        const target = lastTriggerRef.current;
        if (target && target.isConnected) {
          target.focus({ preventScroll: true });
        }
      }
      return;
    }

    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusRaf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusRaf);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, showPrev, showNext]);

  const counterText = activeSession?.title
    ? `${activeSession.title} · ${activeIndex + 1} / ${count}`
    : `${activeIndex + 1} / ${count}`;

  const imgFlipClass =
    flipDirection === 'next'
      ? 'photo-lightbox__img--next'
      : flipDirection === 'prev'
        ? 'photo-lightbox__img--prev'
        : '';

  const content = (
    <div
      id="photo-lightbox"
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-label={
        activeSession?.title
          ? `${activeSession.title} 사진 크게 보기`
          : '사진 크게 보기'
      }
      className={`photo-lightbox ${isOpen ? 'is-open' : ''}`}
      onClick={onClose}
      onTouchStart={(e) => {
        if (!isOpen) return;
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (!isOpen || touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (delta > 45) {
          justSwipedRef.current = true;
          showPrev();
        } else if (delta < -45) {
          justSwipedRef.current = true;
          showNext();
        }
      }}
    >
      <div className="photo-lightbox__panel">
        {/* 상단 카운터 및 닫기 버튼 */}
        <div
          className="mx-auto flex w-full max-w-[560px] items-center justify-between px-4 py-3"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-meta font-semibold tabular-nums text-[#f8f4ec]">
            {activeSession ? counterText : ''}
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            tabIndex={isOpen ? 0 : -1}
            aria-label="사진 닫기"
            className="pressable flex min-h-[48px] min-w-[48px] cursor-pointer items-center justify-center rounded-full bg-white/12 text-[#f8f4ec] hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7c582]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* 중앙 원본 비율 이미지 */}
        <div
          className={`relative flex flex-1 select-none items-center justify-center overflow-hidden px-3 pb-4 ${
            count > 1 ? 'cursor-pointer' : ''
          }`}
          onClick={handleStageClick}
          title={count > 1 ? '왼쪽 클릭: 이전 사진 / 오른쪽 클릭: 다음 사진' : undefined}
        >
          {activePhoto && (
            <img
              key={`${activePhoto.src}-${flipSeq}`}
              src={activePhoto.src}
              alt={activePhoto.alt}
              draggable={false}
              className={`max-h-[76dvh] max-w-full rounded-xl object-contain ${imgFlipClass}`}
            />
          )}
        </div>

        {/* 하단 이전/다음 탐색 바 */}
        {count > 1 && (
          <div
            className="mx-auto flex w-full max-w-[430px] items-center justify-between gap-3 px-5 pt-2 pb-[max(20px,env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={showPrev}
              tabIndex={isOpen ? 0 : -1}
              aria-label="이전 사진"
              className="pressable text-body flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/12 px-4 font-semibold text-[#f8f4ec] hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7c582]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              <span>이전</span>
            </button>

            <button
              type="button"
              onClick={showNext}
              tabIndex={isOpen ? 0 : -1}
              aria-label="다음 사진"
              className="pressable text-body flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/12 px-4 font-semibold text-[#f8f4ec] hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e7c582]"
            >
              <span>다음</span>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
