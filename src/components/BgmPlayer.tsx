import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { VolumeX } from 'lucide-react';
import type { BgmConfig } from '../config/partyConfig';

export interface BgmPlayerHandle {
  /** '초대장 열기' 등 사용자 제스처 핸들러 내부에서 동기 호출해 설정된 시작 시점부터 재생 */
  playFromStart: () => void;
}

interface BgmPlayerProps {
  bgm?: BgmConfig;
  /** 본문 진입 여부 (인트로 스플래시가 열려 있는 동안 false) */
  active?: boolean;
  onToast: (message: string) => void;
}

type AudioAvailability = 'checking' | 'ready' | 'unavailable';

const GESTURE_EVENTS = ['pointerdown', 'touchend', 'click', 'keydown'] as const;

export const BgmPlayer = forwardRef<BgmPlayerHandle, BgmPlayerProps>(function BgmPlayer(
  { bgm, active = true, onToast },
  ref,
) {
  const src = bgm?.src?.trim() ?? '';
  const title = bgm?.title?.trim() || '배경음악';
  const loop = bgm?.loop ?? true;
  const autoPlayOnFirstTouch = bgm?.autoPlayOnFirstTouch ?? true;
  const volume = Math.min(1, Math.max(0, bgm?.volume ?? 0.5));
  const startTime = Math.max(0, bgm?.startTime ?? 0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const userToggledRef = useRef(false);
  const hasStartedPlaybackRef = useRef(false);
  const pendingStartSeekRef = useRef(false);
  const wasPlayingBeforeHideRef = useRef(false);
  const cleanupAutoPlayRef = useRef<(() => void) | null>(null);

  const [availability, setAvailability] = useState<AudioAvailability>(
    src ? 'checking' : 'unavailable',
  );
  const [isPlaying, setIsPlaying] = useState(false);

  const resolveTargetStartTime = useCallback(
    (audio: HTMLAudioElement) => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        return Math.min(startTime, Math.max(0, audio.duration - 0.5));
      }
      return startTime;
    },
    [startTime],
  );

  const applyStartTimeIfNeeded = useCallback(
    (audio: HTMLAudioElement): boolean => {
      if (startTime <= 0 || hasStartedPlaybackRef.current) {
        pendingStartSeekRef.current = false;
        return true;
      }

      if (audio.readyState >= 1) {
        const target = resolveTargetStartTime(audio);
        if (Math.abs(audio.currentTime - target) > 0.5) {
          try {
            audio.currentTime = target;
          } catch {
            pendingStartSeekRef.current = true;
            return false;
          }
        }
        pendingStartSeekRef.current = false;
        return true;
      }

      pendingStartSeekRef.current = true;
      return false;
    },
    [resolveTargetStartTime, startTime],
  );

  const startPlayback = useCallback(
    (audio: HTMLAudioElement): Promise<void> | undefined => {
      audio.volume = volume;
      const soughtImmediately = applyStartTimeIfNeeded(audio);
      // 메타데이터 로드 전에 play()가 호출된 경우 0초 구간이 잠깐 들리지 않도록 seek 완료 시점까지 음소거
      audio.muted = !soughtImmediately && startTime > 0;

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        return playPromise
          .then(() => {
            if (!pendingStartSeekRef.current) {
              hasStartedPlaybackRef.current = true;
              audio.muted = false;
            }
          })
          .catch((err) => {
            audio.muted = false;
            throw err;
          });
      }

      if (!pendingStartSeekRef.current) {
        hasStartedPlaybackRef.current = true;
        audio.muted = false;
      }
      return undefined;
    },
    [applyStartTimeIfNeeded, startTime, volume],
  );

  // '초대장 열기' 버튼 클릭 핸들러에서 동기 호출할 수 있도록 메서드 노출
  useImperativeHandle(
    ref,
    () => ({
      playFromStart: () => {
        const audio = audioRef.current;
        if (!audio || availability === 'unavailable') return;
        cleanupAutoPlayRef.current?.();
        if (!audio.paused) return;

        const playPromise = startPlayback(audio);
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // 재생이 차단된 경우 본문 진입 후 첫 터치 리스너가 이어서 시도
          });
        }
      },
    }),
    [availability, startPlayback],
  );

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
    hasStartedPlaybackRef.current = false;
    pendingStartSeekRef.current = false;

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

  // 본문 진입 후 아직 재생 중이 아니면 첫 터치/클릭 시 자동 재생 (폴백)
  useEffect(() => {
    if (!active || availability !== 'ready' || !autoPlayOnFirstTouch) return;
    const audio = audioRef.current;
    if (!audio || !audio.paused || userToggledRef.current) return;

    let listenerActive = true;

    const removeGestureListeners = () => {
      if (!listenerActive) return;
      listenerActive = false;
      for (const eventName of GESTURE_EVENTS) {
        window.removeEventListener(eventName, handleFirstGesture, true);
      }
      cleanupAutoPlayRef.current = null;
    };

    const handleFirstGesture = (event: Event) => {
      if (!listenerActive || userToggledRef.current) {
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

      // iOS Safari 제스처 인식을 위해 이벤트 핸들러 내에서 동기 호출
      const playPromise = startPlayback(audio);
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

    // 자동재생이 허용된 환경이라면 즉시 재생 시도, 차단 시 첫 터치 리스너 등록
    const initialPlay = startPlayback(audio);
    if (initialPlay !== undefined) {
      initialPlay
        .then(() => {
          removeGestureListeners();
        })
        .catch(() => {
          if (!listenerActive || userToggledRef.current) return;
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
  }, [active, availability, autoPlayOnFirstTouch, startPlayback]);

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

  const handleAudioMetadataReady = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || startTime <= 0) return;

    if (pendingStartSeekRef.current) {
      const target = resolveTargetStartTime(audio);
      try {
        audio.currentTime = target;
        pendingStartSeekRef.current = false;
        hasStartedPlaybackRef.current = true;
        audio.muted = false;
      } catch {
        // 다음 canplay/playing 이벤트에서 재시도
      }
      return;
    }

    if (!hasStartedPlaybackRef.current && audio.paused) {
      const target = resolveTargetStartTime(audio);
      if (Math.abs(audio.currentTime - target) > 0.5) {
        try {
          audio.currentTime = target;
        } catch {
          // 일부 모바일 브라우저에서 재생 전 seek가 제한되면 재생 직전 다시 적용
        }
      }
    }
  }, [resolveTargetStartTime, startTime]);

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

    const playPromise = startPlayback(audio);
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          onToast(title === '배경음악' ? '배경음악을 재생합니다.' : `♪ ${title} 재생 중`);
        })
        .catch(() => {
          onToast('배경음악을 재생할 수 없습니다. 다시 한번 눌러 주세요.');
        });
    }
  }, [onToast, startPlayback, title]);

  if (!src || availability === 'unavailable') {
    return null;
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop={loop}
        preload="metadata"
        onLoadedMetadata={handleAudioMetadataReady}
        onCanPlay={handleAudioMetadataReady}
        onSeeked={() => {
          const audio = audioRef.current;
          if (audio && audio.muted && !pendingStartSeekRef.current) {
            audio.muted = false;
          }
        }}
        onPlay={() => {
          setIsPlaying(true);
          const audio = audioRef.current;
          if (!audio) return;
          if (pendingStartSeekRef.current && audio.readyState >= 1) {
            handleAudioMetadataReady();
          } else if (!pendingStartSeekRef.current) {
            hasStartedPlaybackRef.current = true;
            audio.muted = false;
          }
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setAvailability('unavailable');
        }}
      />

      {active && availability === 'ready' && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-30 mx-auto flex w-full max-w-[430px] justify-end px-4 pt-[max(14px,env(safe-area-inset-top))] md:pt-5">
          <button
            ref={buttonRef}
            type="button"
            onClick={handleToggle}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? `${title} 일시정지` : `${title} 재생`}
            title={isPlaying ? `${title} 끄기` : `${title} 켜기`}
            className="pressable pointer-events-auto inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-meta font-semibold tracking-[0.04em] shadow-md backdrop-blur-md hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2"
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
      )}
    </>
  );
});
