import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Film,
  Loader2,
  Maximize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';

function getYouTubeEmbedUrl(url, autoPlay = false) {
  if (!url || typeof url !== 'string') return null;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0];
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,}$/.test(videoId)) return null;
    return `https://www.youtube.com/embed/${videoId}?rel=0${autoPlay ? '&autoplay=1' : ''}`;
  } catch {
    return null;
  }
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function VideoPlayer({
  video,
  autoPlayOnMount = false,
  hideControls = false,
  pauseSignal = 0,
  onPlayStateChange,
  onEnded,
}) {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const onPlayStateChangeRef = useRef(onPlayStateChange);
  const onEndedRef = useRef(onEnded);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(video?.videoSrc));
  const [hasError, setHasError] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    onPlayStateChangeRef.current = onPlayStateChange;
  }, [onPlayStateChange]);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  // Pause video when external audio (e.g. intro music) takes over
  useEffect(() => {
    if (pauseSignal > 0 && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
  }, [pauseSignal]);

  // Attempt autoplay when opened via tambourine, and clean up on unmount
  useEffect(() => {
    const el = videoRef.current;
    if (!el || video?.videoType !== 'mp4' || !video?.videoSrc) return undefined;

    setHasError(false);
    setHasEnded(false);
    setCurrentTime(0);

    if (autoPlayOnMount) {
      (async () => {
        try {
          el.muted = false;
          setIsMuted(false);
          await el.play();
          setNeedsTapToPlay(false);
        } catch {
          setNeedsTapToPlay(true);
        }
      })();
    }

    return () => {
      el.pause();
      onPlayStateChangeRef.current?.(false);
    };
  }, [autoPlayOnMount, video?.videoSrc, video?.videoType]);

  const togglePlay = async () => {
    const el = videoRef.current;
    if (!el || hasError) return;

    if (!el.paused) {
      el.pause();
      return;
    }

    try {
      if (hasEnded) {
        el.currentTime = 0;
        setHasEnded(false);
      }
      await el.play();
      setNeedsTapToPlay(false);
    } catch {
      setNeedsTapToPlay(true);
    }
  };

  const handleReplay = async () => {
    const el = videoRef.current;
    if (!el || hasError) return;
    el.currentTime = 0;
    setHasEnded(false);
    try {
      await el.play();
      setNeedsTapToPlay(false);
    } catch {
      setNeedsTapToPlay(true);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleSeek = (event) => {
    const el = videoRef.current;
    const nextTime = Number(event.target.value);
    if (!el || !Number.isFinite(nextTime)) return;
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
    if (hasEnded && nextTime < (duration || 0)) {
      setHasEnded(false);
    }
  };

  const handleFullscreen = () => {
    const el = videoRef.current;
    const container = containerRef.current;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      return;
    }
    if (container?.requestFullscreen) {
      container.requestFullscreen().catch(() => {});
    } else if (el?.webkitEnterFullscreen) {
      el.webkitEnterFullscreen();
    }
  };

  if (!video || !video.videoSrc) {
    return (
      <div className="rounded-2xl border border-dashed border-[#FFD700]/30 bg-[#0B2B20]/55 px-5 py-8 text-center">
        <Film className="w-8 h-8 text-[#FFD700]/70 mx-auto mb-2" />
        <p className="text-sm font-medium text-[#FFF8E7]">No carol video configured yet</p>
        <p className="mt-1 text-xs text-[#FFF8E7]/65">
          Add an MP4 file in <code className="text-[#FFE875]">src/assets/videos/</code> or a YouTube URL in{' '}
          <code className="text-[#FFE875]">christmasConfig.js</code>.
        </p>
      </div>
    );
  }

  if (video.videoType === 'youtube') {
    const embedUrl = getYouTubeEmbedUrl(video.videoSrc, autoPlayOnMount);
    if (!embedUrl) {
      return (
        <div className="rounded-2xl border border-[#C62828]/45 bg-[#0B2B20]/65 px-5 py-8 text-center">
          <AlertCircle className="w-8 h-8 text-[#FF8A80] mx-auto mb-2" />
          <p className="text-sm font-medium text-[#FFF8E7]">Unable to load YouTube video</p>
          <p className="mt-1 text-xs text-[#FFF8E7]/70">
            Please verify the YouTube link in <code className="text-[#FFE875]">christmasConfig.js</code>.
          </p>
        </div>
      );
    }

    return (
      <div className="w-full overflow-hidden rounded-2xl border border-[#FFD700]/30 bg-[#04110C] shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
        <div className="relative w-full aspect-video">
          <iframe
            src={embedUrl}
            title={video.title || 'Christmas Carol Video'}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-2xl border border-[#C62828]/45 bg-[#0B2B20]/65 px-5 py-8 text-center">
        <AlertCircle className="w-8 h-8 text-[#FF8A80] mx-auto mb-2" />
        <p className="text-sm font-medium text-[#FFF8E7]">Video unavailable</p>
        <p className="mt-1 text-xs text-[#FFF8E7]/70">
          The video file could not be played on this browser or is missing.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden rounded-2xl border border-[#FFD700]/35 bg-[#04110C] shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
    >
      {/* Video stage */}
      <div className="relative w-full flex items-center justify-center bg-[#04110C]">
        <video
          ref={videoRef}
          src={video.videoSrc}
          playsInline
          preload="auto"
          onClick={hideControls ? undefined : togglePlay}
          onLoadStart={() => setIsLoading(true)}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration || 0);
            setIsLoading(false);
          }}
          onCanPlay={() => setIsLoading(false)}
          onWaiting={() => setIsLoading(true)}
          onPlaying={() => {
            setIsLoading(false);
            setIsPlaying(true);
            setNeedsTapToPlay(false);
            onPlayStateChangeRef.current?.(true);
          }}
          onPlay={() => {
            setIsPlaying(true);
            setNeedsTapToPlay(false);
            onPlayStateChangeRef.current?.(true);
          }}
          onPause={() => {
            setIsPlaying(false);
            onPlayStateChangeRef.current?.(false);
          }}
          onEnded={() => {
            setIsPlaying(false);
            setHasEnded(true);
            onPlayStateChangeRef.current?.(false);
            onEndedRef.current?.();
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onError={() => {
            setIsLoading(false);
            setIsPlaying(false);
            setHasError(true);
            onPlayStateChangeRef.current?.(false);
          }}
          className={`w-full max-h-[65vh] sm:max-h-[70vh] object-contain ${
            hideControls ? '' : 'cursor-pointer'
          }`}
        />

        {/* Loading spinner */}
        {isLoading && !needsTapToPlay && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/35 pointer-events-none">
            <Loader2 className="w-9 h-9 text-[#FFD700] animate-spin" />
          </div>
        )}

        {/* Play overlay: when hideControls is true, only show if browser blocked autoplay */}
        {(hideControls ? needsTapToPlay && !isPlaying : (!isPlaying || needsTapToPlay || hasEnded)) &&
          !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[1px]">
            <motion.button
              type="button"
              onClick={hasEnded && !hideControls ? handleReplay : togglePlay}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
              aria-label={hasEnded && !hideControls ? 'Replay video' : `Play ${video.title || 'Christmas Carol Video'}`}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full border border-[#FFD700]/80 bg-gradient-to-r from-[#E53935] via-[#C62828] to-[#9A1B1B] text-white font-semibold text-sm sm:text-base shadow-[0_10px_28px_rgba(0,0,0,0.55),0_0_24px_rgba(255,215,0,0.3)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
            >
              {hasEnded && !hideControls ? (
                <>
                  <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFE875]" />
                  <span>Replay Video</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFE875] fill-[#FFE875]" />
                  <span>
                    {needsTapToPlay
                      ? `Tap to Play · ${video.title || 'Carol Video'}`
                      : `Play · ${video.title || 'Carol Video'}`}
                  </span>
                </>
              )}
            </motion.button>
          </div>
        )}
      </div>

      {/* Custom festive controls bar */}
      {!hideControls && (
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-3 bg-[#061A13]/95 border-t border-[#FFD700]/20">
          <button
            type="button"
            onClick={hasEnded ? handleReplay : togglePlay}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className="p-2 rounded-full border border-[#FFD700]/40 bg-[#0B2B20] text-[#FFE875] hover:border-[#FFD700] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : hasEnded ? (
              <RotateCcw className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
          </button>

          {/* Progress scrub slider */}
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            onChange={handleSeek}
            aria-label="Seek video progress"
            className="flex-1 min-w-[110px] h-1.5 rounded-lg appearance-none bg-[#134232] accent-[#FFD700] cursor-pointer"
          />

          <span className="text-[11px] sm:text-xs font-mono text-[#FFF8E7]/80 tabular-nums shrink-0">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            className="p-2 rounded-full border border-[#FFD700]/30 bg-[#0B2B20] text-[#FFF8E7] hover:border-[#FFD700]/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-[#FF8A80]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#FFE875]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Toggle fullscreen"
            className="p-2 rounded-full border border-[#FFD700]/30 bg-[#0B2B20] text-[#FFF8E7] hover:border-[#FFD700]/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
          >
            <Maximize className="w-4 h-4 text-[#FFE875]" />
          </button>
        </div>
      )}
    </div>
  );
}
