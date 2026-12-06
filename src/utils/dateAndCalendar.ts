import type { PartyConfig } from '../config/partyConfig';

export type CountdownStatus = 'countdown' | 'today_soon' | 'ended' | 'invalid';

export interface CountdownState {
  status: CountdownStatus;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const KST_PATTERN = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/;
const THREE_HOURS_MS = 3 * 60 * 60 * 1000;
const DEFAULT_OPEN_END_MS = 6 * 60 * 60 * 1000;

/**
 * "YYYY-MM-DD HH:mm" 문자열을 KST(+09:00) 기준 Date로 안전하게 파싱합니다.
 * 형식 오류나 존재하지 않는 달력 날짜(예: 2월 30일)는 null을 반환해 NaN 노출을 방지합니다.
 */
export function parseKstDate(raw: string): Date | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const match = KST_PATTERN.exec(trimmed);
  if (!match) return null;

  const [, yearStr, monthStr, dayStr, hourStr, minuteStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const hour = Number(hourStr);
  const minute = Number(minuteStr);

  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) {
    return null;
  }

  // 달력 오버플로우 방지 (예: 2026-02-30 -> 3월로 넘어가는 경우 차단)
  const calendarCheck = new Date(Date.UTC(year, month - 1, day, hour, minute));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day
  ) {
    return null;
  }

  const isoKst = `${yearStr}-${monthStr}-${dayStr}T${hourStr}:${minuteStr}:00+09:00`;
  const parsed = new Date(isoKst);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * 현재 시각(nowMs)과 행사 시작·종료 시각을 비교해 카운트다운 상태를 반환합니다.
 * - EVENT_END가 비어 있으면 시작 후 6시간을 기본 종료 시점으로 간주합니다.
 * - 시작 3시간 전 이전: countdown
 * - 시작 3시간 전 ~ 종료 시점: today_soon ("오늘이 바로 그날! 곧 만나요")
 * - 종료 이후: ended ("함께해 주셔서 감사합니다. 새해 복 많이 받으세요!")
 * - 파싱 실패 또는 명시된 종료 <= 시작: invalid ("일정 확인 중")
 */
export function getCountdownState(
  startRaw: string,
  endRaw: string,
  nowMs: number = Date.now(),
): CountdownState {
  const startDate = parseKstDate(startRaw);
  if (!startDate) {
    return { status: 'invalid', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const hasExplicitEnd = Boolean(endRaw && endRaw.trim());
  const parsedEnd = hasExplicitEnd ? parseKstDate(endRaw) : null;
  if (hasExplicitEnd && (!parsedEnd || parsedEnd.getTime() <= startDate.getTime())) {
    return { status: 'invalid', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const startMs = startDate.getTime();
  const endMs = parsedEnd ? parsedEnd.getTime() : startMs + DEFAULT_OPEN_END_MS;

  if (nowMs >= endMs) {
    return { status: 'ended', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  if (nowMs >= startMs - THREE_HOURS_MS) {
    return { status: 'today_soon', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diffMs = Math.max(0, startMs - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { status: 'countdown', days, hours, minutes, seconds };
}

/**
 * KST 기준 보기 좋은 한국어 일시 문자열로 포맷합니다.
 * 파싱 실패 시 원문 또는 안전한 폴백 문구를 반환합니다.
 */
export function formatKstEventSchedule(startRaw: string, endRaw: string): {
  shortDate: string;
  fullSchedule: string;
  timeRange: string;
} {
  const startDate = parseKstDate(startRaw);
  const endDate = endRaw.trim() ? parseKstDate(endRaw) : null;

  if (!startDate) {
    return {
      shortDate: '일정 확인 중',
      fullSchedule: '일정 확인 중 (partyConfig.ts에서 일시를 설정해 주세요)',
      timeRange: '',
    };
  }

  const dateFormatter = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });

  const shortFormatter = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  });

  const timeFormatter = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const dateText = dateFormatter.format(startDate);
  const shortText = shortFormatter.format(startDate);
  const startTime = timeFormatter.format(startDate);
  const endTime = endDate ? timeFormatter.format(endDate) : '';
  const timeRange = endTime ? `${startTime} ~ ${endTime}` : startTime;

  return {
    shortDate: `${shortText} ${startTime}`,
    fullSchedule: `${dateText} ${timeRange}`,
    timeRange,
  };
}

function formatUtcForIcs(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\n|\r/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * RFC 5545 호환 표준 .ics 문자열(CRLF 줄바꿈, UTC 변환)을 생성합니다.
 * EVENT_END가 비어 있으면 캘린더 등록 호환을 위해 기본 3시간 일정으로 설정합니다.
 */
export function buildIcsContent(config: PartyConfig): string | null {
  const startDate = parseKstDate(config.EVENT_START);
  if (!startDate) return null;

  const hasExplicitEnd = Boolean(config.EVENT_END && config.EVENT_END.trim());
  const parsedEnd = hasExplicitEnd ? parseKstDate(config.EVENT_END) : null;
  if (hasExplicitEnd && (!parsedEnd || parsedEnd.getTime() <= startDate.getTime())) {
    return null;
  }

  const endDate = parsedEnd ?? new Date(startDate.getTime() + THREE_HOURS_MS);

  const locationParts = [config.VENUE_NAME, config.VENUE_ADDRESS]
    .map((v) => v.trim())
    .filter(Boolean);
  const location = locationParts.join(' / ');

  const descriptionLines = [
    config.EVENT_SUBTITLE,
    config.VENUE_TIP ? `오시는 팁: ${config.VENUE_TIP}` : '',
    config.DRESS_CODE_OR_NOTE ? `안내: ${config.DRESS_CODE_OR_NOTE}` : '',
  ].filter(Boolean);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//YearEndInvite//KR//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:year-end-invite-${startDate.getTime()}@invite.local`,
    `DTSTAMP:${formatUtcForIcs(new Date())}`,
    `DTSTART:${formatUtcForIcs(startDate)}`,
    `DTEND:${formatUtcForIcs(endDate)}`,
    `SUMMARY:${escapeIcsText(config.EVENT_TITLE)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines.join('\n'))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}

/**
 * 표준 .ics 일정 파일을 생성해 브라우저 다운로드를 트리거합니다.
 * 성공 시 true, 날짜 설정이 유효하지 않으면 false를 반환합니다.
 */
export function downloadIcsFile(config: PartyConfig): boolean {
  const content = buildIcsContent(config);
  if (!content) return false;

  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${config.EVENT_YEAR || 'year-end'}-party-invite.ics`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);

  return true;
}
