import { useEffect, useState } from 'react';
import { HonoreeFallbackArtwork } from './FallbackIllustrations';

interface HonoreePortraitProps {
  kind: 'farewell' | 'birthday';
  imagePath: string;
  imageAlt: string;
  className?: string;
  imgPositionClass?: string;
}

/**
 * 미리보기 이미지가 비어 있거나 로드에 실패해도 깨진 이미지 아이콘 없이
 * 전용 SVG 일러스트로 안전하게 대체하는 초상 프레임 컴포넌트입니다.
 */
export function HonoreePortrait({
  kind,
  imagePath,
  imageAlt,
  className = '',
  imgPositionClass = 'object-[47%_20%]',
}: HonoreePortraitProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [imagePath]);

  const trimmedPath = imagePath.trim();
  const showFallback = !trimmedPath || hasError;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {showFallback ? (
        <HonoreeFallbackArtwork kind={kind} />
      ) : (
        <img
          src={trimmedPath}
          alt={imageAlt}
          loading="eager"
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover ${imgPositionClass}`}
        />
      )}
    </div>
  );
}
