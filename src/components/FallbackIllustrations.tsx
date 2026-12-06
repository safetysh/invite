interface HeroYearEndArtworkProps {
  year: string;
}

/**
 * HERO_IMAGE_PATH가 비어 있을 때 깨진 이미지 대신 렌더링되는 연말 시즌 SVG 엠블럼입니다.
 */
export function HeroYearEndArtwork({ year }: HeroYearEndArtworkProps) {
  return (
    <div
      className="relative mx-auto flex items-center justify-center py-2"
      aria-label={`${year} 연말 파티 엠블럼`}
    >
      <svg
        viewBox="0 0 320 76"
        className="h-[64px] w-full max-w-[300px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
      >
        {/* 좌우 헤어라인 */}
        <line x1="8" y1="38" x2="96" y2="38" stroke="var(--border-strong)" strokeWidth="1" />
        <line x1="224" y1="38" x2="312" y2="38" stroke="var(--border-strong)" strokeWidth="1" />

        {/* 좌측 작은 4각 별 */}
        <path
          d="M52 20L54.2 26.8L61 29L54.2 31.2L52 38L49.8 31.2L43 29L49.8 26.8L52 20Z"
          fill="var(--accent-primary)"
          className="animate-twinkle"
        />

        {/* 우측 작은 4각 별 */}
        <path
          d="M268 38L270.2 44.8L277 47L270.2 49.2L268 56L265.8 49.2L259 47L265.8 44.8L268 38Z"
          fill="var(--accent-secondary)"
          className="animate-twinkle"
        />

        {/* 중앙 연도 메달리온 */}
        <rect
          x="108"
          y="14"
          width="104"
          height="48"
          rx="24"
          fill="var(--bg-surface)"
          stroke="var(--accent-primary)"
          strokeWidth="1.25"
        />
        <text
          x="160"
          y="45"
          textAnchor="middle"
          fill="var(--accent-primary)"
          fontSize="22"
          fontWeight="700"
          letterSpacing="0.12em"
        >
          {year || '2026'}
        </text>
      </svg>
    </div>
  );
}

interface HonoreeFallbackArtworkProps {
  kind: 'farewell' | 'birthday';
}

/**
 * 각 주인공의 imagePath가 비어 있거나 로드에 실패했을 때
 * 깨진 이미지 대신 표시되는 송별(종이비행기·샴페인) / 생일(케이크·촛불) 전용 SVG 일러스트입니다.
 */
export function HonoreeFallbackArtwork({ kind }: HonoreeFallbackArtworkProps) {
  if (kind === 'farewell') {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center p-4"
        style={{
          background:
            'linear-gradient(155deg, var(--bg-elevated) 0%, var(--bg-surface-alt) 100%)',
        }}
        role="img"
        aria-label="송별 주인공 일러스트"
      >
        <svg viewBox="0 0 120 120" className="h-24 w-24" fill="none">
          <circle
            cx="60"
            cy="60"
            r="46"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          {/* 종이비행기 & 궤적 */}
          <path
            d="M26 78C38 72 48 64 56 54"
            stroke="var(--accent-primary)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="3 4"
          />
          <path
            d="M88 34L44 54L60 61L68 78L88 34Z"
            stroke="var(--accent-primary)"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="var(--accent-gold-soft)"
          />
          <path d="M88 34L60 61" stroke="var(--accent-primary)" strokeWidth="1.8" />
          {/* 별빛 */}
          <path
            d="M36 34L37.8 39.2L43 41L37.8 42.8L36 48L34.2 42.8L29 41L34.2 39.2L36 34Z"
            fill="var(--accent-secondary)"
          />
        </svg>
        <span
          className="mt-2 text-[13px] font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          Farewell Photo
        </span>
      </div>
    );
  }

  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center p-4"
      style={{
        background:
          'linear-gradient(155deg, var(--bg-surface-alt) 0%, var(--bg-elevated) 100%)',
      }}
      role="img"
      aria-label="생일 주인공 일러스트"
    >
      <svg viewBox="0 0 120 120" className="h-24 w-24" fill="none">
        <circle
          cx="60"
          cy="60"
          r="46"
          stroke="var(--border-strong)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        {/* 생일 케이크 */}
        <rect
          x="34"
          y="62"
          width="52"
          height="24"
          rx="5"
          fill="var(--accent-secondary-soft)"
          stroke="var(--accent-primary)"
          strokeWidth="2"
        />
        <path
          d="M34 72C41 76 47 68 54 72C60 76 66 68 73 72C79 76 83 72 86 72"
          stroke="var(--accent-secondary)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* 촛불 */}
        <line
          x1="60"
          y1="44"
          x2="60"
          y2="62"
          stroke="var(--accent-primary)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M60 30C63.5 34.5 64 38.5 60 41.5C56 38.5 56.5 34.5 60 30Z"
          fill="var(--accent-primary)"
        />
        {/* 별빛 */}
        <path
          d="M84 36L85.6 40.4L90 42L85.6 43.6L84 48L82.4 43.6L78 42L82.4 40.4L84 36Z"
          fill="var(--accent-secondary)"
        />
      </svg>
      <span
        className="mt-2 text-[13px] font-medium"
        style={{ color: 'var(--text-secondary)' }}
      >
        Birthday Photo
      </span>
    </div>
  );
}
