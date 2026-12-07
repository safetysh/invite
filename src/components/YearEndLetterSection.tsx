import { useCallback, useState } from 'react';
import { Cake, Plane, Sparkles } from 'lucide-react';
import type { MemoryPhoto, PartyConfig } from '../config/partyConfig';
import { HonoreeHighlightStrip } from './HonoreeHighlightStrip';
import { HonoreePortrait } from './HonoreePortrait';
import { MemoryGallery } from './MemoryGallery';
import { PhotoLightbox, type LightboxSession } from './PhotoLightbox';

interface YearEndLetterSectionProps {
  config: PartyConfig;
}

export function YearEndLetterSection({ config }: YearEndLetterSectionProps) {
  const [lightboxSession, setLightboxSession] = useState<LightboxSession | null>(null);
  const [lightboxTrigger, setLightboxTrigger] = useState<HTMLElement | null>(null);

  const handleOpenLightbox = useCallback(
    (photos: MemoryPhoto[], index: number, title: string, triggerEl: HTMLElement | null) => {
      setLightboxTrigger(triggerEl);
      setLightboxSession({ photos, index, title });
    },
    [],
  );

  const handleCloseLightbox = useCallback(() => {
    setLightboxSession(null);
  }, []);

  const handleIndexChange = useCallback((nextIndex: number) => {
    setLightboxSession((prev) => (prev ? { ...prev, index: nextIndex } : null));
  }, []);

  return (
    <section
      className="border-t px-5 py-10"
      style={{ borderColor: 'var(--border-subtle)' }}
      aria-labelledby="letter-heading"
    >
      <h2
        id="letter-heading"
        className="text-heading font-bold"
        style={{ color: 'var(--text-primary)' }}
      >
        한 해를 마무리하며
      </h2>

      {/* 에디토리얼 편지 시트 (중첩 박스 대신 좌측 골드 액센트 라인으로 여백 강조) */}
      <div
        className="mt-5 border-l-2 py-1 pl-4"
        style={{ borderColor: 'var(--accent-primary)' }}
      >
        <p
          className="text-body whitespace-pre-line"
          style={{ color: 'var(--text-primary)' }}
        >
          {config.INVITATION_MESSAGE}
        </p>
        <p
          className="text-meta mt-4 font-semibold"
          style={{ color: 'var(--accent-primary)' }}
        >
          {config.HOST_NAME} 올림
        </p>
      </div>

      {/* 두 주인공 스포트라이트 (히어로 배너 중복 제거: 컴팩트 아바타 + 에디토리얼 인용구 + 하이라이트 필름스트립) */}
      <div className="mt-10 space-y-5">
        <h3
          className="text-heading font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          함께 축하하고 응원할 두 사람
        </h3>

        {config.HONOREES.map((honoree) => {
          const isFarewell = honoree.kind === 'farewell';
          const accentVar = isFarewell ? 'var(--accent-primary)' : 'var(--accent-secondary)';
          return (
            <article
              key={honoree.kind}
              id={`spotlight-${honoree.kind}`}
              className={`spotlight-card scroll-mt-6 rounded-2xl p-5 ${
                isFarewell ? 'spotlight-card--farewell' : 'spotlight-card--birthday'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <HonoreePortrait
                  kind={honoree.kind}
                  imagePath={honoree.imagePath}
                  imageAlt={honoree.imageAlt}
                  className="h-16 w-16 shrink-0 rounded-2xl"
                  imgPositionClass="object-[46%_20%]"
                />

                <div className="min-w-0 flex-1">
                  <div
                    className="text-meta flex flex-wrap items-center gap-x-2 gap-y-0.5 font-semibold"
                    style={{ color: accentVar }}
                  >
                    <span className="font-display inline-flex items-center gap-1.5 tracking-[0.02em]">
                      {isFarewell ? (
                        <Plane className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Cake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{honoree.roleLabel}</span>
                    </span>
                    {honoree.subDetail.trim() && (
                      <>
                        <span aria-hidden="true" style={{ color: 'var(--border-strong)' }}>
                          ·
                        </span>
                        <span
                          className="tabular-nums font-medium"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {honoree.subDetail}
                        </span>
                      </>
                    )}
                  </div>

                  <p
                    className="text-heading mt-1 font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {honoree.name}
                  </p>
                </div>
              </div>

              {honoree.tributeNote.trim() && (
                <p
                  className="text-body mt-4 border-l-2 py-0.5 pl-3.5"
                  style={{
                    borderColor: accentVar,
                    color: 'var(--text-secondary)',
                  }}
                >
                  &ldquo;{honoree.tributeNote}&rdquo;
                </p>
              )}

              {honoree.keywords.length > 0 && (
                <ul
                  className="text-meta mt-3.5 flex flex-wrap gap-x-3 gap-y-1.5 border-t pt-3 font-medium"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {honoree.keywords.map((keyword, idx) => (
                    <li key={idx}>#{keyword}</li>
                  ))}
                </ul>
              )}

              {honoree.highlightPhotos && honoree.highlightPhotos.length > 0 && (
                <HonoreeHighlightStrip
                  ownerName={honoree.name}
                  accentVar={accentVar}
                  photos={honoree.highlightPhotos}
                  onOpenLightbox={(idx, triggerEl) =>
                    handleOpenLightbox(honoree.highlightPhotos ?? [], idx, honoree.name, triggerEl)
                  }
                />
              )}
            </article>
          );
        })}
      </div>

      {/* 추억이 담긴 사진 갤러리 */}
      <MemoryGallery
        photos={config.MEMORY_PHOTOS}
        onOpenLightbox={(idx, triggerEl) =>
          handleOpenLightbox(config.MEMORY_PHOTOS, idx, '함께 쌓은 추억', triggerEl)
        }
      />

      {/* 올해의 하이라이트 */}
      {config.YEAR_HIGHLIGHTS.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center gap-2">
            <Sparkles
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--accent-primary)' }}
              aria-hidden="true"
            />
            <h3
              className="text-heading font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {config.EVENT_YEAR} 올해의 하이라이트
            </h3>
          </div>

          <ul
            className="mt-3.5 divide-y border-y"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {config.YEAR_HIGHLIGHTS.map((item, idx) => (
              <li
                key={idx}
                className="text-body flex items-center gap-3 py-3 font-medium"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      idx % 2 === 0 ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                  }}
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 통합 접근성 라이트박스 */}
      <PhotoLightbox
        session={lightboxSession}
        triggerEl={lightboxTrigger}
        onClose={handleCloseLightbox}
        onIndexChange={handleIndexChange}
      />
    </section>
  );
}
