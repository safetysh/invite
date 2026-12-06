import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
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

  return (
    <section
      className="border-t px-5 py-9"
      style={{ borderColor: 'var(--border-subtle)' }}
      aria-labelledby="countdown-heading"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="countdown-heading"
          className="text-[20px] leading-[1.35] font-bold tracking-[-0.02em]"
          style={{ color: 'var(--text-primary)' }}
        >
          만남까지 남은 시간
        </h2>
        <Clock
          className="h-5 w-5 shrink-0"
          style={{ color: 'var(--accent-primary)' }}
          aria-hidden="true"
        />
      </div>

      <p className="mt-1.5 text-[14px]" style={{ color: 'var(--text-muted)' }}>
        {schedule.fullSchedule}
      </p>

      <div
        className="mt-4 rounded-2xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
        aria-live="off"
      >
        {state.status === 'countdown' && (
          <div className="grid grid-cols-4 gap-2 text-center">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="rounded-xl px-2 py-3.5"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <div
                  className="text-[26px] leading-none font-bold tabular-nums"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {unit.value}
                </div>
                <div
                  className="mt-2 text-[13px] font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {state.status === 'today_soon' && (
          <div className="py-3 text-center">
            <p
              className="text-[19px] font-bold"
              style={{ color: 'var(--accent-primary)' }}
            >
              오늘이 바로 그날! 곧 만나요
            </p>
            <p
              className="mt-1.5 text-[15px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              두 손은 가볍게, 반가운 마음으로 조심히 오세요.
            </p>
          </div>
        )}

        {state.status === 'ended' && (
          <div className="py-3 text-center">
            <p
              className="text-[18px] font-bold"
              style={{ color: 'var(--accent-primary)' }}
            >
              함께해 주셔서 감사합니다. 새해 복 많이 받으세요!
            </p>
            <p
              className="mt-1.5 text-[15px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              함께 나눈 응원과 축하가 오래도록 따뜻하게 남길 바랍니다.
            </p>
          </div>
        )}

        {state.status === 'invalid' && (
          <div className="py-3 text-center">
            <p
              className="text-[18px] font-bold"
              style={{ color: 'var(--accent-primary)' }}
            >
              일정 확인 중
            </p>
            <p
              className="mt-1.5 text-[15px]"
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
