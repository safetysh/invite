import { useEffect, useState } from 'react';
import { CalendarDays, ChevronDown, MapPin } from 'lucide-react';
import type { PartyConfig } from '../config/partyConfig';
import { formatKstEventSchedule } from '../utils/dateAndCalendar';
import { ConfettiCanvas } from './ConfettiCanvas';
import { HeroYearEndArtwork } from './FallbackIllustrations';
import { HonoreePortrait } from './HonoreePortrait';

interface HeroSectionProps {
  config: PartyConfig;
  active?: boolean;
}

export function HeroSection({ config, active = true }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const schedule = formatKstEventSchedule(config.EVENT_START, config.EVENT_END);

  useEffect(() => {
    setHeroImgFailed(false);
  }, [config.HERO_IMAGE_PATH]);

  const heroImageTrimmed = config.HERO_IMAGE_PATH.trim();
  const showCustomHeroImage = Boolean(heroImageTrimmed) && !heroImgFailed;

  const titleParts = config.EVENT_TITLE.split(' & ');
  const hasAmpersand = titleParts.length === 2;

  const handleJumpToSpotlight = (
    e: React.MouseEvent<HTMLAnchorElement>,
    kind: 'farewell' | 'birthday',
  ) => {
    const target = document.getElementById(`spotlight-${kind}`);
    if (!target) return;
    e.preventDefault();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'center',
    });

    if (!prefersReduced) {
      target.classList.remove('spotlight-highlight-pulse');
      void target.offsetWidth;
      target.classList.add('spotlight-highlight-pulse');
    }
  };

  const enterClass = (step: 1 | 2 | 3 | 4) => (active ? `hero-enter hero-enter-${step}` : '');

  return (
    <header className="hero-atmosphere relative overflow-hidden px-5 pt-11 pb-10">
      <ConfettiCanvas theme={config.CURRENT_THEME} active={active} />

      <div className="relative z-10">
        {/* 상단 연말 비주얼: HERO_IMAGE_PATH가 비어 있으면 아르데코 세리프 연도 크레스트 자동 구성 */}
        {showCustomHeroImage ? (
          <div
            className={`${enterClass(1)} mb-6 overflow-hidden rounded-2xl`}
            style={{ boxShadow: 'var(--card-shadow)' }}
          >
            <img
              src={heroImageTrimmed}
              alt={`${config.EVENT_YEAR} 연말 파티 대표 이미지`}
              onError={() => setHeroImgFailed(true)}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        ) : (
          <div className={`${enterClass(1)} mb-3.5`}>
            <HeroYearEndArtwork year={config.EVENT_YEAR} />
          </div>
        )}

        {/* 시네마틱 포스터 디스플레이 타이틀 */}
        <div className={`${enterClass(2)} text-center`}>
          <h1
            className="font-display text-[34px] leading-[1.1] font-bold tracking-[-0.025em]"
            style={{ color: 'var(--text-primary)' }}
          >
            {hasAmpersand ? (
              <>
                {titleParts[0]}{' '}
                <span style={{ color: 'var(--accent-primary)' }}>&amp;</span>{' '}
                {titleParts[1]}
              </>
            ) : (
              config.EVENT_TITLE
            )}
          </h1>
          {config.EVENT_SUBTITLE.trim() && (
            <p
              className="text-body mx-auto mt-3 max-w-[30ch]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {config.EVENT_SUBTITLE}
            </p>
          )}
        </div>

        {/* 시네마틱 2인 풀폭 포토 스테이지 (송별 주인공 & 생일 주인공 상하 배치) */}
        <div className={`${enterClass(3)} mt-5 flex flex-col gap-3.5`}>
          {config.HONOREES.map((honoree) => {
            const isFarewell = honoree.kind === 'farewell';
            return (
              <a
                key={honoree.kind}
                href={`#spotlight-${honoree.kind}`}
                onClick={(e) => handleJumpToSpotlight(e, honoree.kind)}
                className="pressable group relative block min-h-[48px] overflow-hidden rounded-2xl hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  boxShadow: 'var(--card-shadow)',
                  outlineColor: isFarewell ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                }}
              >
                <div className="relative">
                  <HonoreePortrait
                    kind={honoree.kind}
                    imagePath={honoree.imagePath}
                    imageAlt={honoree.imageAlt}
                    className="aspect-[16/9] w-full"
                    imgPositionClass="object-center"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(12, 17, 32, 0.78) 0%, transparent 100%)',
                    }}
                    aria-hidden="true"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="flex min-w-0 items-baseline gap-2">
                    <span
                      className="text-meta shrink-0 font-semibold"
                      style={{
                        color: isFarewell ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                      }}
                    >
                      {isFarewell ? '송별 주인공' : '생일 주인공'}
                    </span>
                    <span aria-hidden="true" style={{ color: 'var(--border-strong)' }}>
                      ·
                    </span>
                    <span
                      className="text-body truncate font-bold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {honoree.name}
                    </span>
                  </div>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 opacity-65 transition-transform duration-200 group-hover:translate-y-0.5"
                    style={{ color: 'var(--text-muted)' }}
                    aria-hidden="true"
                  />
                </div>
              </a>
            );
          })}
        </div>

        {/* 일시 · 장소 에디토리얼 헤어라인 스트립 (중첩 박스 없이 정돈) */}
        <div className={`${enterClass(4)} mt-6`}>
          <div className="editorial-divider" aria-hidden="true" />
          <div className="text-meta flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 py-3.5 text-center">
            <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
              <CalendarDays
                className="h-4 w-4 shrink-0"
                style={{ color: 'var(--accent-primary)' }}
                aria-hidden="true"
              />
              <span style={{ color: 'var(--text-primary)' }}>{schedule.shortDate}</span>
            </span>
            <span aria-hidden="true" style={{ color: 'var(--border-strong)' }}>
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MapPin
                className="h-4 w-4 shrink-0"
                style={{ color: 'var(--accent-secondary)' }}
                aria-hidden="true"
              />
              <span style={{ color: 'var(--text-secondary)' }}>{config.VENUE_NAME}</span>
            </span>
          </div>
          <div className="editorial-divider" aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}
