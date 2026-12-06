import { Calendar, Gift, MapPin, Shirt } from 'lucide-react';
import type { PartyConfig } from '../config/partyConfig';
import { formatKstEventSchedule } from '../utils/dateAndCalendar';

interface DetailsAndTimelineSectionProps {
  config: PartyConfig;
}

export function DetailsAndTimelineSection({ config }: DetailsAndTimelineSectionProps) {
  const schedule = formatKstEventSchedule(config.EVENT_START, config.EVENT_END);
  const feeNote = config.FEE_OR_GIFT_NOTE.trim();
  const dressNote = config.DRESS_CODE_OR_NOTE.trim();

  const infoRows = [
    {
      icon: Calendar,
      label: '일시',
      value: schedule.fullSchedule,
    },
    {
      icon: MapPin,
      label: '장소',
      value: `${config.VENUE_NAME} · ${config.VENUE_ADDRESS}`,
    },
    ...(dressNote
      ? [
          {
            icon: Shirt,
            label: '드레스코드 & 안내',
            value: dressNote,
          },
        ]
      : []),
    ...(feeNote
      ? [
          {
            icon: Gift,
            label: '회비 & 선물 안내',
            value: feeNote,
          },
        ]
      : []),
  ];

  return (
    <section
      className="border-t px-5 py-9"
      style={{ borderColor: 'var(--border-subtle)' }}
      aria-labelledby="details-heading"
    >
      <h2
        id="details-heading"
        className="text-[20px] leading-[1.35] font-bold tracking-[-0.02em]"
        style={{ color: 'var(--text-primary)' }}
      >
        파티 안내 &amp; 타임라인
      </h2>

      {/* 행사 기본 정보 카드 */}
      <dl
        className="mt-4 divide-y rounded-2xl border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {infoRows.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.label}
              className="flex items-start gap-3.5 px-4 py-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--accent-gold-soft)' }}
              >
                <Icon
                  className="h-4 w-4"
                  style={{ color: 'var(--accent-primary)' }}
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0 flex-1">
                <dt
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {row.label}
                </dt>
                <dd
                  className="mt-1 text-[15px] leading-[1.55] font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {row.value}
                </dd>
              </div>
            </div>
          );
        })}
      </dl>

      {/* 3단계 파티 진행 타임라인 */}
      {config.TIMELINE.length > 0 && (
        <div className="mt-7">
          <h3
            className="text-[17px] font-bold tracking-[-0.015em]"
            style={{ color: 'var(--text-primary)' }}
          >
            진행 순서
          </h3>

          <ol className="relative mt-4 space-y-4">
            {config.TIMELINE.map((step, index) => (
              <li
                key={`${step.part}-${index}`}
                className="relative flex gap-3.5 rounded-2xl border p-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex shrink-0 flex-col items-center">
                  <span
                    className="flex h-8 min-w-[44px] items-center justify-center rounded-lg px-2 text-[13px] font-bold"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-on-primary)',
                    }}
                  >
                    {step.part}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className="text-[13px] font-semibold tabular-nums"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    {step.timeRange}
                  </p>
                  <p
                    className="mt-0.5 text-[16px] font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {step.title}
                  </p>
                  <p
                    className="mt-1 text-[15px] leading-[1.55]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
