interface HeroYearEndArtworkProps {
  year: string;
}

/**
 * HERO_IMAGE_PATH가 비어 있을 때 깨진 이미지 대신 렌더링되는 연말 시즌 SVG 엠블럼입니다.
 */
export function HeroYearEndArtwork({ year }: HeroYearEndArtworkProps) {
  return (
    <div
      className="relative mx-auto flex items-center justify-center"
      aria-label={`${year} 연말 파티 엠블럼`}
    >
      <svg
        viewBox="0 0 320 44"
        className="h-[40px] w-full max-w-[290px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
      >
        <line x1="12" y1="22" x2="104" y2="22" stroke="var(--border-strong)" strokeWidth="1" />
        <line x1="216" y1="22" x2="308" y2="22" stroke="var(--border-strong)" strokeWidth="1" />

        <path
          d="M84 15L85.8 20.2L91 22L85.8 23.8L84 29L82.2 23.8L77 22L82.2 20.2L84 15Z"
          fill="var(--accent-primary)"
          className="animate-twinkle"
        />
        <path
          d="M236 15L237.8 20.2L243 22L237.8 23.8L236 29L234.2 23.8L229 22L234.2 20.2L236 15Z"
          fill="var(--accent-secondary)"
          className="animate-twinkle"
        />

        <text
          x="160"
          y="29"
          textAnchor="middle"
          fill="var(--accent-primary)"
          fontFamily="var(--font-display)"
          fontSize="22"
          fontWeight="700"
          letterSpacing="0.16em"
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
