import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const ORBIT_SPARKLES = [
  { id: 'sp-1', top: '-4%', left: '12%', size: 16, delay: 0 },
  { id: 'sp-2', top: '6%', right: '8%', size: 14, delay: 0.6 },
  { id: 'sp-3', top: '44%', left: '-5%', size: 12, delay: 1.2 },
  { id: 'sp-4', top: '48%', right: '-4%', size: 15, delay: 0.35 },
  { id: 'sp-5', bottom: '12%', left: '10%', size: 11, delay: 0.9 },
];

const BURST_PARTICLES = [
  { id: 'p-1', symbol: '♪', x: -78, y: -74, rotate: -22, delay: 0 },
  { id: 'p-2', symbol: '♫', x: 82, y: -78, rotate: 20, delay: 0.04 },
  { id: 'p-3', symbol: '✦', x: 0, y: -96, rotate: 12, delay: 0.06 },
  { id: 'p-4', symbol: '♪', x: -94, y: 12, rotate: -14, delay: 0.08 },
  { id: 'p-5', symbol: '♫', x: 94, y: 10, rotate: 24, delay: 0.1 },
  { id: 'p-6', symbol: '✦', x: -66, y: 74, rotate: -18, delay: 0.12 },
  { id: 'p-7', symbol: '♪', x: 68, y: 76, rotate: 16, delay: 0.14 },
  { id: 'p-8', symbol: '♫', x: 2, y: 92, rotate: -10, delay: 0.16 },
];

// 8 pairs of metallic gold zills evenly spaced around the rim
const ZILL_SLOTS = Array.from({ length: 8 }, (_, index) => {
  const angleDeg = index * 45;
  const rad = (angleDeg * Math.PI) / 180;
  const radius = 83;
  return {
    id: `zill-${index}`,
    angleDeg,
    cx: Number((130 + radius * Math.cos(rad)).toFixed(2)),
    cy: Number((125 + radius * Math.sin(rad)).toFixed(2)),
  };
});

function FourPointSparkle({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
        fill="#FFE875"
      />
    </svg>
  );
}

/**
 * Synthesizes a joyful 3-beat festive tambourine shake shimmer via Web Audio API.
 * Only invoked on explicit user click (never autoplayed).
 */
function playTambourineJingle(audioCtxRef) {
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
    const duration = 0.22;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      output[i] = Math.random() * 2 - 1;
    }

    // 3 celebratory shake bursts
    [0, 0.09, 0.19].forEach((offset, idx) => {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(5600 + idx * 650, now + offset);
      filter.Q.setValueAtTime(2.0, now + offset);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(idx === 2 ? 0.24 : 0.18, now + offset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.2);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(now + offset);
      noise.stop(now + offset + 0.21);
    });

    const partials = [
      { freq: 3420, offset: 0, peak: 0.065 },
      { freq: 4950, offset: 0.02, peak: 0.055 },
      { freq: 6420, offset: 0.09, peak: 0.055 },
      { freq: 8150, offset: 0.18, peak: 0.045 },
    ];

    partials.forEach(({ freq, offset, peak }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + offset);

      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(peak, now + offset + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + offset);
      osc.stop(now + offset + 0.21);
    });
  } catch {
    // Gracefully ignore if Web Audio API is restricted
  }
}

export default function Tambourine({ onOpen, isOpening = false, pulseKey = 0 }) {
  const shouldReduceMotion = useReducedMotion();
  const audioCtxRef = useRef(null);

  useEffect(() => {
    if (pulseKey > 0) {
      playTambourineJingle(audioCtxRef);
    }
  }, [pulseKey]);

  return (
    <div className="relative flex flex-col items-center justify-center py-2">
      {/* Ambient pulsing golden/crimson halo behind the tambourine */}
      <motion.div
        aria-hidden="true"
        className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full pointer-events-none blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 215, 0, 0.36) 0%, rgba(198, 40, 40, 0.16) 46%, transparent 72%)',
        }}
        animate={
          shouldReduceMotion
            ? { opacity: isOpening ? 0.95 : 0.65 }
            : isOpening
              ? { scale: [1, 1.5, 2.1], opacity: [0.7, 1, 0.95] }
              : { scale: [0.95, 1.07, 0.95], opacity: [0.55, 0.85, 0.55] }
        }
        transition={
          isOpening
            ? { duration: 1.0, ease: 'easeOut' }
            : { duration: 3.8, repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* Interactive Tambourine Button */}
      <motion.button
        type="button"
        onClick={onOpen}
        disabled={isOpening}
        aria-disabled={isOpening}
        aria-label="Tap the tambourine to open your Christmas surprise"
        whileHover={shouldReduceMotion || isOpening ? undefined : { scale: 1.06, rotate: -4 }}
        whileTap={shouldReduceMotion || isOpening ? undefined : { scale: 0.95 }}
        className={`relative group select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] focus-visible:ring-offset-8 focus-visible:ring-offset-[#0B2B20] rounded-full p-3 ${
          isOpening ? 'cursor-default' : 'cursor-pointer'
        }`}
      >
        {/* Opening choreography: expanding glowing golden light core, sound-waves & musical burst */}
        {isOpening && (
          <>
            {/* Radiant golden core expanding from center */}
            <motion.span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full pointer-events-none blur-xl z-20"
              style={{
                background:
                  'radial-gradient(circle, rgba(255, 253, 240, 0.98) 0%, rgba(255, 215, 0, 0.78) 45%, transparent 75%)',
              }}
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: [0.3, 1.8, 3.2], opacity: [0, 0.92, 1] }}
              transition={{ duration: 1.05, delay: 0.18, ease: 'easeOut' }}
            />

            {!shouldReduceMotion && (
              <>
                {[0, 0.12, 0.24].map((delay, idx) => (
                  <motion.span
                    key={`open-wave-${pulseKey}-${idx}`}
                    aria-hidden="true"
                    className="absolute inset-4 rounded-full border-2 border-[#FFD700]/80 pointer-events-none"
                    initial={{ scale: 0.72, opacity: 0.95 }}
                    animate={{ scale: 1.65 + idx * 0.18, opacity: 0 }}
                    transition={{ duration: 0.8, delay, ease: 'easeOut' }}
                  />
                ))}

                {BURST_PARTICLES.map((particle) => (
                  <motion.span
                    key={`${particle.id}-${pulseKey}`}
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 text-xl sm:text-2xl font-bold text-[#FFE875] pointer-events-none z-30 drop-shadow-[0_0_10px_rgba(255,215,0,0.95)]"
                    initial={{ x: '-50%', y: '-50%', scale: 0.4, opacity: 0, rotate: 0 }}
                    animate={{
                      x: `calc(-50% + ${particle.x}px)`,
                      y: `calc(-50% + ${particle.y}px)`,
                      scale: [0.5, 1.3, 0.95],
                      opacity: [0, 1, 0],
                      rotate: particle.rotate,
                    }}
                    transition={{ duration: 0.9, delay: particle.delay, ease: 'easeOut' }}
                  >
                    {particle.symbol}
                  </motion.span>
                ))}
              </>
            )}
          </>
        )}

        {/* Orbiting golden sparkles */}
        {ORBIT_SPARKLES.map((sparkle) => (
          <motion.span
            key={sparkle.id}
            aria-hidden="true"
            className="absolute pointer-events-none drop-shadow-[0_0_8px_rgba(255,215,0,0.85)]"
            style={{
              top: sparkle.top,
              bottom: sparkle.bottom,
              left: sparkle.left,
              right: sparkle.right,
            }}
            animate={
              shouldReduceMotion
                ? { opacity: 0.75 }
                : {
                    opacity: [0.25, 1, 0.25],
                    scale: [0.75, 1.18, 0.75],
                    rotate: [0, 20, 0],
                  }
            }
            transition={{
              duration: 2.6,
              delay: sparkle.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <FourPointSparkle size={sparkle.size} />
          </motion.span>
        ))}

        {/* Floating & shaking Tambourine container */}
        <motion.div
          className="relative z-10 w-52 h-56 sm:w-60 sm:h-64 md:w-68 md:h-72 flex items-center justify-center drop-shadow-[0_22px_38px_rgba(0,0,0,0.6)]"
          animate={
            shouldReduceMotion
              ? isOpening
                ? { scale: 1.06, opacity: 0.85 }
                : undefined
              : isOpening
                ? {
                    y: [0, -12, -4, -18, -26],
                    rotate: [0, -20, 20, -16, 16, -8, 6, 0],
                    scale: [1, 1.1, 1.06, 1.18, 1.24],
                  }
                : {
                    y: [0, -10, 0],
                    rotate: [-3, 3, -3],
                  }
          }
          transition={
            isOpening
              ? { duration: 0.95, ease: 'easeInOut' }
              : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <svg
            viewBox="0 0 260 290"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="tambRimGrad" x1="15%" y1="10%" x2="85%" y2="90%">
                <stop offset="0%" stopColor="#EF5350" />
                <stop offset="35%" stopColor="#C62828" />
                <stop offset="75%" stopColor="#9E1B1B" />
                <stop offset="100%" stopColor="#6E1111" />
              </linearGradient>

              <radialGradient id="drumheadGrad" cx="44%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#FFFDF7" />
                <stop offset="62%" stopColor="#FFF8E7" />
                <stop offset="92%" stopColor="#EEDBB5" />
                <stop offset="100%" stopColor="#D7BE8F" />
              </radialGradient>

              <linearGradient id="zillGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF7C2" />
                <stop offset="45%" stopColor="#FFD700" />
                <stop offset="100%" stopColor="#A67600" />
              </linearGradient>

              <linearGradient id="ribbonRedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E53935" />
                <stop offset="55%" stopColor="#C62828" />
                <stop offset="100%" stopColor="#8E1B1B" />
              </linearGradient>
              <linearGradient id="ribbonGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF3B0" />
                <stop offset="50%" stopColor="#FFD700" />
                <stop offset="100%" stopColor="#B8860B" />
              </linearGradient>
            </defs>

            {/* Flowing festive ribbons — untie & flutter away during opening */}
            <motion.g
              style={{ transformOrigin: '168px 214px' }}
              animate={
                shouldReduceMotion
                  ? isOpening
                    ? { opacity: 0 }
                    : undefined
                  : isOpening
                    ? {
                        x: [0, 14, 34],
                        y: [0, 12, 48],
                        rotate: [0, 18, 42],
                        opacity: [1, 0.9, 0],
                      }
                    : { rotate: [-2.5, 3, -2.5] }
              }
              transition={
                isOpening
                  ? { duration: 0.85, ease: 'easeOut' }
                  : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
              }
            >
              <path
                d="M167 212 C180 232, 198 250, 190 278 L178 270 L171 282 C175 256, 166 238, 160 218 Z"
                fill="url(#ribbonGoldGrad)"
                stroke="#FFF5BA"
                strokeWidth="0.8"
              />
              <path
                d="M162 214 C158 238, 144 256, 152 284 L163 274 L170 284 C162 258, 168 238, 170 216 Z"
                fill="url(#ribbonRedGrad)"
                stroke="#FF8A80"
                strokeWidth="0.7"
              />
              <path
                d="M164 214 C150 206, 142 214, 150 222 C156 224, 162 220, 164 214 Z"
                fill="#1B5E46"
              />
              <path
                d="M168 214 C180 204, 190 212, 182 220 C176 222, 170 219, 168 214 Z"
                fill="#227255"
              />
              <circle cx="166" cy="214" r="5" fill="url(#ribbonGoldGrad)" stroke="#FFF5BA" strokeWidth="1" />
              <circle cx="162" cy="218" r="2.6" fill="#E53935" />
              <circle cx="170" cy="218" r="2.6" fill="#E53935" />
            </motion.g>

            {/* Outer crimson rim shadow & body */}
            <circle cx="130" cy="125" r="98" fill="#540B0B" />
            <circle
              cx="130"
              cy="125"
              r="96"
              fill="url(#tambRimGrad)"
              stroke="#FF9E9E"
              strokeOpacity="0.28"
              strokeWidth="1.5"
            />

            {/* Subtle outer gold inlay ring */}
            <circle
              cx="130"
              cy="125"
              r="92"
              fill="none"
              stroke="#FFD700"
              strokeOpacity="0.4"
              strokeWidth="1.2"
              strokeDasharray="3 5"
            />

            {/* Ergonomic thumb grip slot on lower-left rim */}
            <g transform="translate(55, 156) rotate(-22.5)">
              <rect
                x="-6"
                y="-11"
                width="12"
                height="22"
                rx="6"
                fill="#0B2B20"
                stroke="#7A1414"
                strokeWidth="2"
              />
            </g>

            {/* 8 Zill slots and twin metallic gold jingles */}
            <motion.g
              animate={
                isOpening && !shouldReduceMotion
                  ? { scale: [1, 1.05, 0.98, 1.06, 1.02] }
                  : undefined
              }
              style={{ transformOrigin: '130px 125px' }}
              transition={{ duration: 0.75 }}
            >
              {ZILL_SLOTS.map((zill) => (
                <g
                  key={zill.id}
                  transform={`translate(${zill.cx}, ${zill.cy}) rotate(${zill.angleDeg + 90})`}
                >
                  <rect
                    x="-13"
                    y="-7"
                    width="26"
                    height="14"
                    rx="7"
                    fill="#3D0909"
                    stroke="#691010"
                    strokeWidth="1"
                  />
                  <ellipse
                    cx="-4"
                    cy="0.5"
                    rx="9.5"
                    ry="4.2"
                    fill="url(#zillGoldGrad)"
                    stroke="#FFF5BA"
                    strokeWidth="0.7"
                  />
                  <ellipse
                    cx="4"
                    cy="-0.5"
                    rx="9.5"
                    ry="4.2"
                    fill="url(#zillGoldGrad)"
                    stroke="#FFF5BA"
                    strokeWidth="0.7"
                  />
                  <line
                    x1="-7"
                    y1="-1.5"
                    x2="7"
                    y2="-1.5"
                    stroke="#FFFFFF"
                    strokeOpacity="0.65"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                  />
                  <circle cx="0" cy="0" r="1.8" fill="#FFF8E7" stroke="#8A6200" strokeWidth="0.6" />
                </g>
              ))}
            </motion.g>

            {/* Inner wooden bezel shadow */}
            <circle cx="130" cy="125" r="71" fill="#5D1010" />

            {/* Warm cream drumhead */}
            <circle
              cx="130"
              cy="125"
              r="68"
              fill="url(#drumheadGrad)"
              stroke="#D4AF37"
              strokeWidth="1.4"
            />

            {/* Inner rim cast shadow onto drumhead */}
            <circle
              cx="130"
              cy="125"
              r="65"
              fill="none"
              stroke="#B8860B"
              strokeOpacity="0.22"
              strokeWidth="4"
            />

            {/* Decorative gold filigree border on drumhead */}
            <circle
              cx="130"
              cy="125"
              r="57"
              fill="none"
              stroke="#C99700"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="4 4"
            />

            {/* Festive Christmas star & music emblem on drumhead */}
            <g opacity="0.9">
              <path
                d="M130 82 L135 113 L166 118 L135 123 L130 154 L125 123 L94 118 L125 113 Z"
                fill="#FFD700"
                fillOpacity="0.22"
              />
              <path
                d="M119 140 L119 107 L145 101 L145 134"
                fill="none"
                stroke="#C62828"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M119 114 L145 108"
                fill="none"
                stroke="#C99700"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <ellipse
                cx="114"
                cy="141"
                rx="7"
                ry="5.2"
                transform="rotate(-18 114 141)"
                fill="#C62828"
              />
              <ellipse
                cx="140"
                cy="135"
                rx="7"
                ry="5.2"
                transform="rotate(-18 140 135)"
                fill="#C62828"
              />
              <path
                d="M153 92 L154.8 97.2 L160 99 L154.8 100.8 L153 106 L151.2 100.8 L146 99 L151.2 97.2 Z"
                fill="#C99700"
              />
            </g>
          </svg>
        </motion.div>
      </motion.button>

      {/* Soft ground shadow scaling inversely with float */}
      <motion.div
        aria-hidden="true"
        className="w-36 sm:w-44 h-4 rounded-full bg-black/50 blur-md -mt-2 pointer-events-none"
        animate={
          shouldReduceMotion
            ? { opacity: isOpening ? 0.15 : 0.45 }
            : isOpening
              ? { scaleX: 0.72, opacity: 0.12 }
              : {
                  scaleX: [1, 0.88, 1],
                  opacity: [0.5, 0.32, 0.5],
                }
        }
        transition={
          isOpening
            ? { duration: 0.7, ease: 'easeOut' }
            : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
        }
      />
    </div>
  );
}
