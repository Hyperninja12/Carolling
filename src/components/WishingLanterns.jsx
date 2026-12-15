import { useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import christmasConfig from '../config/christmasConfig';

const AMBIENT_LANTERNS = [
  { id: 'al-1', left: '7%', size: 34, duration: 20, delay: -4, sway: 18, opacity: 0.65, mobile: true },
  { id: 'al-2', left: '19%', size: 46, duration: 24, delay: -14, sway: -22, opacity: 0.8, mobile: false },
  { id: 'al-3', left: '31%', size: 28, duration: 18, delay: -9, sway: 14, opacity: 0.55, mobile: true },
  { id: 'al-4', left: '44%', size: 52, duration: 26, delay: -20, sway: -16, opacity: 0.72, mobile: false },
  { id: 'al-5', left: '58%', size: 36, duration: 21, delay: -6, sway: 20, opacity: 0.68, mobile: true },
  { id: 'al-6', left: '70%', size: 44, duration: 23, delay: -17, sway: -24, opacity: 0.78, mobile: false },
  { id: 'al-7', left: '81%', size: 30, duration: 19, delay: -11, sway: 16, opacity: 0.6, mobile: true },
  { id: 'al-8', left: '91%', size: 40, duration: 22, delay: -2, sway: -18, opacity: 0.7, mobile: true },
  { id: 'al-9', left: '14%', size: 26, duration: 17, delay: -12, sway: 12, opacity: 0.48, mobile: false },
];

const SHOOTING_STARS = [
  { id: 'ss-1', top: '9%', left: '12%', delay: 1.5, repeatDelay: 6.5, duration: 1.15 },
  { id: 'ss-2', top: '18%', left: '54%', delay: 4.8, repeatDelay: 8.5, duration: 1.05 },
  { id: 'ss-3', top: '26%', left: '28%', delay: 8.2, repeatDelay: 10.5, duration: 1.2 },
];

function SkyLanternSvg({ className = 'w-10 h-14' }) {
  const uid = useId().replace(/:/g, '');
  const glowId = `lanternGlow-${uid}`;
  const bodyId = `lanternBody-${uid}`;

  return (
    <svg viewBox="0 0 64 84" className={`${className} overflow-visible`} aria-hidden="true">
      <defs>
        <radialGradient id={glowId} cx="50%" cy="55%" r="52%">
          <stop offset="0%" stopColor="#FFF7C2" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#FFD700" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFD700" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={bodyId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#D84315" stopOpacity="0.92" />
          <stop offset="36%" stopColor="#FFB300" stopOpacity="0.94" />
          <stop offset="78%" stopColor="#FFD700" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#FFF7C2" stopOpacity="0.98" />
        </linearGradient>
      </defs>

      <circle cx="32" cy="44" r="32" fill={`url(#${glowId})`} />

      <path
        d="M21 16 C27 12, 37 12, 43 16 L51 32 C53 42, 48 56, 43 66 L21 66 C16 56, 11 42, 13 32 Z"
        fill={`url(#${bodyId})`}
        stroke="#FFE875"
        strokeOpacity="0.55"
        strokeWidth="0.9"
      />

      <path
        d="M27 14 C22 30, 22 48, 25 66 M37 14 C42 30, 42 48, 39 66"
        fill="none"
        stroke="#B7410E"
        strokeOpacity="0.32"
        strokeWidth="0.8"
      />

      <ellipse cx="32" cy="66" rx="11" ry="2.8" fill="#5D220A" stroke="#FFD700" strokeOpacity="0.45" strokeWidth="0.7" />
      <ellipse cx="32" cy="63" rx="3.4" ry="5" fill="#FFFFFF" opacity="0.92" />
      <ellipse cx="32" cy="61.5" rx="5.5" ry="7" fill="#FFE875" opacity="0.45" />
    </svg>
  );
}

/**
 * Plays a gentle 3-note pentatonic golden chime when a lantern is released.
 */
function playWishChime(audioCtxRef) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const notes = [1046.5, 1318.5, 1567.98];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0005, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, start + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  } catch {
    // Gracefully ignore if Web Audio API is unavailable
  }
}

export function WishingLanternSky({ isMusicPlaying = false, releasedLanterns = [] }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-[15]"
      aria-hidden="true"
    >
      {!shouldReduceMotion &&
        SHOOTING_STARS.map((star) => (
          <motion.div
            key={star.id}
            className="absolute flex items-center"
            style={{ top: star.top, left: star.left, rotate: '24deg' }}
            initial={{ x: '-10vw', y: '-6vh', opacity: 0 }}
            animate={{
              x: ['-10vw', '52vw'],
              y: ['-6vh', '22vh'],
              opacity: [0, 1, 0.9, 0],
            }}
            transition={{
              duration: star.duration,
              delay: star.delay,
              repeat: Infinity,
              repeatDelay: star.repeatDelay,
              ease: 'easeOut',
            }}
          >
            <span
              className="w-24 sm:w-32 h-[2px] rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,215,0,0) 0%, rgba(255,215,0,0.65) 65%, #FFFFFF 100%)',
              }}
            />
            <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_12px_#FFD700]" />
          </motion.div>
        ))}

      {AMBIENT_LANTERNS.map((lantern, index) => {
        const visibilityClass = lantern.mobile ? 'block' : 'hidden sm:block';

        if (shouldReduceMotion) {
          return (
            <div
              key={lantern.id}
              className={`absolute ${visibilityClass}`}
              style={{
                left: lantern.left,
                top: `${12 + ((index * 13) % 72)}%`,
                width: lantern.size,
                opacity: lantern.opacity * 0.8,
              }}
            >
              <SkyLanternSvg className="w-full h-auto" />
            </div>
          );
        }

        return (
          <motion.div
            key={lantern.id}
            className={`absolute top-0 ${visibilityClass}`}
            style={{
              left: lantern.left,
              width: lantern.size,
            }}
            initial={{ y: '108vh', x: 0, opacity: 0 }}
            animate={{
              y: ['108vh', '-18vh'],
              x: [0, lantern.sway, -lantern.sway * 0.55, lantern.sway * 0.3, 0],
              rotate: [-3, 3, -2, 2, -3],
              opacity: [0, lantern.opacity, lantern.opacity, 0],
            }}
            transition={{
              y: {
                duration: isMusicPlaying ? lantern.duration * 0.88 : lantern.duration,
                repeat: Infinity,
                ease: 'linear',
                delay: lantern.delay,
              },
              x: {
                duration: lantern.duration * 0.75,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: lantern.delay,
              },
              rotate: {
                duration: 5.5,
                repeat: Infinity,
                ease: 'easeInOut',
              },
              opacity: {
                duration: lantern.duration,
                repeat: Infinity,
                ease: 'linear',
                delay: lantern.delay,
                times: [0, 0.12, 0.88, 1],
              },
            }}
          >
            <SkyLanternSvg className="w-full h-auto" />
          </motion.div>
        );
      })}

      <AnimatePresence>
        {releasedLanterns.map((lantern) => (
          <motion.div
            key={lantern.id}
            className="absolute top-0 -translate-x-1/2 flex flex-col items-center z-20"
            style={{ left: lantern.left }}
            initial={
              shouldReduceMotion
                ? { y: '45vh', opacity: 0 }
                : { y: '95vh', x: 0, scale: 0.72, opacity: 0 }
            }
            animate={
              shouldReduceMotion
                ? { y: '35vh', opacity: [0, 1, 0] }
                : {
                    y: ['95vh', '-22vh'],
                    x: [0, lantern.sway, -lantern.sway * 0.6, lantern.sway * 0.3],
                    scale: [0.75, 1.08, 0.92],
                    opacity: [0, 1, 1, 0],
                  }
            }
            exit={{ opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 4.5 : 10.5,
              ease: 'easeOut',
              times: shouldReduceMotion ? [0, 0.25, 1] : [0, 0.12, 0.85, 1],
            }}
          >
            <div className="w-14 sm:w-16 drop-shadow-[0_0_24px_rgba(255,215,0,0.85)]">
              <SkyLanternSvg className="w-full h-auto" />
            </div>
            {lantern.text && (
              <span className="mt-1 px-3 py-1 rounded-full border border-[#FFD700]/60 bg-[#061A13]/85 backdrop-blur-sm text-[11px] sm:text-xs font-medium text-[#FFE875] shadow-[0_6px_18px_rgba(0,0,0,0.45)] whitespace-nowrap max-w-[200px] truncate">
                ✨ {lantern.text}
              </span>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function WishingLanternCard({ onReleaseWish, wishCount = 0 }) {
  const shouldReduceMotion = useReducedMotion();
  const [wishInput, setWishInput] = useState('');
  const audioCtxRef = useRef(null);
  const config = christmasConfig.caroling.wishingLanterns;
  const defaultWishes = config?.defaultWishes || ['Peace & Love'];

  const handleSubmit = (event) => {
    event.preventDefault();
    playWishChime(audioCtxRef);

    const trimmed = wishInput.trim();
    const chosenWish =
      trimmed || defaultWishes[wishCount % defaultWishes.length];

    onReleaseWish?.(chosenWish);
    setWishInput('');
  };

  return (
    <motion.section
      aria-labelledby="wishing-lanterns-heading"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.2, ease: 'easeOut' }}
      className="w-full rounded-3xl border border-[#FFD700]/35 bg-[#061A13]/72 backdrop-blur-md p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.42),0_0_30px_rgba(255,215,0,0.08)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-14 shrink-0 flex items-center justify-center rounded-2xl bg-[#0B2B20]/80 border border-[#FFD700]/30 p-1">
            <SkyLanternSvg className="w-full h-full" />
          </div>
          <div>
            <h2
              id="wishing-lanterns-heading"
              className="font-display text-xl sm:text-2xl font-semibold text-[#FFF8E7]"
            >
              {config?.title || 'Make a Christmas Wish'}
            </h2>
            <p className="text-xs sm:text-sm text-[#FFF8E7]/75 mt-0.5">
              {config?.subtitle}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={wishInput}
          onChange={(e) => setWishInput(e.target.value)}
          maxLength={60}
          placeholder={config?.placeholder || 'Type your Christmas wish… (optional)'}
          aria-label="Christmas wish"
          className="flex-1 px-4 py-3 rounded-2xl border border-[#FFD700]/30 bg-[#0B2B20]/75 text-sm sm:text-base text-[#FFF8E7] placeholder:text-[#FFF8E7]/45 focus:outline-none focus:border-[#FFD700] focus:ring-2 focus:ring-[#FFD700]/35 transition-colors"
        />

        <motion.button
          type="submit"
          whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border border-[#FFD700]/75 bg-gradient-to-r from-[#E53935] via-[#C62828] to-[#9A1B1B] text-white font-semibold text-sm sm:text-base shadow-[0_10px_24px_rgba(0,0,0,0.4),0_0_20px_rgba(255,215,0,0.2)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] shrink-0"
        >
          <Sparkles className="w-4 h-4 text-[#FFE875]" />
          <span>{config?.buttonLabel || 'Release a Lantern ✨'}</span>
        </motion.button>
      </form>

      {wishCount > 0 && (
        <p className="mt-3.5 text-center sm:text-left text-xs sm:text-sm text-[#FFE875]/90">
          ✨ {wishCount} glowing {wishCount === 1 ? 'lantern' : 'lanterns'} sent into the Christmas sky
        </p>
      )}
    </motion.section>
  );
}

