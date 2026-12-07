import { useEffect, useState } from 'react';
import { Copy, ExternalLink, MapPin, Navigation } from 'lucide-react';
import type { PartyConfig } from '../config/partyConfig';
import { buildMapSearchLinks, copyTextWithFallback } from '../utils/clipboardAndMaps';

interface DirectionsSectionProps {
  config: PartyConfig;
  onToast: (message: string) => void;
}

export function DirectionsSection({ config, onToast }: DirectionsSectionProps) {
  const [mapImgFailed, setMapImgFailed] = useState(false);

  useEffect(() => {
    setMapImgFailed(false);
  }, [config.VENUE_MAP_IMAGE_PATH]);

  const { naverMapUrl, kakaoMapUrl } = buildMapSearchLinks(
    config.VENUE_NAME,
    config.VENUE_ADDRESS,
    config.NAVER_MAP_URL,
  );

  const mapImagePath = config.VENUE_MAP_IMAGE_PATH.trim();
  const showMapImage = Boolean(mapImagePath) && !mapImgFailed;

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

      {/* 중첩 테두리 제거: 표면 톤 + 소프트 음영으로 구획 정리 */}
      <div
        className="mt-5 rounded-2xl p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          boxShadow: 'var(--surface-shadow)',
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
            className="pressable text-body flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl px-3 font-semibold hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              outlineColor: 'var(--accent-primary)',
            }}
          >
            <span>네이버 지도</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          <a
            href={kakaoMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable text-body flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl px-3 font-semibold hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
              outlineColor: 'var(--accent-primary)',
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
          className="pressable text-body mt-2.5 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 font-semibold hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: 'var(--accent-gold-soft)',
            color: 'var(--accent-primary)',
            outlineColor: 'var(--accent-primary)',
          }}
        >
          <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>주소 원터치 복사</span>
        </button>

        {/* 오시는 길 하단 네이버 지도 미리보기 (클릭 시 네이버 지도 열기) */}
        {showMapImage && (
          <a
            href={naverMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${config.VENUE_NAME} 네이버 지도로 크게 보기`}
            className="pressable group relative mt-4 block overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              outlineColor: 'var(--accent-primary)',
            }}
          >
            <img
              src={mapImagePath}
              alt={`${config.VENUE_NAME} (${config.VENUE_ADDRESS}) 네이버 지도 위치`}
              loading="lazy"
              decoding="async"
              onError={() => setMapImgFailed(true)}
              className="ease-editorial aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </a>
        )}
      </div>
    </section>
  );
}
