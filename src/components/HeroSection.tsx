import { useEffect, useState } from 'react';
import { CalendarDays, MapPin, Plane, Cake } from 'lucide-react';
import type { PartyConfig } from '../config/partyConfig';
import { formatKstEventSchedule } from '../utils/dateAndCalendar';
import { ConfettiCanvas } from './ConfettiCanvas';
import { HeroYearEndArtwork } from './FallbackIllustrations';
import { HonoreePortrait } from './HonoreePortrait';

interface HeroSectionProps {
  config: PartyConfig;
}

export function HeroSection({ config }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const schedule = formatKstEventSchedule(config.EVENT_START, config.EVENT_END);

  useEffect(() => {
    setHeroImgFailed(false);
  }, [config.HERO_IMAGE_PATH]);

  const heroImageTrimmed = config.HERO_IMAGE_PATH.trim();
  const showCustomHeroImage = Boolean(heroImageTrimmed) && !heroImgFailed;

  return (
    <header className="hero-atmosphere relative overflow-hidden px-5 pt-7 pb-9">
      <ConfettiCanvas theme={config.CURRENT_THEME} />

      <div className="relative z-10">
        {/* 상단 연말 비주얼: HERO_IMAGE_PATH가 비어 있으면 연말 시즌 SVG 엠블럼 자동 구성 */}
        {showCustomHeroImage ? (
          <div
            className="mb-5 overflow-hidden rounded-2xl border"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <img
              src={heroImageTrimmed}
              alt={`${config.EVENT_YEAR} 연말 파티 대표 이미지`}
              onError={() => setHeroImgFailed(true)}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        ) : (
          <div className="mb-4">
            <HeroYearEndArtwork year={config.EVENT_YEAR} />
          </div>
        )}

        {/* 메인 타이틀 & 부제 (Above the Fold) */}
        <div className="text-center">
          <h1
            className="text-[26px] leading-[1.28] font-bold tracking-[-0.025em]"
            style={{ color: 'var(--text-primary)' }}
          >
            {config.EVENT_TITLE}
          </h1>
          <p
            className="mx-auto mt-3 max-w-[34ch] text-[15px] leading-[1.6]"
            style={{ color: 'var(--text-secondary)' }}
          >
            {config.EVENT_SUBTITLE}
          </p>
        </div>

        {/* 일시 · 장소 요약 바 (첫 화면 내 배치) */}
        <div
          className="mt-5 grid grid-cols-1 gap-2 rounded-2xl border px-4 py-3.5 text-[14px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <CalendarDays
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--accent-primary)' }}
              aria-hidden="true"
            />
            <span className="font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {schedule.shortDate}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--accent-secondary)' }}
              aria-hidden="true"
            />
            <span className="truncate font-medium" style={{ color: 'var(--text-secondary)' }}>
              {config.VENUE_NAME}
            </span>
          </div>
        </div>

        {/* 서로 다른 두 인물 미리보기 듀오 프레임 (송별 주인공 & 생일 주인공) */}
        <div className="mt-6">
          <div className="mb-3 flex items-baseline justify-between">
            <p
              className="text-[14px] font-semibold"
              style={{ color: 'var(--accent-primary)' }}
            >
              오늘 밤의 두 주인공
            </p>
            <span className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
              Farewell &amp; Birthday
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {config.HONOREES.map((honoree) => {
              const isFarewell = honoree.kind === 'farewell';
              return (
                <a
                  key={honoree.kind}
                  href={`#spotlight-${honoree.kind}`}
                  className="group block min-h-[48px] overflow-hidden rounded-2xl border transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    outlineColor: 'var(--accent-primary)',
                  }}
                >
                  <HonoreePortrait
                    kind={honoree.kind}
                    imagePath={honoree.imagePath}
                    imageAlt={honoree.imageAlt}
                    className="aspect-[4/3] w-full"
                    imgPositionClass="object-[46%_20%]"
                  />
                  <div className="px-3 py-3">
                    <div
                      className="flex items-center gap-1.5 text-[13px] font-semibold"
                      style={{
                        color: isFarewell ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                      }}
                    >
                      {isFarewell ? (
                        <Plane className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Cake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">{isFarewell ? '송별 주인공' : '생일 주인공'}</span>
                    </div>
                    <p
                      className="mt-1 line-clamp-2 text-[14px] leading-[1.35] font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {honoree.name}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
