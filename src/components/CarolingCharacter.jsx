import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const AMBIENT_NOTES = [
  { id: 'n1', symbol: '♪', left: '16%', top: '26%', delay: 0, duration: 3.1 },
  { id: 'n2', symbol: '♫', left: '78%', top: '22%', delay: 0.7, duration: 3.4 },
  { id: 'n3', symbol: '♥', left: '66%', top: '12%', delay: 1.3, duration: 3.6, isHeart: true },
  { id: 'n4', symbol: '♪', left: '34%', top: '10%', delay: 1.9, duration: 3.2 },
  { id: 'n5', symbol: '♫', left: '84%', top: '44%', delay: 0.4, duration: 2.9 },
];

const CHEER_BURST = [
  { id: 'c1', symbol: '♥', x: -64, y: -60, delay: 0, isHeart: true },
  { id: 'c2', symbol: '♫', x: 68, y: -64, delay: 0.05 },
  { id: 'c3', symbol: '✦', x: 0, y: -82, delay: 0.08 },
  { id: 'c4', symbol: '♥', x: -78, y: -12, delay: 0.1, isHeart: true },
  { id: 'c5', symbol: '♪', x: 78, y: -10, delay: 0.12 },
];

const MINI_ZILLS = Array.from({ length: 6 }, (_, index) => {
  const angle = (index * 60 * Math.PI) / 180;
  return {
    id: `mz-${index}`,
    cx: Number((258 + 20 * Math.cos(angle)).toFixed(2)),
    cy: Number((152 + 20 * Math.sin(angle)).toFixed(2)),
  };
});

export default function CarolingCharacter({ isMusicPlaying = false }) {
  const shouldReduceMotion = useReducedMotion();
  const [cheerKey, setCheerKey] = useState(0);
  const [isCheering, setIsCheering] = useState(false);
  const cheerTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (cheerTimerRef.current) clearTimeout(cheerTimerRef.current);
    };
  }, []);

  const handleCheer = () => {
    if (cheerTimerRef.current) clearTimeout(cheerTimerRef.current);
    setCheerKey((prev) => prev + 1);
    setIsCheering(true);
    cheerTimerRef.current = setTimeout(() => {
      setIsCheering(false);
    }, 750);
  };

  return (
    <div className="relative flex flex-col items-center justify-center my-4 sm:my-6">
      {/* Warm golden backdrop glow behind the caroler */}
      <motion.div
        aria-hidden="true"
        className="absolute w-72 h-64 sm:w-88 sm:h-72 rounded-full pointer-events-none blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 215, 0, 0.24) 0%, rgba(198, 40, 40, 0.14) 48%, transparent 74%)',
        }}
        animate={
          shouldReduceMotion
            ? { opacity: 0.7 }
            : isMusicPlaying
              ? { scale: [0.96, 1.08, 0.96], opacity: [0.65, 0.95, 0.65] }
              : { scale: [0.96, 1.03, 0.96], opacity: [0.5, 0.72, 0.5] }
        }
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Interactive Caroler Stage */}
      <motion.button
        type="button"
        onClick={handleCheer}
        aria-label="Tap the cute caroler to cheer"
        whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
        className="relative group cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] focus-visible:ring-offset-6 focus-visible:ring-offset-[#0B2B20] rounded-3xl px-2 pt-2"
      >
        {/* Floating musical notes & hearts */}
        {!shouldReduceMotion &&
          AMBIENT_NOTES.map((item) => (
            <motion.span
              key={item.id}
              aria-hidden="true"
              className={`absolute pointer-events-none text-base sm:text-lg font-bold ${
                item.isHeart
                  ? 'text-[#FF6B6B] drop-shadow-[0_0_8px_rgba(229,57,53,0.75)]'
                  : 'text-[#FFE875] drop-shadow-[0_0_8px_rgba(255,215,0,0.8)]'
              }`}
              style={{ left: item.left, top: item.top }}
              animate={
                isMusicPlaying
                  ? {
                      y: [6, -28, -42],
                      x: [0, item.isHeart ? 8 : -8, 4],
                      opacity: [0, 1, 0],
                      scale: [0.75, 1.15, 0.85],
                    }
                  : {
                      y: [4, -14, -22],
                      opacity: [0, 0.65, 0],
                      scale: [0.75, 0.95, 0.8],
                    }
              }
              transition={{
                duration: isMusicPlaying ? item.duration * 0.8 : item.duration * 1.2,
                delay: item.delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            >
              {item.symbol}
            </motion.span>
          ))}

        {/* Extra celebratory burst when tapped */}
        {isCheering && !shouldReduceMotion && (
          <>
            {CHEER_BURST.map((particle) => (
              <motion.span
                key={`${particle.id}-${cheerKey}`}
                aria-hidden="true"
                className={`absolute left-1/2 top-1/2 pointer-events-none text-xl font-bold z-20 ${
                  particle.isHeart
                    ? 'text-[#FF6B6B] drop-shadow-[0_0_10px_rgba(229,57,53,0.9)]'
                    : 'text-[#FFE875] drop-shadow-[0_0_10px_rgba(255,215,0,0.95)]'
                }`}
                initial={{ x: '-50%', y: '-50%', scale: 0.4, opacity: 0 }}
                animate={{
                  x: `calc(-50% + ${particle.x}px)`,
                  y: `calc(-50% + ${particle.y}px)`,
                  scale: [0.5, 1.25, 0.9],
                  opacity: [0, 1, 0],
                }}
                transition={{ duration: 0.72, delay: particle.delay, ease: 'easeOut' }}
              >
                {particle.symbol}
              </motion.span>
            ))}
          </>
        )}

        {/* Cute Chibi Caroler SVG */}
        <motion.div
          className="relative w-64 sm:w-76 md:w-84 h-auto drop-shadow-[0_18px_32px_rgba(0,0,0,0.55)]"
          animate={
            shouldReduceMotion
              ? undefined
              : isCheering
                ? { y: [0, -14, 0, -6, 0], rotate: [0, -3, 3, 0] }
                : isMusicPlaying
                  ? { y: [0, -6, 0], rotate: [-1.5, 1.5, -1.5] }
                  : { y: [0, -3, 0] }
          }
          transition={
            isCheering
              ? { duration: 0.65, ease: 'easeInOut' }
              : { duration: isMusicPlaying ? 1.8 : 3.6, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <svg
            viewBox="0 0 340 280"
            className="w-full h-auto overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="parolHaloGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF7C2" stopOpacity="0.9" />
                <stop offset="45%" stopColor="#FFD700" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#FFD700" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="parolStarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF7C2" />
                <stop offset="50%" stopColor="#FFD700" />
                <stop offset="100%" stopColor="#C99700" />
              </linearGradient>
              <linearGradient id="coatRedGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#E53935" />
                <stop offset="55%" stopColor="#C62828" />
                <stop offset="100%" stopColor="#8E1B1B" />
              </linearGradient>
              <linearGradient id="snowMoundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFF8E7" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#FFF8E7" stopOpacity="0.04" />
              </linearGradient>
            </defs>

            {/* Soft snowy ground & warm lantern light pool */}
            <ellipse cx="172" cy="252" rx="134" ry="18" fill="url(#snowMoundGrad)" />
            <ellipse cx="76" cy="249" rx="44" ry="9" fill="#FFD700" fillOpacity="0.16" />

            {/* Bamboo Parol pole held in left hand */}
            <line
              x1="128"
              y1="170"
              x2="74"
              y2="90"
              stroke="#C99700"
              strokeWidth="4.2"
              strokeLinecap="round"
            />

            {/* Glowing Golden Parol Star Lantern */}
            <g transform="translate(72, 82)">
              <motion.circle
                cx="0"
                cy="0"
                r="42"
                fill="url(#parolHaloGrad)"
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { scale: [0.92, 1.12, 0.92], opacity: [0.75, 1, 0.75] }
                }
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Swaying Parol paper tails */}
              <motion.g
                style={{ transformOrigin: '0px 24px' }}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { rotate: [-4, 5, -4] }
                }
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <path
                  d="M-8 22 L-16 56 L-9 50 L-3 58 L-2 22 Z"
                  fill="#FFF8E7"
                  opacity="0.92"
                />
                <path
                  d="M8 22 L16 56 L9 50 L3 58 L2 22 Z"
                  fill="#FFD700"
                  opacity="0.92"
                />
              </motion.g>

              {/* Outer Parol hoop & 5-point Filipino star */}
              <circle
                cx="0"
                cy="0"
                r="28"
                fill="none"
                stroke="#FFF3B0"
                strokeOpacity="0.55"
                strokeWidth="1.4"
              />
              <polygon
                points="0,-29 8,-10 28,-9 12,4 18,24 0,13 -18,24 -12,4 -28,-9 -8,-10"
                fill="url(#parolStarGrad)"
                stroke="#FFF8E7"
                strokeWidth="1.2"
              />
              <polygon
                points="0,-16 4.5,-5.5 15,-5 7,2 10,13 0,7 -10,13 -7,2 -15,-5 -4.5,-5.5"
                fill="#C62828"
                stroke="#FFE875"
                strokeWidth="0.9"
              />
              <circle cx="0" cy="0" r="4.2" fill="#FFFDF5" />
            </g>

            {/* Cute Caroler Character */}
            <motion.g
              style={{ transformOrigin: '185px 240px' }}
              animate={
                shouldReduceMotion
                  ? undefined
                  : isMusicPlaying
                    ? { rotate: [-2.5, 2.5, -2.5] }
                    : { rotate: [-1, 1, -1] }
              }
              transition={{
                duration: isMusicPlaying ? 1.4 : 3.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              {/* Boots */}
              <rect x="158" y="226" width="20" height="22" rx="8" fill="#4E2A1E" />
              <rect x="192" y="226" width="20" height="22" rx="8" fill="#4E2A1E" />
              <ellipse cx="166" cy="246" rx="12" ry="5.5" fill="#3B1D14" />
              <ellipse cx="204" cy="246" rx="12" ry="5.5" fill="#3B1D14" />
              {/* Fluffy boot trim */}
              <rect x="156" y="223" width="24" height="6" rx="3" fill="#FFF8E7" />
              <rect x="190" y="223" width="24" height="6" rx="3" fill="#FFF8E7" />

              {/* Left arm & mitten holding Parol pole */}
              <path
                d="M156 164 C144 166, 136 169, 129 170"
                fill="none"
                stroke="#C62828"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <circle cx="127" cy="170" r="8.5" fill="#134232" stroke="#FFD700" strokeWidth="1.3" />

              {/* Right arm & mitten holding mini tambourine (animated shake!) */}
              <motion.g
                style={{ transformOrigin: '214px 164px' }}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : isCheering
                      ? { rotate: [0, -24, 22, -16, 14, 0] }
                      : isMusicPlaying
                        ? { rotate: [-8, 12, -8] }
                        : { rotate: [-2, 3, -2] }
                }
                transition={{
                  duration: isCheering ? 0.55 : isMusicPlaying ? 0.65 : 2.6,
                  repeat: isCheering ? 0 : Infinity,
                  ease: 'easeInOut',
                }}
              >
                <path
                  d="M214 164 C228 162, 238 158, 245 155"
                  fill="none"
                  stroke="#C62828"
                  strokeWidth="15"
                  strokeLinecap="round"
                />
                <circle cx="246" cy="155" r="8.5" fill="#134232" stroke="#FFD700" strokeWidth="1.3" />

                {/* Miniature Tambourine */}
                <g>
                  <circle cx="258" cy="152" r="23" fill="#8E1B1B" />
                  <circle
                    cx="258"
                    cy="152"
                    r="21.5"
                    fill="#C62828"
                    stroke="#FF9E9E"
                    strokeOpacity="0.3"
                    strokeWidth="1"
                  />
                  {MINI_ZILLS.map((mz) => (
                    <circle
                      key={mz.id}
                      cx={mz.cx}
                      cy={mz.cy}
                      r="3.2"
                      fill="#FFD700"
                      stroke="#FFF3B0"
                      strokeWidth="0.6"
                    />
                  ))}
                  <circle cx="258" cy="152" r="14.5" fill="#FFF8E7" stroke="#C99700" strokeWidth="1.1" />
                </g>
              </motion.g>

              {/* Festive Holiday Coat Body */}
              <path
                d="M156 154 L214 154 L226 225 C206 230, 164 230, 144 225 Z"
                fill="url(#coatRedGrad)"
                stroke="#FFE875"
                strokeOpacity="0.35"
                strokeWidth="1.2"
              />
              {/* Fluffy coat bottom hem */}
              <rect x="142" y="218" width="86" height="10" rx="5" fill="#FFF8E7" />
              {/* Gold coat buttons */}
              <circle cx="185" cy="176" r="2.6" fill="#FFD700" />
              <circle cx="185" cy="196" r="2.6" fill="#FFD700" />
              <circle cx="185" cy="210" r="2.6" fill="#FFD700" />

              {/* Open Christmas Songbook held at chest */}
              <g transform="translate(185, 184)">
                <path
                  d="M-22 -12 L0 -8 L22 -12 L24 14 L0 18 L-24 14 Z"
                  fill="#8E1B1B"
                  stroke="#FFD700"
                  strokeWidth="1.1"
                />
                <path
                  d="M-19 -10 L0 -6 L0 15 L-21 11 Z"
                  fill="#FFF8E7"
                />
                <path
                  d="M19 -10 L0 -6 L0 15 L21 11 Z"
                  fill="#F4E6C8"
                />
                {/* Tiny music note lines on open songbook */}
                <line x1="-15" y1="-2" x2="-5" y2="-1" stroke="#C62828" strokeOpacity="0.45" strokeWidth="1.2" />
                <line x1="-15" y1="3" x2="-5" y2="4" stroke="#C62828" strokeOpacity="0.45" strokeWidth="1.2" />
                <line x1="5" y1="-1" x2="15" y2="-2" stroke="#C62828" strokeOpacity="0.45" strokeWidth="1.2" />
                <line x1="5" y1="4" x2="15" y2="3" stroke="#C62828" strokeOpacity="0.45" strokeWidth="1.2" />
              </g>

              {/* Fluttering winter scarf tail */}
              <motion.path
                d="M164 152 C152 162, 146 178, 152 192 L166 188 C162 176, 166 164, 174 154 Z"
                fill="#134232"
                stroke="#FFD700"
                strokeWidth="1.2"
                style={{ transformOrigin: '168px 153px' }}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { rotate: [-4, 6, -4] }
                }
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              />
              {/* Scarf collar */}
              <rect
                x="156"
                y="143"
                width="58"
                height="15"
                rx="7.5"
                fill="#134232"
                stroke="#FFD700"
                strokeWidth="1.3"
              />

              {/* Cute Chibi Head */}
              {/* Hair back tufts */}
              <circle cx="155" cy="122" r="10" fill="#4A2C2A" />
              <circle cx="215" cy="122" r="10" fill="#4A2C2A" />
              {/* Face */}
              <circle
                cx="185"
                cy="113"
                r="34"
                fill="#FCD8C1"
                stroke="#E5B293"
                strokeWidth="1.2"
              />
              {/* Cute bangs */}
              <path
                d="M153 106 C158 88, 176 86, 185 95 C195 86, 212 88, 217 106 C206 96, 194 98, 185 103 C176 98, 164 96, 153 106 Z"
                fill="#4A2C2A"
              />

              {/* Rosy cheeks */}
              <ellipse cx="164" cy="122" rx="6.5" ry="4" fill="#FF8A80" fillOpacity="0.6" />
              <ellipse cx="206" cy="122" rx="6.5" ry="4" fill="#FF8A80" fillOpacity="0.6" />

              {/* Periodically blinking sparkly eyes */}
              <motion.g
                style={{ transformOrigin: '185px 113px' }}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { scaleY: [1, 1, 0.1, 1, 1] }
                }
                transition={{
                  duration: 4.2,
                  times: [0, 0.86, 0.9, 0.94, 1],
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <circle cx="171" cy="113" r="4.3" fill="#231715" />
                <circle cx="199" cy="113" r="4.3" fill="#231715" />
                <circle cx="169.5" cy="111.3" r="1.5" fill="#FFFFFF" />
                <circle cx="197.5" cy="111.3" r="1.5" fill="#FFFFFF" />
              </motion.g>

              {/* Singing mouth when music is playing / warm smile when paused */}
              {isMusicPlaying ? (
                <motion.ellipse
                  cx="185"
                  cy="127"
                  rx="4.8"
                  ry="4"
                  fill="#B71C1C"
                  stroke="#7F1313"
                  strokeWidth="1"
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : { ry: [2.8, 5.4, 3.2, 5.0, 2.8], rx: [4.2, 5.2, 4.5, 5.0, 4.2] }
                  }
                  transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut' }}
                />
              ) : (
                <path
                  d="M178 126 Q185 133 192 126"
                  fill="none"
                  stroke="#8E3B30"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              )}

              {/* Plush Santa Hat */}
              <path
                d="M148 86 C154 48, 196 36, 226 68 C210 66, 200 72, 214 86 Z"
                fill="url(#coatRedGrad)"
                stroke="#FFE875"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              {/* Fluffy hat brim */}
              <rect x="145" y="81" width="76" height="14" rx="7" fill="#FFF8E7" />
              {/* Softly bobbing white pom-pom */}
              <motion.circle
                cx="228"
                cy="70"
                r="8.5"
                fill="#FFF8E7"
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { y: [0, -2.5, 0] }
                }
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.g>
          </svg>
        </motion.div>
      </motion.button>

      {/* Live status caption under the caroler */}
      <p className="mt-1 text-xs sm:text-sm font-medium text-[#FFE875]/85 tracking-wide">
        {isMusicPlaying
          ? '♪ Singing along to Christmas melodies · Tap to cheer!'
          : '✨ Ready to carol for you · Tap to wave!'}
      </p>
    </div>
  );
}
