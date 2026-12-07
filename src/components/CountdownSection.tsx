import { useEffect, useState } from 'react';
import type { PartyConfig } from '../config/partyConfig';
import { formatKstEventSchedule, getCountdownState } from '../utils/dateAndCalendar';

interface CountdownSectionProps {
  config: PartyConfig;
}

export function CountdownSection({ config }: CountdownSectionProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const state = getCountdownState(config.EVENT_START, config.EVENT_END, nowMs);
  const schedule = formatKstEventSchedule(config.EVENT_START, config.EVENT_END);

  const units = [
    { label: '일', value: String(state.days) },
    { label: '시간', value: String(state.hours).padStart(2, '0') },
    { label: '분', value: String(state.minutes).padStart(2, '0') },
    { label: '초', value: String(state.seconds).padStart(2, '0') },
  ];

  const dDayNumber =
    state.days + (state.hours > 0 || state.minutes > 0 || state.seconds > 0 ? 1 : 0);
  const dDayLabel =
    state.status === 'countdown'
      ? `D-${Math.max(1, dDayNumber)}`
      : state.status === 'today_soon'
        ? 'D-DAY'
        : null;

  return (
    <section
      className="border-t px-5 py-10"
      style={{ borderColor: 'var(--border-subtle)' }}
      aria-labelledby="countdown-heading"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2
          id="countdown-heading"
          className="text-heading font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          만남까지 남은 시간
        </h2>
        {dDayLabel && (
          <span
            className="font-display text-meta shrink-0 font-bold tracking-[0.04em] tabular-nums"
            style={{ color: 'var(--accent-primary)' }}
          >
            {dDayLabel}
          </span>
        )}
      </div>

      <p className="text-meta mt-1.5 tabular-nums" style={{ color: 'var(--text-muted)' }}>
        {schedule.fullSchedule}
      </p>

      {/* 중첩 박스 없는 단일 에디토리얼 타이포 스테이지 (1px 수직 헤어라인 구분) */}
      <div
        className="mt-5 rounded-2xl px-3 py-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          boxShadow: 'var(--surface-shadow)',
        }}
        aria-live="off"
      >
        {state.status === 'countdown' && (
          <div
            className="grid grid-cols-4 divide-x text-center"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {units.map((unit) => (
              <div
                key={unit.label}
                className="px-1 py-1"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div
                  key={`${unit.label}-${unit.value}`}
                  className="digit-tick font-display text-[30px] leading-none font-bold tabular-nums"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {unit.value}
                </div>
                <div
                  className="text-meta mt-2.5 font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {state.status === 'today_soon' && (
          <div className="px-3 py-2 text-center">
            <p
              className="text-heading font-bold"
              style={{ color: 'var(--accent-primary)' }}
            >
              오늘이 바로 그날! 곧 만나요
            </p>
            <p
              className="text-body mt-2"
              style={{ color: 'var(--text-secondary)' }}
            >
              두 손은 가볍게, 반가운 마음으로 조심히 오세요.
            </p>
          </div>
        )}

        {state.status === 'ended' && (
          <div className="px-3 py-2 text-center">
            <p
              className="text-heading font-bold"
              style={{ color: 'var(--accent-primary)' }}
            >
              함께해 주셔서 감사합니다. 새해 복 많이 받으세요!
            </p>
            <p
              className="text-body mt-2"
              style={{ color: 'var(--text-secondary)' }}
            >
              함께 나눈 응원과 축하가 오래도록 따뜻하게 남길 바랍니다.
            </p>
          </div>
        )}

        {state.status === 'invalid' && (
          <div className="px-3 py-2 text-center">
            <p
              className="text-heading font-bold"
              style={{ color: 'var(--accent-primary)' }}
            >
              일정 확인 중
            </p>
            <p
              className="text-body mt-2"
              style={{ color: 'var(--text-secondary)' }}
            >
              정확한 모임 일시가 확정되는 대로 카운트다운이 시작됩니다.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
