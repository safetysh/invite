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
type RevealLabelMode = 'track' | 'paused';

const GESTURE_EVENTS = ['pointerdown', 'touchend', 'click', 'keydown'] as const;
const RING_RADIUS = 14.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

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
  const revealTimerRef = useRef<number | null>(null);
  const lastProgressRef = useRef(0);
  const announcedEntryRef = useRef(false);

  const [availability, setAvailability] = useState<AudioAvailability>(
    src ? 'checking' : 'unavailable',
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isAutoExpanded, setIsAutoExpanded] = useState(false);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [revealMode, setRevealMode] = useState<RevealLabelMode>('track');

  const clearRevealTimer = useCallback(() => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  const triggerTemporaryReveal = useCallback(
    (mode: RevealLabelMode, durationMs: number) => {
      clearRevealTimer();
      setRevealMode(mode);
      setIsAutoExpanded(true);
      revealTimerRef.current = window.setTimeout(() => {
        setIsAutoExpanded(false);
        revealTimerRef.current = null;
      }, durationMs);
    },
    [clearRevealTimer],
  );

  const syncProgress = useCallback((audio: HTMLAudioElement, force = false) => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const ratio = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
    if (force || Math.abs(ratio - lastProgressRef.current) >= 0.005) {
      lastProgressRef.current = ratio;
      setProgress(ratio);
    }
  }, []);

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
        syncProgress(audio, true);
        pendingStartSeekRef.current = false;
        return true;
      }

      pendingStartSeekRef.current = true;
      return false;
    },
    [resolveTargetStartTime, startTime, syncProgress],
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
              syncProgress(audio, true);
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
        syncProgress(audio, true);
      }
      return undefined;
    },
    [applyStartTimeIfNeeded, startTime, syncProgress, volume],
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
    setProgress(0);
    lastProgressRef.current = 0;
    userToggledRef.current = false;
    hasStartedPlaybackRef.current = false;
    pendingStartSeekRef.current = false;
    announcedEntryRef.current = false;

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

  // 본문 진입 직후 재생 중이면 Now Playing 리본을 1회 부드럽게 펼쳤다 수납
  useEffect(() => {
    if (active && availability === 'ready' && isPlaying && !announcedEntryRef.current) {
      announcedEntryRef.current = true;
      triggerTemporaryReveal('track', 3800);
    }
  }, [active, availability, isPlaying, triggerTemporaryReveal]);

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
      clearRevealTimer();
      audioRef.current?.pause();
    };
  }, [clearRevealTimer]);

  const handleAudioMetadataReady = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (pendingStartSeekRef.current && startTime > 0) {
      const target = resolveTargetStartTime(audio);
      try {
        audio.currentTime = target;
        pendingStartSeekRef.current = false;
        hasStartedPlaybackRef.current = true;
        audio.muted = false;
        syncProgress(audio, true);
      } catch {
        // 다음 canplay/playing 이벤트에서 재시도
      }
      return;
    }

    if (!hasStartedPlaybackRef.current && startTime > 0 && audio.paused) {
      const target = resolveTargetStartTime(audio);
      if (Math.abs(audio.currentTime - target) > 0.5) {
        try {
          audio.currentTime = target;
        } catch {
          // 일부 모바일 브라우저에서 재생 전 seek가 제한되면 재생 직전 다시 적용
        }
      }
    }

    syncProgress(audio, true);
  }, [resolveTargetStartTime, startTime, syncProgress]);

  const handleToggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    userToggledRef.current = true;
    cleanupAutoPlayRef.current?.();

    if (!audio.paused) {
      wasPlayingBeforeHideRef.current = false;
      audio.pause();
      triggerTemporaryReveal('paused', 1500);
      return;
    }

    const playPromise = startPlayback(audio);
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          announcedEntryRef.current = true;
          triggerTemporaryReveal('track', 2800);
        })
        .catch(() => {
          onToast('배경음악을 재생할 수 없습니다. 다시 한번 눌러 주세요.');
        });
    }
  }, [onToast, startPlayback, triggerTemporaryReveal]);

  if (!src || availability === 'unavailable') {
    return null;
  }

  const isExpanded = isAutoExpanded || isHoveredOrFocused;
  const showPausedLabel = !isPlaying && isAutoExpanded && revealMode === 'paused';
  const visibleLabel = showPausedLabel ? '일시정지' : title;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop={loop}
        preload="metadata"
        onLoadedMetadata={handleAudioMetadataReady}
        onCanPlay={handleAudioMetadataReady}
        onTimeUpdate={() => {
          const audio = audioRef.current;
          if (audio) syncProgress(audio);
        }}
        onSeeked={() => {
          const audio = audioRef.current;
          if (!audio) return;
          if (audio.muted && !pendingStartSeekRef.current) {
            audio.muted = false;
          }
          syncProgress(audio, true);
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
        <div className="bgm-anchor">
          <button
            ref={buttonRef}
            type="button"
            onClick={handleToggle}
            onMouseEnter={() => {
              if (window.matchMedia('(hover: hover)').matches) {
                setIsHoveredOrFocused(true);
              }
            }}
            onMouseLeave={() => setIsHoveredOrFocused(false)}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) {
                setIsHoveredOrFocused(true);
              }
            }}
            onBlur={() => setIsHoveredOrFocused(false)}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? `${title} 일시정지` : `${title} 재생`}
            title={isPlaying ? `${title} · 클릭해서 일시정지` : `${title} · 클릭해서 재생`}
            className={`bgm-pill focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isPlaying ? 'is-playing' : ''
            } ${isExpanded ? 'is-expanded' : ''}`}
            style={{ outlineColor: 'var(--accent-primary)' }}
          >
            {/* 미니 바이닐 레코드 + 실시간 재생 진행 링 */}
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              className="h-8 w-8 shrink-0"
              aria-hidden="true"
            >
              {/* 외곽 진행 트랙 */}
              <circle
                cx="16"
                cy="16"
                r={RING_RADIUS}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="1.4"
              />
              {/* 실시간 재생 진행 아크 */}
              <g transform="rotate(-90 16 16)">
                <circle
                  cx="16"
                  cy="16"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  className="bgm-progress-arc"
                  style={{ opacity: isPlaying || progress > 0 ? 0.95 : 0 }}
                />
              </g>

              {/* 회전하는 바이닐 디스크 (일시정지 시 각도 유지하며 부드럽게 정지) */}
              <g className="bgm-vinyl-disc">
                <circle cx="16" cy="16" r="11.4" fill="var(--bgm-vinyl-body)" />
                <circle
                  cx="16"
                  cy="16"
                  r="9.3"
                  fill="none"
                  stroke="var(--bgm-vinyl-groove)"
                  strokeWidth="0.65"
                />
                <circle
                  cx="16"
                  cy="16"
                  r="7.1"
                  fill="none"
                  stroke="var(--bgm-vinyl-groove)"
                  strokeWidth="0.6"
                />
                {/* 레코드 광택 아크 (회전 시 은은한 질감 전달) */}
                <path
                  d="M 10.6 9.6 A 8.4 8.4 0 0 1 18.8 8.1"
                  fill="none"
                  stroke="var(--bgm-vinyl-sheen)"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                />
                <path
                  d="M 21.4 22.4 A 8.4 8.4 0 0 1 13.2 23.9"
                  fill="none"
                  stroke="var(--bgm-vinyl-sheen)"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                />
                {/* 중앙 라벨 & 스핀들 */}
                <circle
                  cx="16"
                  cy="16"
                  r="4.1"
                  fill={isPlaying ? 'var(--accent-secondary)' : 'var(--border-strong)'}
                />
                <circle cx="16" cy="16" r="1.35" fill="var(--bg-page)" />
              </g>
            </svg>

            {/* Now Playing 리본 확장 영역 (곡 제목 / 일시정지 피드백) */}
            <span className="bgm-track-reveal">
              <span
                className="bgm-track-inner text-meta font-semibold"
                style={{
                  color:
                    visibleLabel === '일시정지'
                      ? 'var(--text-muted)'
                      : isPlaying
                        ? 'var(--text-primary)'
                        : 'var(--text-secondary)',
                }}
              >
                {visibleLabel}
              </span>
            </span>

            {/* 우측 사운드 인디케이터: 재생 중 3-바 오디오 파형 / 정지 시 음소거 */}
            <span
              className="ml-1.5 flex h-4 w-4 shrink-0 items-center justify-center"
              aria-hidden="true"
            >
              {isPlaying ? (
                <span className="flex h-3.5 w-3.5 items-end justify-center gap-[2px]">
                  <span
                    className="bgm-bar bgm-bar-1 h-full w-[2.5px] rounded-full"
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
                <VolumeX className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
              )}
            </span>
          </button>
        </div>
      )}
    </>
  );
});
