import { memo, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import christmasConfig from '../config/christmasConfig';

const LINE_BURST_SPARKLES = [
  { id: 'lb-1', symbol: '✦', left: '12%', top: '18%', dx: -24, dy: -22 },
  { id: 'lb-2', symbol: '♪', left: '24%', top: '10%', dx: -12, dy: -28 },
  { id: 'lb-3', symbol: '✨', left: '50%', top: '8%', dx: 0, dy: -26 },
  { id: 'lb-4', symbol: '♫', left: '76%', top: '12%', dx: 14, dy: -28 },
  { id: 'lb-5', symbol: '✦', left: '88%', top: '20%', dx: 24, dy: -20 },
  { id: 'lb-6', symbol: '♪', left: '18%', bottom: '18%', dx: -20, dy: 18 },
];

const EQ_DELAYS = [0, 0.16, 0.08];

function EqualizerBars({ isMusicPlaying, shouldReduceMotion }) {
  return (
    <span
      aria-hidden="true"
      className="hidden sm:flex items-end gap-[3px] h-6 w-5 justify-center shrink-0"
    >
      {EQ_DELAYS.map((delay, idx) => (
        <motion.span
          key={idx}
          className="w-[3px] rounded-full bg-gradient-to-t from-[#C99700] via-[#FFD700] to-[#FFFDF7]"
          animate={
            shouldReduceMotion || !isMusicPlaying
              ? { height: idx === 1 ? 14 : 9 }
              : { height: [6, idx === 1 ? 24 : 18, 9, 22, 6] }
          }
          transition={
            shouldReduceMotion || !isMusicPlaying
              ? undefined
              : { duration: 0.85, delay, repeat: Infinity, ease: 'easeInOut' }
          }
        />
      ))}
    </span>
  );
}

function SyncedLyrics({ audioRef, isMusicPlaying = false }) {
  const shouldReduceMotion = useReducedMotion();
  const lyrics = christmasConfig.landing.introMusic?.lyrics || [];
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const progressBarRef = useRef(null);

  useEffect(() => {
    const audio = audioRef?.current;
    if (!audio || lyrics.length === 0) return undefined;

    const syncFromAudio = () => {
      const currentTime = audio.currentTime || 0;
      let nextIdx = 0;
      for (let i = 0; i < lyrics.length; i += 1) {
        if (currentTime >= lyrics[i].time) {
          nextIdx = i;
        } else {
          break;
        }
      }

      if (nextIdx !== activeIndexRef.current) {
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }

      if (progressBarRef.current) {
        const lineStart = lyrics[nextIdx]?.time ?? 0;
        const lineEnd = lyrics[nextIdx + 1]?.time ?? (audio.duration || 60.05);
        const lineSpan = Math.max(0.5, lineEnd - lineStart);
        const ratio = Math.min(1, Math.max(0, (currentTime - lineStart) / lineSpan));
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(3)})`;
      }
    };

    syncFromAudio();
    audio.addEventListener('timeupdate', syncFromAudio);
    audio.addEventListener('seeked', syncFromAudio);
    return () => {
      audio.removeEventListener('timeupdate', syncFromAudio);
      audio.removeEventListener('seeked', syncFromAudio);
    };
  }, [audioRef, lyrics]);

  if (lyrics.length === 0) return null;

  const activeLine = lyrics[activeIndex]?.text || '';
  const nextLine = lyrics[activeIndex + 1]?.text || null;

  return (
    <section
      aria-live="polite"
      aria-label="Song lyrics"
      className="relative z-30 w-full max-w-4xl mx-auto px-3 sm:px-6 mt-2 mb-4"
    >
      {/* Lightweight radial spotlight halo (zero blur filter cost) */}
      <div
        aria-hidden="true"
        className="absolute inset-x-4 -inset-y-4 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 215, 0, 0.22) 0%, rgba(198, 40, 40, 0.1) 50%, transparent 75%)',
        }}
      />

      <div className="relative overflow-hidden rounded-3xl border border-[#FFD700]/50 bg-[#061A13]/90 sm:bg-[#061A13]/82 sm:backdrop-blur-md px-5 sm:px-8 pt-4 sm:pt-5 pb-4 shadow-[0_18px_42px_rgba(0,0,0,0.55),0_0_28px_rgba(255,215,0,0.16)] text-center">
        {/* Diagonal golden shimmer sweep triggered on line change */}
        {!shouldReduceMotion && (
          <motion.span
            key={`sweep-${activeIndex}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#FFE875]/20 to-transparent skew-x-[-20deg]"
            initial={{ x: '-140%', opacity: 0 }}
            animate={{ x: '420%', opacity: [0, 1, 0] }}
            transition={{ duration: 1.0, ease: 'easeOut' }}
          />
        )}

        {/* Radial sparkle & music note burst on line transition */}
        {!shouldReduceMotion &&
          LINE_BURST_SPARKLES.map((sp, idx) => (
            <motion.span
              key={`${sp.id}-${activeIndex}`}
              aria-hidden="true"
              className="pointer-events-none absolute text-sm sm:text-base text-[#FFE875]"
              style={{ left: sp.left, top: sp.top, bottom: sp.bottom }}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 0 }}
              animate={{
                x: sp.dx,
                y: sp.dy,
                scale: [0.5, 1.2, 0.85],
                opacity: [0, 0.95, 0],
              }}
              transition={{ duration: 0.85, delay: idx * 0.04, ease: 'easeOut' }}
            >
              {sp.symbol}
            </motion.span>
          ))}

        {/* Active lyric with GPU-only spring reveal (no blur filter!) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.9, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 1.04, y: -10 }
            }
            transition={{
              duration: shouldReduceMotion ? 0.25 : 0.36,
              ease: 'easeOut',
            }}
            className="relative z-10 flex items-center justify-center gap-3 sm:gap-5"
          >
            <EqualizerBars
              isMusicPlaying={isMusicPlaying}
              shouldReduceMotion={shouldReduceMotion}
            />

            <p className="font-display font-bold text-xl sm:text-3xl md:text-4xl leading-snug tracking-tight gold-text-glow bg-gradient-to-b from-[#FFFFFF] via-[#FFF3B0] to-[#FFD700] bg-clip-text text-transparent">
              {activeLine}
            </p>

            <EqualizerBars
              isMusicPlaying={isMusicPlaying}
              shouldReduceMotion={shouldReduceMotion}
            />
          </motion.div>
        </AnimatePresence>

        {/* Next-line preview */}
        {nextLine && (
          <p className="relative z-10 text-xs sm:text-sm md:text-base italic text-[#FFE875]/65 mt-2 truncate">
            {nextLine}
          </p>
        )}

        {/* Live glowing line progress bar updated directly via ref (0 React re-renders) */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#C99700] via-[#FFD700] to-[#FFF8E7] transition-transform duration-200 ease-linear"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </section>
  );
}

export default memo(SyncedLyrics);
