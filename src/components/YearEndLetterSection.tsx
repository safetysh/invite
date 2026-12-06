import { Cake, Camera, Plane, Sparkles } from 'lucide-react';
import type { PartyConfig } from '../config/partyConfig';
import { HonoreePortrait } from './HonoreePortrait';

interface YearEndLetterSectionProps {
  config: PartyConfig;
}

export function YearEndLetterSection({ config }: YearEndLetterSectionProps) {
  return (
    <section
      className="border-t px-5 py-9"
      style={{ borderColor: 'var(--border-subtle)' }}
      aria-labelledby="letter-heading"
    >
      <h2
        id="letter-heading"
        className="text-[20px] leading-[1.35] font-bold tracking-[-0.02em]"
        style={{ color: 'var(--text-primary)' }}
      >
        한 해를 마무리하는 초대장
      </h2>

      {/* 연말 편지 본문 */}
      <div
        className="mt-4 rounded-2xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <p
          className="whitespace-pre-line text-[15px] leading-[1.75]"
          style={{ color: 'var(--text-primary)' }}
        >
          {config.INVITATION_MESSAGE}
        </p>
        <p
          className="mt-4 text-right text-[14px] font-semibold"
          style={{ color: 'var(--accent-primary)' }}
        >
          — {config.HOST_NAME}
        </p>
      </div>

      {/* 두 주인공 스포트라이트 (멀리 떠나는 송별 주인공 & 생일 주인공) */}
      <div className="mt-7 space-y-4">
        <h3
          className="text-[17px] font-bold tracking-[-0.015em]"
          style={{ color: 'var(--text-primary)' }}
        >
          함께 축하하고 응원할 두 사람
        </h3>

        {config.HONOREES.map((honoree) => {
          const isFarewell = honoree.kind === 'farewell';
          return (
            <article
              key={honoree.kind}
              id={`spotlight-${honoree.kind}`}
              className="scroll-mt-6 overflow-hidden rounded-2xl border"
              style={{
                backgroundColor: isFarewell ? 'var(--bg-surface)' : 'var(--bg-surface-alt)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <HonoreePortrait
                kind={honoree.kind}
                imagePath={honoree.imagePath}
                imageAlt={honoree.imageAlt}
                className="aspect-[16/9] w-full"
                imgPositionClass="object-center"
              />

              <div className="p-5">
                <p
                  className="flex items-center gap-1.5 text-[13px] font-semibold"
                  style={{
                    color: isFarewell ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                  }}
                >
                  {isFarewell ? (
                    <Plane className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Cake className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{honoree.roleLabel}</span>
                </p>
                <p
                  className="mt-1.5 text-[17px] font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {honoree.name}
                </p>
                <p
                  className="mt-0.5 text-[14px]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {honoree.subDetail}
                </p>

                <p
                  className="mt-3.5 text-[15px] leading-[1.65]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {honoree.tributeNote}
                </p>

                {honoree.keywords.length > 0 && (
                  <ul
                    className="mt-3.5 flex flex-wrap gap-x-3 gap-y-1.5 border-t pt-3 text-[14px] font-medium"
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
              </div>
            </article>
          );
        })}
      </div>

      {/* 추억이 담긴 사진 갤러리 (사진이 등록된 경우에만 표시) */}
      {config.MEMORY_PHOTOS.length > 0 && (
        <div className="mt-7">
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

          <div
            className={`mt-3.5 grid gap-3 ${
              config.MEMORY_PHOTOS.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
            }`}
          >
            {config.MEMORY_PHOTOS.map((photo, idx) => (
              <figure
                key={`${photo.src}-${idx}`}
                className="overflow-hidden rounded-2xl border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className={`w-full object-cover ${
                    config.MEMORY_PHOTOS.length === 1 ? 'max-h-[340px]' : 'aspect-[4/3]'
                  }`}
                />
                {photo.caption && (
                  <figcaption
                    className="px-3.5 py-2.5 text-[14px] leading-[1.45]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {photo.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* 올해의 하이라이트 */}
      {config.YEAR_HIGHLIGHTS.length > 0 && (
        <div className="mt-7">
          <div className="flex items-center gap-2">
            <Sparkles
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--accent-primary)' }}
              aria-hidden="true"
            />
            <h3
              className="text-[17px] font-bold tracking-[-0.015em]"
              style={{ color: 'var(--text-primary)' }}
            >
              {config.EVENT_YEAR} 올해의 하이라이트
            </h3>
          </div>

          <ul className="mt-3.5 space-y-2.5">
            {config.YEAR_HIGHLIGHTS.map((item, idx) => (
              <li
                key={idx}
                className="flex items-center gap-3 rounded-xl border px-4 py-3 text-[15px] font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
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
    </section>
  );
}
