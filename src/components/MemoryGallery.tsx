import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X } from 'lucide-react';
import type { MemoryPhoto } from '../config/partyConfig';

interface MemoryGalleryProps {
  photos: MemoryPhoto[];
}

const INITIAL_VISIBLE_COUNT = 7;

/**
 * 추억이 담긴 사진 갤러리 컴포넌트입니다.
 * - 기본으로 대표 1장 + 6장(총 7장)을 먼저 보여주고, 더 보기 버튼으로 전체 사진을 펼칠 수 있습니다.
 * - 펼친 상태에서 총 개수가 짝수(예: 18장)이면 첫 번째와 마지막 사진을 와이드 컷으로 배치해 빈 칸을 없앱니다.
 * - 어떤 사진을 탭해도 라이트박스에서 전체 사진(1 / N ~ N / N)을 스와이프·좌우 버튼으로 감상할 수 있습니다.
 */
export function MemoryGallery({ photos }: MemoryGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = photos.length;
  const canCollapse = count > INITIAL_VISIBLE_COUNT;
  const visiblePhotos = canCollapse && !isExpanded ? photos.slice(0, INITIAL_VISIBLE_COUNT) : photos;
  const visibleCount = visiblePhotos.length;

  const hasFeaturedFirst = visibleCount > 2;
  const hasClosingWide = hasFeaturedFirst && visibleCount % 2 === 0;

  const closeLightbox = useCallback(() => setActiveIndex(null), []);
  const showPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev - 1 + count) % count));
  }, [count]);
  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % count));
  }, [count]);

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
  const hiddenCount = count - visibleCount;

  return (
    <div className="mt-7">
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-center gap-2">
          <Camera
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--accent-primary)' }}
            aria-hidden="true"
          />
          <h3
            className="text-[17px] font-bold tracking-[-0.015em]"
            style={{ color: 'var(--text-primary)' }}
          >
            함께 쌓은 추억
          </h3>
        </div>
        <span className="text-[13px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
          사진 {count}장 · 눌러서 크게 보기
        </span>
      </div>

      <div
        className={`mt-3.5 grid gap-2.5 ${visibleCount === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}
      >
        {visiblePhotos.map((photo, idx) => {
          const isFeatured = hasFeaturedFirst && idx === 0;
          const isClosing = hasClosingWide && idx === visibleCount - 1;
          const isWide = isFeatured || isClosing;

          return (
            <button
              key={`${photo.src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`${photo.alt} 크게 보기`}
              className={`group relative block min-h-[48px] w-full cursor-pointer overflow-hidden rounded-2xl border p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isWide ? 'col-span-2' : ''
              }`}
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                outlineColor: 'var(--accent-primary)',
              }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="eager"
                decoding="async"
                className={`w-full object-cover transition-transform duration-200 group-hover:scale-[1.02] ${
                  isFeatured
                    ? 'aspect-[4/3] object-center'
                    : isClosing
                      ? 'aspect-[16/10] object-center'
                      : 'aspect-[4/5] object-top'
                }`}
              />
              {photo.caption && (
                <span
                  className="block px-3 py-2 text-[13px] leading-[1.4]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {photo.caption}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {canCollapse && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="mt-3 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 text-[15px] font-semibold transition-colors duration-200"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            color: 'var(--accent-primary)',
          }}
        >
          {isExpanded ? (
            <>
              <span>사진 접기</span>
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            </>
          ) : (
            <>
              <span>추억 사진 {hiddenCount}장 더 보기 (전체 {count}장)</span>
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            </>
          )}
        </button>
      )}

      {/* 전체 화면 라이트박스 모달 */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="추억 사진 크게 보기"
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
            if (delta > 45) showPrev();
            if (delta < -45) showNext();
          }}
        >
          {/* 상단 바 */}
          <div
            className="flex items-center justify-between px-4 py-3"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-[14px] font-semibold tabular-nums text-[#f8f4ec]">
              {activeIndex + 1} / {count}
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

          {/* 중앙 원본 비율 이미지 */}
          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden px-3 pb-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              className="max-h-[76dvh] max-w-full rounded-xl object-contain"
            />
          </div>

          {/* 하단 이전/다음 탐색 바 */}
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
        </div>
      )}
    </div>
  );
}
