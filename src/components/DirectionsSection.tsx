import { Copy, ExternalLink, MapPin, Navigation } from 'lucide-react';
import type { PartyConfig } from '../config/partyConfig';
import { buildMapSearchLinks, copyTextWithFallback } from '../utils/clipboardAndMaps';

interface DirectionsSectionProps {
  config: PartyConfig;
  onToast: (message: string) => void;
}

export function DirectionsSection({ config, onToast }: DirectionsSectionProps) {
  const { naverMapUrl, kakaoMapUrl } = buildMapSearchLinks(
    config.VENUE_NAME,
    config.VENUE_ADDRESS,
    config.NAVER_MAP_URL,
  );

  const handleCopyAddress = async () => {
    const targetText = config.VENUE_ADDRESS.trim() || config.VENUE_NAME.trim();
    const ok = await copyTextWithFallback(targetText);
    onToast(
      ok
        ? '주소가 클립보드에 복사되었습니다.'
        : '주소를 복사하지 못했습니다. 주소를 길게 눌러 복사해 주세요.',
    );
  };

  return (
    <section
      className="border-t px-5 py-10"
      style={{ borderColor: 'var(--border-subtle)' }}
      aria-labelledby="directions-heading"
    >
      <h2
        id="directions-heading"
        className="text-heading font-bold"
        style={{ color: 'var(--text-primary)' }}
      >
        오시는 길
      </h2>

      <div
        className="mt-5 rounded-2xl border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-start gap-3">
          <MapPin
            className="mt-1 h-5 w-5 shrink-0"
            style={{ color: 'var(--accent-primary)' }}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p
              className="text-body font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {config.VENUE_NAME}
            </p>
            <p
              className="text-body mt-0.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              {config.VENUE_ADDRESS}
            </p>
            {config.VENUE_TIP.trim() && (
              <p
                className="text-meta mt-2.5 flex items-start gap-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                <Navigation className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{config.VENUE_TIP}</span>
              </p>
            )}
          </div>
        </div>

        {/* 외부 API 키 없는 네이버 지도 / 카카오맵 링크 */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <a
            href={naverMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-body ease-editorial flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-3 font-semibold transition-colors duration-200 hover:opacity-90"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <span>네이버 지도</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          <a
            href={kakaoMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-body ease-editorial flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-3 font-semibold transition-colors duration-200 hover:opacity-90"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <span>카카오맵</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        {/* 주소 원터치 복사 */}
        <button
          type="button"
          onClick={handleCopyAddress}
          className="text-body ease-editorial mt-2.5 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 font-semibold transition-colors duration-200 hover:opacity-90"
          style={{
            backgroundColor: 'var(--accent-gold-soft)',
            borderColor: 'var(--border-strong)',
            color: 'var(--accent-primary)',
          }}
        >
          <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>주소 원터치 복사</span>
        </button>
      </div>
    </section>
  );
}
