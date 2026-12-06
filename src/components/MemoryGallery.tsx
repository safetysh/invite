import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X } from 'lucide-react';
import type { MemoryPhoto } from '../config/partyConfig';

interface MemoryGalleryProps {
  photos: MemoryPhoto[];
}

const INITIAL_VISIBLE_COUNT = 8;
const LOAD_MORE_STEP = 20;

/**
 * 업로드 순서를 전혀 바꾸지 않고도 2열 그리드에 빈 칸이 생기지 않도록
 * 각 사진의 1열/2열(풀폭) 배치 여부를 계산합니다.
 */
function computeSpanFlags(photos: MemoryPhoto[]): boolean[] {
  const spans: boolean[] = [];
  let colInRow = 0;

  for (let i = 0; i < photos.length; i++) {
    const isExplicitWide = photos[i].layout === 'wide';
    if (isExplicitWide) {
      spans.push(true);
      colInRow = 0;
      continue;
    }

    if (colInRow === 0) {
      const nextIsWideOrEnd = i + 1 >= photos.length || photos[i + 1].layout === 'wide';
      if (nextIsWideOrEnd) {
        // 바로 다음이 와이드 사진이거나 마지막 사진이면 단독 1장을 풀폭으로 채워 빈 칸 제거
        spans.push(true);
        colInRow = 0;
      } else {
        spans.push(false);
        colInRow = 1;
      }
    } else {
      spans.push(false);
      colInRow = 0;
    }
  }

  return spans;
}

/**
 * 2열 그리드에서 잘리는 경계에 1칸만 남지 않도록 표시 개수를 행 경계에 맞춥니다.
 */
function getAlignedVisibleCount(photos: MemoryPhoto[], targetCount: number): number {
  const limit = Math.min(targetCount, photos.length);
  const fullSpans = computeSpanFlags(photos);
  let colInRow = 0;

  for (let i = 0; i < limit; i++) {
    colInRow = fullSpans[i] ? 0 : (colInRow + 1) % 2;
  }

  if (colInRow === 1 && limit < photos.length && !fullSpans[limit]) {
    return limit + 1;
  }
  return limit;
}

/**
 * 추억이 담긴 사진 갤러리 컴포넌트입니다.
 * - 업로드한 순서 그대로 표시하며, 초기 8장 이후 20장씩 쾌적하게 펼쳐 볼 수 있습니다.
 * - 어떤 사진을 탭해도 라이트박스에서 전체 사진(1 / N ~ N / N)을 스와이프·좌우 버튼으로 감상할 수 있습니다.
 */
export function MemoryGallery({ photos }: MemoryGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [visibleLimit, setVisibleLimit] = useState<number>(INITIAL_VISIBLE_COUNT);
  const touchStartX = useRef<number | null>(null);
  const justSwipedRef = useRef(false);

  const count = photos.length;
  const alignedCount = getAlignedVisibleCount(photos, visibleLimit);
  const visiblePhotos = photos.slice(0, alignedCount);
  const visibleSpans = computeSpanFlags(visiblePhotos);
  const visibleCount = visiblePhotos.length;
  const remainingCount = count - visibleCount;
  const isExpanded = visibleCount > INITIAL_VISIBLE_COUNT;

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
    [showPrev, showNext],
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
  const nextStepCount = Math.min(LOAD_MORE_STEP, remainingCount);

  return (
    <div className="mt-10">
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-center gap-2">
          <Camera
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--accent-primary)' }}
            aria-hidden="true"
          />
          <h3
            className="text-heading font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            함께 쌓은 추억
          </h3>
        </div>
        <span className="text-meta tabular-nums" style={{ color: 'var(--text-muted)' }}>
          {count}장 · 크게 보기
        </span>
      </div>

      <div
        className={`mt-4 grid gap-2.5 ${visibleCount === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}
      >
        {visiblePhotos.map((photo, idx) => {
          const isWide = visibleSpans[idx];
          const isLandscapeWide = photo.layout === 'wide';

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
                className={`ease-editorial w-full object-cover transition-transform duration-200 group-hover:scale-[1.02] ${
                  isLandscapeWide
                    ? 'max-h-[320px] object-center'
                    : isWide
                      ? 'max-h-[380px] object-top'
                      : 'aspect-[4/5] object-top'
                }`}
              />
              {photo.caption && (
                <span
                  className="text-meta block px-3 py-2"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {photo.caption}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {(remainingCount > 0 || isExpanded) && (
        <div className="mt-3.5 flex gap-2.5">
          {remainingCount > 0 && (
            <button
              type="button"
              onClick={() => setVisibleLimit((prev) => Math.min(count, prev + LOAD_MORE_STEP))}
              className="text-body ease-editorial flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 font-semibold transition-colors duration-200 hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-primary)',
              }}
            >
              <span>
                사진 {nextStepCount}장 더 보기 ({visibleCount}/{count})
              </span>
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          )}

          {isExpanded && (
            <button
              type="button"
              onClick={() => setVisibleLimit(INITIAL_VISIBLE_COUNT)}
              className={`text-body ease-editorial flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 font-semibold transition-colors duration-200 hover:opacity-90 ${
                remainingCount === 0 ? 'flex-1' : 'shrink-0'
              }`}
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <span>접기</span>
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* 전체 화면 라이트박스 모달 */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="추억 사진 크게 보기"
          className="fixed inset-0 z-50 flex flex-col text-[#f8f4ec]"
          style={{ backgroundColor: '#060912' }}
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

          {/* 중앙 원본 비율 이미지 (좌·우 여백 및 영역 클릭으로 이전/다음 이동) */}
          <div
            className="relative flex flex-1 cursor-pointer select-none items-center justify-center overflow-hidden px-3 pb-4"
            onClick={handleStageClick}
            title="왼쪽 클릭: 이전 사진 / 오른쪽 클릭: 다음 사진"
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              draggable={false}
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
