import { useCallback, useEffect, useRef, useState } from 'react';
import { VolumeX } from 'lucide-react';
import type { BgmConfig } from '../config/partyConfig';

interface BgmPlayerProps {
  bgm?: BgmConfig;
  onToast: (message: string) => void;
}

type AudioAvailability = 'checking' | 'ready' | 'unavailable';

const GESTURE_EVENTS = ['pointerdown', 'touchend', 'click', 'keydown'] as const;

export function BgmPlayer({ bgm, onToast }: BgmPlayerProps) {
  const src = bgm?.src?.trim() ?? '';
  const title = bgm?.title?.trim() || '배경음악';
  const loop = bgm?.loop ?? true;
  const autoPlayOnFirstTouch = bgm?.autoPlayOnFirstTouch ?? true;
  const volume = Math.min(1, Math.max(0, bgm?.volume ?? 0.5));

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const userToggledRef = useRef(false);
  const wasPlayingBeforeHideRef = useRef(false);
  const cleanupAutoPlayRef = useRef<(() => void) | null>(null);

  const [availability, setAvailability] = useState<AudioAvailability>(
    src ? 'checking' : 'unavailable',
  );
  const [isPlaying, setIsPlaying] = useState(false);

  // 음원 파일 존재 여부 확인 (아직 업로드 전 404 상태일 때 깨진 버튼 노출 방지)
  useEffect(() => {
    if (!src) {
      setAvailability('unavailable');
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    setAvailability('checking');
    setIsPlaying(false);
    userToggledRef.current = false;

    fetch(src, { method: 'HEAD', signal: controller.signal })
      .then((res) => {
        if (cancelled) return;
        const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
        if (res.status === 405) {
          setAvailability('ready');
          return;
        }
        if (res.ok && !contentType.includes('text/html')) {
          setAvailability('ready');
        } else {
          setAvailability('unavailable');
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // file:// 등 HEAD 요청이 불가한 환경에서는 audio 태그 자체 로드 결과에 위임
        setAvailability('ready');
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [src]);

  // 볼륨 동기화
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume;
    }
  }, [volume, availability]);

  // 첫 터치/클릭 시 자동 재생 (모바일·카카오톡 인앱 브라우저 자동재생 정책 대응)
  useEffect(() => {
    if (availability !== 'ready' || !autoPlayOnFirstTouch) return;
    const audio = audioRef.current;
    if (!audio) return;

    let active = true;

    const removeGestureListeners = () => {
      if (!active) return;
      active = false;
      for (const eventName of GESTURE_EVENTS) {
        window.removeEventListener(eventName, handleFirstGesture, true);
      }
      cleanupAutoPlayRef.current = null;
    };

    const handleFirstGesture = (event: Event) => {
      if (!active || userToggledRef.current) {
        removeGestureListeners();
        return;
      }
      // BGM 버튼 자체를 누른 경우는 버튼 onClick 핸들러에 위임해 중복 토글 방지
      if (event.target instanceof Node && buttonRef.current?.contains(event.target)) {
        return;
      }
      if (!audio.paused) {
        removeGestureListeners();
        return;
      }

      audio.volume = volume;
      // iOS Safari 제스처 인식을 위해 이벤트 핸들러 내에서 동기 호출
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            removeGestureListeners();
          })
          .catch(() => {
            // 단순 스크롤 터치 등으로 차단된 경우 다음 유효 터치까지 리스너 유지
          });
      } else {
        removeGestureListeners();
      }
    };

    cleanupAutoPlayRef.current = removeGestureListeners;

    // 자동재생이 허용된 환경(일부 데스크톱 등)이라면 즉시 재생 시도
    audio.volume = volume;
    const initialPlay = audio.play();
    if (initialPlay !== undefined) {
      initialPlay
        .then(() => {
          removeGestureListeners();
        })
        .catch(() => {
          if (!active || userToggledRef.current) return;
          for (const eventName of GESTURE_EVENTS) {
            window.addEventListener(eventName, handleFirstGesture, {
              capture: true,
              passive: true,
            });
          }
        });
    }

    return () => {
      removeGestureListeners();
    };
  }, [availability, autoPlayOnFirstTouch, volume]);

  // 백그라운드/화면 잠금 전환 시 자동 일시정지 및 복귀 시 재개
  useEffect(() => {
    if (availability !== 'ready') return;

    const handleVisibilityChange = () => {
      const audio = audioRef.current;
      if (!audio) return;

      if (document.hidden) {
        if (!audio.paused) {
          wasPlayingBeforeHideRef.current = true;
          audio.pause();
        }
      } else if (wasPlayingBeforeHideRef.current) {
        wasPlayingBeforeHideRef.current = false;
        audio.play().catch(() => {
          // 복귀 직후 자동 재개가 차단되면 수동 버튼으로 재개 가능
        });
      }
    };

    const handlePageHide = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        wasPlayingBeforeHideRef.current = true;
        audio.pause();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [availability]);

  // 언마운트 시 정리
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const handleToggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    userToggledRef.current = true;
    cleanupAutoPlayRef.current?.();

    if (!audio.paused) {
      wasPlayingBeforeHideRef.current = false;
      audio.pause();
      onToast('배경음악을 일시정지했습니다.');
      return;
    }

    audio.volume = volume;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          onToast(title === '배경음악' ? '배경음악을 재생합니다.' : `♪ ${title} 재생 중`);
        })
        .catch(() => {
          onToast('배경음악을 재생할 수 없습니다. 다시 한번 눌러 주세요.');
        });
    }
  }, [onToast, title, volume]);

  if (availability !== 'ready') {
    return null;
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop={loop}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setAvailability('unavailable');
        }}
      />

      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 mx-auto flex w-full max-w-[430px] justify-end px-4 pt-[max(14px,env(safe-area-inset-top))] md:pt-11">
        <button
          ref={buttonRef}
          type="button"
          onClick={handleToggle}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? `${title} 일시정지` : `${title} 재생`}
          title={isPlaying ? `${title} 끄기` : `${title} 켜기`}
          className="pointer-events-auto ease-editorial inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold tracking-[0.06em] shadow-md backdrop-blur-md transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: 'var(--bar-bg)',
            borderColor: isPlaying ? 'var(--border-strong)' : 'var(--border-subtle)',
            color: isPlaying ? 'var(--accent-primary)' : 'var(--text-muted)',
            outlineColor: 'var(--accent-primary)',
          }}
        >
          {isPlaying ? (
            <span
              className="flex h-3.5 w-3.5 items-end justify-center gap-[2px]"
              aria-hidden="true"
            >
              <span
                className="bgm-bar h-full w-[2.5px] rounded-full"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              />
              <span
                className="bgm-bar bgm-bar-2 h-full w-[2.5px] rounded-full"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              />
              <span
                className="bgm-bar bgm-bar-3 h-full w-[2.5px] rounded-full"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              />
            </span>
          ) : (
            <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{isPlaying ? 'BGM ON' : 'BGM'}</span>
        </button>
      </div>
    </>
  );
}
