import { Sparkles } from 'lucide-react';
import type { MemoryPhoto } from '../config/partyConfig';

interface HonoreeHighlightStripProps {
  ownerName: string;
  accentVar: string;
  photos: MemoryPhoto[];
  onOpenLightbox: (index: number, triggerEl: HTMLElement) => void;
}

/**
 * 주인공 스포트라이트 카드 내부에 표시되는 하이라이트 포토 스트립입니다.
 * 라이트박스는 상위 통합 PhotoLightbox로 위임합니다.
 */
export function HonoreeHighlightStrip({
  ownerName,
  accentVar,
  photos,
  onOpenLightbox,
}: HonoreeHighlightStripProps) {
  const count = photos.length;
  if (count === 0) return null;

  const gridColsClass = count === 1 ? 'grid-cols-1' : count === 2 ? 'grid-cols-2' : 'grid-cols-3';

  return (
    <div
      className="mt-4 border-t pt-4"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <p
          className="text-meta flex items-center gap-1.5 font-semibold"
          style={{ color: accentVar }}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{ownerName} 하이라이트</span>
        </p>
        <span className="text-meta" style={{ color: 'var(--text-muted)' }}>
          눌러서 크게 보기
        </span>
      </div>

      <div className={`grid gap-2 ${gridColsClass}`}>
        {photos.map((photo, idx) => (
          <button
            key={`${photo.src}-${idx}`}
            type="button"
            onClick={(e) => onOpenLightbox(idx, e.currentTarget)}
            aria-label={`${photo.alt} 크게 보기`}
            aria-haspopup="dialog"
            className="pressable group relative block min-h-[48px] w-full cursor-pointer overflow-hidden rounded-xl p-0 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: 'var(--bg-elevated)',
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
    </div>
  );
}
