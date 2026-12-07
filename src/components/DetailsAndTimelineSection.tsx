import { Calendar, Gift, MapPin, Wine } from 'lucide-react';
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
            icon: Wine,
            label: '모임 안내',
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
      className="border-t px-5 py-10"
      style={{ borderColor: 'var(--border-subtle)' }}
      aria-labelledby="details-heading"
    >
      <h2
        id="details-heading"
        className="text-heading font-bold"
        style={{ color: 'var(--text-primary)' }}
      >
        파티 안내 &amp; 타임라인
      </h2>

      {/* 중첩 아이콘 박스 제거: 깔끔한 1px 디바이더 에디토리얼 명세 리스트 */}
      <dl
        className="mt-5 divide-y border-y"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {infoRows.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.label}
              className="flex items-start gap-3.5 py-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <Icon
                className="mt-1 h-4 w-4 shrink-0"
                style={{ color: 'var(--accent-primary)' }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <dt
                  className="text-meta font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {row.label}
                </dt>
                <dd
                  className="text-body mt-1 font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {row.value}
                </dd>
              </div>
            </div>
          );
        })}
      </dl>

      {/* 연결된 세로 골드 레일 타임라인 (카드 케이지·캡슐 배지 제거) */}
      {config.TIMELINE.length > 0 && (
        <div className="mt-9">
          <h3
            className="text-heading font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            진행 순서
          </h3>

          <ol className="relative mt-5 space-y-6 pl-6">
            <span
              className="pointer-events-none absolute top-2 bottom-2 left-[5px] w-px"
              style={{ backgroundColor: 'var(--border-strong)' }}
              aria-hidden="true"
            />
            {config.TIMELINE.map((step, index) => (
              <li key={`${step.part}-${index}`} className="relative">
                <span
                  className="absolute top-1.5 -left-6 h-3 w-3 rounded-full border-2"
                  style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--accent-primary)',
                  }}
                  aria-hidden="true"
                />
                <div className="text-meta flex items-baseline gap-2.5 tabular-nums">
                  <span
                    className="font-bold"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    {step.part}
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>{step.timeRange}</span>
                </div>
                <p
                  className="text-body mt-1 font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {step.title}
                </p>
                <p
                  className="text-meta mt-1 tracking-[-0.025em]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
