import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import type { MemoryPhoto } from '../config/partyConfig';

interface HonoreeHighlightStripProps {
  ownerName: string;
  accentVar: string;
  photos: MemoryPhoto[];
}

/**
 * 주인공 스포트라이트 카드 내부에 표시되는 하이라이트 포토 스트립과
 * 전체 화면 라이트박스(스와이프 · 좌우 탐색 지원) 컴포넌트입니다.
 */
export function HonoreeHighlightStrip({
  ownerName,
  accentVar,
  photos,
}: HonoreeHighlightStripProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const justSwipedRef = useRef(false);
  const count = photos.length;

  const closeLightbox = useCallback(() => setActiveIndex(null), []);
  const showPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev - 1 + count) % count));
  }, [count]);
  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % count));
  }, [count]);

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

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  if (count === 0) return null;

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;
  const gridColsClass = count === 1 ? 'grid-cols-1' : count === 2 ? 'grid-cols-2' : 'grid-cols-3';

  return (
    <div
      className="mt-4 border-t pt-4"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p
          className="flex items-center gap-1.5 text-[13px] font-semibold"
          style={{ color: accentVar }}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{ownerName} 하이라이트</span>
        </p>
        <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
          눌러서 크게 보기
        </span>
      </div>

      <div className={`grid gap-2 ${gridColsClass}`}>
        {photos.map((photo, idx) => (
          <button
            key={`${photo.src}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`${photo.alt} 크게 보기`}
            className="group relative block min-h-[48px] w-full cursor-pointer overflow-hidden rounded-xl border p-0 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              borderColor: 'var(--border-subtle)',
              outlineColor: accentVar,
            }}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading="eager"
              decoding="async"
              className="aspect-[3/4] w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${ownerName} 하이라이트 사진 크게 보기`}
          className="fixed inset-0 z-50 flex flex-col text-[#f8f4ec]"
          style={{ backgroundColor: 'rgba(6, 9, 18, 0.96)' }}
          onClick={closeLightbox}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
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
          <div
            className="flex items-center justify-between px-4 py-3"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-[14px] font-semibold tabular-nums text-[#f8f4ec]">
              {ownerName} · {activeIndex + 1} / {count}
            </span>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="사진 닫기"
              className="flex min-h-[48px] min-w-[48px] cursor-pointer items-center justify-center rounded-full bg-white/10 text-[#f8f4ec] transition-colors duration-200 hover:bg-white/20"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className={`relative flex flex-1 select-none items-center justify-center overflow-hidden px-3 pb-4 ${
              count > 1 ? 'cursor-pointer' : ''
            }`}
            onClick={handleStageClick}
            title={count > 1 ? '왼쪽 클릭: 이전 사진 / 오른쪽 클릭: 다음 사진' : undefined}
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              draggable={false}
              className="max-h-[76dvh] max-w-full rounded-xl object-contain"
            />
          </div>

          {count > 1 && (
            <div
              className="flex items-center justify-between gap-4 px-5 pt-2 pb-[max(20px,env(safe-area-inset-bottom))]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={showPrev}
                aria-label="이전 사진"
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/12 px-4 text-[15px] font-semibold text-[#f8f4ec] transition-colors duration-200 hover:bg-white/20"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                <span>이전</span>
              </button>

              <button
                type="button"
                onClick={showNext}
                aria-label="다음 사진"
                className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/12 px-4 text-[15px] font-semibold text-[#f8f4ec] transition-colors duration-200 hover:bg-white/20"
              >
                <span>다음</span>
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
