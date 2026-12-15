import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import christmasConfig from './config/christmasConfig';
import ChristmasLights from './components/ChristmasLights';
import Snowfall from './components/Snowfall';
import VideoPlayer from './components/VideoPlayer';
import LandingPage from './pages/LandingPage';
import CarolingPage from './pages/CarolingPage';

const BOKEH_ORBS = [
  { id: 1, className: 'top-[18%] left-[10%] w-36 h-36 bg-[#FFD700]/10', duration: 9 },
  { id: 2, className: 'bottom-[16%] right-[8%] w-44 h-44 bg-[#FFD700]/10', duration: 11 },
  { id: 3, className: 'top-[55%] left-[6%] w-28 h-28 bg-[#C62828]/15 hidden sm:block', duration: 10 },
  { id: 4, className: 'top-[24%] right-[12%] w-32 h-32 bg-[#1B5E46]/30 hidden sm:block', duration: 12 },
];

export default function App() {
  const shouldReduceMotion = useReducedMotion();
  const [stage, setStage] = useState('landing'); // 'landing' | 'video' | 'caroling'
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioTime, setAudioTime] = useState(0);
  const [needsSoundUnlock, setNeedsSoundUnlock] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [showAfterVideoPopup, setShowAfterVideoPopup] = useState(false);
  const [isSecondTransition, setIsSecondTransition] = useState(false);

  const audioRef = useRef(null);
  const audioControlRef = useRef(null);
  const userPausedRef = useRef(false);
  const autoAdvanceTimerRef = useRef(null);
  const secondTransitionTimerRef = useRef(null);
  const secondTransitionTriggeredRef = useRef(false);

  const introMusic = christmasConfig.landing.introMusic;
  const featuredVideo = christmasConfig.caroling.featuredVideo;
  const introVolume = introMusic?.volume ?? 0.65;

  const clearChoreographyTimers = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (secondTransitionTimerRef.current) {
      clearTimeout(secondTransitionTimerRef.current);
      secondTransitionTimerRef.current = null;
    }
  }, []);

  const stopMusic = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setAudioTime(0);
    setNeedsSoundUnlock(false);
  }, []);

  const attemptPlayWithSound = useCallback(
    async (resetTime = false) => {
      const audio = audioRef.current;
      if (!audio || !introMusic?.src || userPausedRef.current) return false;

      try {
        if (resetTime) {
          audio.currentTime = 0;
          setAudioTime(0);
        }
        audio.muted = false;
        audio.volume = introVolume;
        await audio.play();
        setIsPlaying(true);
        setNeedsSoundUnlock(false);
        setAudioError(false);
        return true;
      } catch {
        setIsPlaying(false);
        setNeedsSoundUnlock(true);
        return false;
      }
    },
    [introMusic?.src, introVolume]
  );

  const startCarolingMusic = useCallback(async () => {
    userPausedRef.current = false;
    await attemptPlayWithSound(true);
  }, [attemptPlayWithSound]);

  // If browser blocked automatic start after the second transition, unlock on first tap/key anywhere on CarolingPage
  useEffect(() => {
    if (stage !== 'caroling' || !needsSoundUnlock || isPlaying) return undefined;

    const unlockEvents = ['pointerdown', 'touchstart', 'click', 'keydown'];
    const handleUnlock = async (event) => {
      if (audioControlRef.current?.contains(event.target)) return;
      if (userPausedRef.current) return;
      const unlocked = await attemptPlayWithSound(false);
      if (unlocked) {
        unlockEvents.forEach((evt) => window.removeEventListener(evt, handleUnlock));
      }
    };

    unlockEvents.forEach((evt) => window.addEventListener(evt, handleUnlock, { passive: true }));
    return () => {
      unlockEvents.forEach((evt) => window.removeEventListener(evt, handleUnlock));
    };
  }, [attemptPlayWithSound, isPlaying, needsSoundUnlock, stage]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      clearChoreographyTimers();
      if (audio) audio.pause();
    };
  }, [clearChoreographyTimers]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio || !introMusic?.src) return;

    if (!audio.paused && !audio.muted) {
      userPausedRef.current = true;
      setNeedsSoundUnlock(false);
      audio.pause();
      return;
    }

    userPausedRef.current = false;
    setAudioError(false);
    attemptPlayWithSound(false);
  };

  const triggerSecondTransition = useCallback(() => {
    if (secondTransitionTriggeredRef.current) return;
    secondTransitionTriggeredRef.current = true;
    clearChoreographyTimers();

    setIsSecondTransition(true);
    const delayMs = shouldReduceMotion ? 400 : 850;
    secondTransitionTimerRef.current = setTimeout(() => {
      setShowAfterVideoPopup(false);
      setIsSecondTransition(false);
      setStage('caroling');
      startCarolingMusic();
    }, delayMs);
  }, [clearChoreographyTimers, shouldReduceMotion, startCarolingMusic]);

  const handleCompleteOpen = () => {
    clearChoreographyTimers();
    stopMusic();
    secondTransitionTriggeredRef.current = false;
    setShowAfterVideoPopup(false);
    setIsSecondTransition(false);
    setStage('video');
  };

  const handleVideoEnded = () => {
    clearChoreographyTimers();
    setShowAfterVideoPopup(true);
    const popupWaitMs = shouldReduceMotion ? 1600 : 2400;
    autoAdvanceTimerRef.current = setTimeout(() => {
      triggerSecondTransition();
    }, popupWaitMs);
  };

  const handleReplayIntro = () => {
    clearChoreographyTimers();
    stopMusic();
    secondTransitionTriggeredRef.current = false;
    setShowAfterVideoPopup(false);
    setIsSecondTransition(false);
    setStage('landing');
  };

  const handleRewatchVideo = () => {
    clearChoreographyTimers();
    stopMusic();
    secondTransitionTriggeredRef.current = false;
    setShowAfterVideoPopup(false);
    setIsSecondTransition(false);
    setStage('video');
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#0B2B20] text-[#FFF8E7]">
      {/* Persistent atmospheric dark-green spotlight background */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, #134232 0%, #0B2B20 48%, #061A13 100%)',
        }}
      />

      {/* Soft drifting golden bokeh glow orbs */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        {BOKEH_ORBS.map((orb) => (
          <motion.div
            key={orb.id}
            className={`absolute rounded-full blur-3xl ${orb.className}`}
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    y: [0, -18, 0],
                    scale: [1, 1.08, 1],
                    opacity: [0.65, 1, 0.65],
                  }
            }
            transition={{
              duration: orb.duration,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Single subtle AMGP corner badge */}
      <div
        aria-hidden="true"
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-7 z-20 flex items-center gap-1.5 text-[#FFD700]/55 pointer-events-none"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span className="text-xs tracking-[0.22em] uppercase font-medium">
          {christmasConfig.senderName}
        </span>
      </div>

      {/* Persistent festive lights & falling snow */}
      <ChristmasLights />
      <Snowfall />

      {/* Audio element — stays silent on landing & video, starts after the post-video transition */}
      {introMusic?.src && (
        <audio
          ref={audioRef}
          src={introMusic.src}
          loop={introMusic.loop ?? true}
          preload="auto"
          onPlay={() => {
            const audio = audioRef.current;
            if (audio && !audio.muted) {
              setIsPlaying(true);
              setNeedsSoundUnlock(false);
              setAudioError(false);
            }
          }}
          onVolumeChange={() => {
            const audio = audioRef.current;
            if (audio) {
              const audible = !audio.paused && !audio.muted;
              setIsPlaying(audible);
              if (audible) setNeedsSoundUnlock(false);
            }
          }}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime || 0)}
          onError={() => {
            setIsPlaying(false);
            setAudioError(true);
          }}
        />
      )}

      {/* Music control pill — visible only in Act 3 (CarolingPage) */}
      {introMusic?.src && stage === 'caroling' && (
        <motion.button
          ref={audioControlRef}
          type="button"
          onClick={toggleMusic}
          aria-pressed={isPlaying}
          aria-label={
            audioError
              ? 'Audio unavailable'
              : isPlaying
                ? `Pause ${introMusic.title}`
                : `Play ${introMusic.title}`
          }
          initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
          animate={
            needsSoundUnlock && !isPlaying && !shouldReduceMotion
              ? { opacity: 1, y: 0, scale: [1, 1.04, 1] }
              : { opacity: 1, y: 0 }
          }
          transition={
            needsSoundUnlock && !isPlaying
              ? { scale: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } }
              : { duration: 0.35 }
          }
          whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          className={`fixed top-12 right-3 sm:top-14 sm:right-6 z-50 inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-full backdrop-blur-md text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] ${
            audioError
              ? 'border border-white/15 bg-[#061A13]/75 text-[#FFF8E7]/60'
              : isPlaying
                ? 'border border-[#FFD700]/70 bg-[#061A13]/85 text-[#FFE875] shadow-[0_0_20px_rgba(255,215,0,0.28)]'
                : needsSoundUnlock
                  ? 'border border-[#FFD700] bg-[#061A13]/90 text-[#FFE875] shadow-[0_0_22px_rgba(255,215,0,0.38)]'
                  : 'border border-[#FFD700]/45 bg-[#061A13]/80 text-[#FFF8E7] shadow-[0_6px_18px_rgba(0,0,0,0.35)] hover:border-[#FFD700]/75'
          }`}
        >
          {audioError ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-[#FFF8E7]/60 shrink-0" />
              <span>Audio unavailable</span>
            </>
          ) : isPlaying ? (
            <>
              <span className="flex items-end gap-[2px] h-3.5 w-3.5 justify-center" aria-hidden="true">
                {[0, 0.2, 0.1].map((delay, idx) => (
                  <motion.span
                    key={idx}
                    className="w-[2.5px] rounded-full bg-[#FFD700]"
                    animate={
                      shouldReduceMotion
                        ? { height: idx === 1 ? 12 : 8 }
                        : { height: [4, idx === 1 ? 13 : 10, 5, 12, 4] }
                    }
                    transition={
                      shouldReduceMotion
                        ? undefined
                        : { duration: 0.9, delay, repeat: Infinity, ease: 'easeInOut' }
                    }
                  />
                ))}
              </span>
              <Pause className="w-3.5 h-3.5 text-[#FFD700] shrink-0" />
              <span className="sm:hidden">Playing</span>
              <span className="hidden sm:inline">Playing · {introMusic.title}</span>
            </>
          ) : needsSoundUnlock ? (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#FFD700] shrink-0" />
              <span className="sm:hidden">Tap for Sound</span>
              <span className="hidden sm:inline">Tap for Sound · {introMusic.title}</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#FFD700] shrink-0" />
              <Play className="w-3 h-3 text-[#FFE875] shrink-0" />
              <span className="sm:hidden">Play Music</span>
              <span className="hidden sm:inline">Play · {introMusic.title}</span>
            </>
          )}
        </motion.button>
      )}

      {/* 3-Act Flow: Landing (silent) -> Video (no controls) -> "Mamasko ko po" Popup -> Transition -> CarolingPage (music starts) */}
      <AnimatePresence mode="wait">
        {stage === 'landing' && (
          <LandingPage
            key="landing"
            onCompleteOpen={handleCompleteOpen}
          />
        )}

        {stage === 'video' && (
          <motion.main
            key="video"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="relative z-30 min-h-[100dvh] w-full max-w-3xl mx-auto px-4 sm:px-6 pt-20 pb-12 flex flex-col items-center justify-center"
          >
            {/* Dissolving golden arrival glow */}
            {!shouldReduceMotion && (
              <motion.div
                aria-hidden="true"
                className="fixed inset-0 z-30 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 48%, rgba(255, 248, 231, 0.55) 0%, rgba(255, 215, 0, 0.22) 42%, transparent 72%)',
                }}
                initial={{ opacity: 0.85 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
              />
            )}

            <div className="w-full">
              <VideoPlayer
                video={featuredVideo}
                autoPlayOnMount
                hideControls
                onEnded={handleVideoEnded}
              />
            </div>

            {/* Post-video "Mamasko ko po" notification popup */}
            <AnimatePresence>
              {showAfterVideoPopup && (
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={featuredVideo?.afterVideoPopup || 'Mamasko ko po'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-40 flex items-center justify-center px-5 bg-[#04110C]/60 backdrop-blur-sm"
                >
                  <motion.button
                    type="button"
                    onClick={triggerSecondTransition}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.84, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    className="w-full max-w-md rounded-3xl border border-[#FFD700]/70 bg-gradient-to-b from-[#134232]/95 to-[#061A13]/95 p-7 sm:p-9 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_40px_rgba(255,215,0,0.28)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
                  >
                    <div className="w-12 h-12 mx-auto mb-4 rounded-full border border-[#FFD700]/60 bg-[#C62828]/35 flex items-center justify-center shadow-[0_0_24px_rgba(255,215,0,0.35)]">
                      <Sparkles className="w-6 h-6 text-[#FFD700]" />
                    </div>

                    <p className="font-display gold-text-glow text-3xl sm:text-4xl font-semibold text-[#FFF8E7]">
                      {featuredVideo?.afterVideoPopup || 'Mamasko ko po'}
                    </p>

                    <p className="mt-2.5 text-sm sm:text-base text-[#FFE875]/85">
                      Merry Christmas! Opening your caroling surprise…
                    </p>

                    {/* Auto-transition golden progress bar */}
                    <div className="mt-6 h-1.5 w-full rounded-full bg-[#0B2B20] overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-[#C99700] via-[#FFD700] to-[#FFF3B0]"
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{
                          duration: shouldReduceMotion ? 1.6 : 2.4,
                          ease: 'linear',
                        }}
                      />
                    </div>
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Second golden light-bloom transition into CarolingPage */}
            {isSecondTransition && (
              <motion.div
                aria-hidden="true"
                className="fixed inset-0 z-50 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(255, 248, 231, 0.96) 0%, rgba(255, 215, 0, 0.75) 40%, rgba(11, 43, 32, 0) 78%)',
                }}
                initial={{ opacity: 0, scale: 0.78 }}
                animate={{ opacity: [0, 0.35, 0.96], scale: [0.78, 1.08, 1.38] }}
                transition={{
                  duration: shouldReduceMotion ? 0.4 : 0.85,
                  ease: 'easeInOut',
                }}
              />
            )}
          </motion.main>
        )}

        {stage === 'caroling' && (
          <CarolingPage
            key="caroling"
            isMusicPlaying={isPlaying}
            audioTime={audioTime}
            onReplayIntro={handleReplayIntro}
            onRewatchVideo={handleRewatchVideo}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
