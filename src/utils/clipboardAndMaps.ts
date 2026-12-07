/**
 * 카카오톡 인앱 브라우저 등 navigator.clipboard가 제한된 환경을 대비해
 * textarea 폴백을 포함한 텍스트 복사 유틸리티입니다.
 */
export async function copyTextWithFallback(text: string): Promise<boolean> {
  if (!text) return false;

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 인앱 브라우저 권한 제한 시 textarea 폴백으로 전환
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

/**
 * VENUE_ADDRESS(미입력 시 VENUE_NAME)를 안전하게 URL 인코딩해
 * API 키 없이 동작하는 네이버 지도·카카오맵 링크를 생성합니다.
 * 직접 지정된 네이버 지도 URL이 있으면 우선 사용합니다.
 */
export function buildMapSearchLinks(
  venueName: string,
  venueAddress: string,
  customNaverMapUrl?: string,
): {
  query: string;
  naverMapUrl: string;
  kakaoMapUrl: string;
} {
  const cleanAddress = venueAddress.trim();
  const cleanName = venueName.trim();
  const query = cleanAddress || cleanName || '서울';
  const encoded = encodeURIComponent(query);
  const directNaver = customNaverMapUrl?.trim();

  return {
    query,
    naverMapUrl: directNaver || `https://map.naver.com/p/search/${encoded}`,
    kakaoMapUrl: `https://map.kakao.com/link/search/${encoded}`,
  };
}

/**
 * Web Share API 지원 시 네이티브 공유 시트를 호출하고,
 * 미지원 환경에서는 현재 페이지 URL을 복사합니다.
 */
export async function shareInvitationLink(
  title: string,
  text: string,
): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const shareData: ShareData = {
        title,
        ...(text.trim() ? { text: text.trim() } : {}),
        url: currentUrl,
      };
      await navigator.share(shareData);
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      // 공유 시트 실패 시 링크 복사로 폴백
    }
  }

  const copied = await copyTextWithFallback(currentUrl);
  return copied ? 'copied' : 'failed';
}
