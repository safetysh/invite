import { useState } from 'react';
import { Camera, ChevronDown, ChevronUp } from 'lucide-react';
import type { MemoryPhoto } from '../config/partyConfig';

interface MemoryGalleryProps {
  photos: MemoryPhoto[];
  onOpenLightbox: (index: number, triggerEl: HTMLElement) => void;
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
 * - 업로드한 순서 그대로 표시하며, 초기 8장은 즉시 로드하고 이후 배치는 지연 로딩 + 순차 등장으로 쾌적하게 펼쳐 볼 수 있습니다.
 * - 어떤 사진을 탭해도 상위 통합 라이트박스에서 전체 사진(1 / N ~ N / N)을 감상할 수 있습니다.
 */
export function MemoryGallery({ photos, onOpenLightbox }: MemoryGalleryProps) {
  const [visibleLimit, setVisibleLimit] = useState<number>(INITIAL_VISIBLE_COUNT);
  const [newlyAddedStart, setNewlyAddedStart] = useState<number>(-1);

  const count = photos.length;
  const alignedCount = getAlignedVisibleCount(photos, visibleLimit);
  const visiblePhotos = photos.slice(0, alignedCount);
  const visibleSpans = computeSpanFlags(visiblePhotos);
  const visibleCount = visiblePhotos.length;
  const remainingCount = count - visibleCount;
  const isExpanded = visibleCount > INITIAL_VISIBLE_COUNT;

  if (count === 0) return null;

  const nextStepCount = Math.min(LOAD_MORE_STEP, remainingCount);

  const handleLoadMore = () => {
    setNewlyAddedStart(visibleCount);
    setVisibleLimit((prev) => Math.min(count, prev + LOAD_MORE_STEP));
  };

  const handleCollapse = () => {
    setNewlyAddedStart(-1);
    setVisibleLimit(INITIAL_VISIBLE_COUNT);
  };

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
          const isNewlyAdded = newlyAddedStart >= 0 && idx >= newlyAddedStart;

          return (
            <button
              key={`${photo.src}-${idx}`}
              type="button"
              onClick={(e) => onOpenLightbox(idx, e.currentTarget)}
              aria-label={`${photo.alt} 크게 보기`}
              aria-haspopup="dialog"
              className={`pressable group relative block min-h-[48px] w-full cursor-pointer overflow-hidden rounded-2xl p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isWide ? 'col-span-2' : ''
              } ${isNewlyAdded ? 'batch-enter' : ''}`}
              style={{
                backgroundColor: 'var(--bg-surface)',
                outlineColor: 'var(--accent-primary)',
                animationDelay: isNewlyAdded
                  ? `${Math.min(idx - newlyAddedStart, 11) * 38}ms`
                  : undefined,
              }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading={idx < INITIAL_VISIBLE_COUNT ? 'eager' : 'lazy'}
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
        <div className="mt-4 flex gap-2.5">
          {remainingCount > 0 && (
            <button
              type="button"
              onClick={handleLoadMore}
              className="pressable text-body flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 font-semibold hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: 'var(--accent-gold-soft)',
                color: 'var(--accent-primary)',
                outlineColor: 'var(--accent-primary)',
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
              onClick={handleCollapse}
              className={`pressable text-body flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 font-semibold hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                remainingCount === 0 ? 'flex-1' : 'shrink-0'
              }`}
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
                outlineColor: 'var(--accent-primary)',
              }}
            >
              <span>접기</span>
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
