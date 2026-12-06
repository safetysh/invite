import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { MemoryPhoto } from '../config/partyConfig';

interface MemoryGalleryProps {
  photos: MemoryPhoto[];
}

/**
 * 추억이 담긴 사진 갤러리 컴포넌트입니다.
 * - 홀수 장(예: 11장)일 때 첫 번째 사진을 2열 와이드 대표 컷으로 배치해 빈 칸 없이 정돈합니다.
 * - 각 사진을 탭하면 전체 화면 라이트박스로 원본 비율 감상 및 스와이프/좌우 탐색을 지원합니다.
 */
export function MemoryGallery({ photos }: MemoryGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const count = photos.length;
  const hasFeaturedFirst = count > 2 && count % 2 === 1;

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
        className={`mt-3.5 grid gap-2.5 ${count === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}
      >
        {photos.map((photo, idx) => {
          const isFeatured = hasFeaturedFirst && idx === 0;
          return (
            <button
              key={`${photo.src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`${photo.alt} 크게 보기`}
              className={`group relative block min-h-[48px] w-full cursor-pointer overflow-hidden rounded-2xl border p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isFeatured ? 'col-span-2' : ''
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
                  isFeatured ? 'aspect-[4/3] object-center' : 'aspect-[4/5] object-top'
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
