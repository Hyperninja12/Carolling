import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const MINI_BURST = [
  { id: 'mb-1', symbol: '♥', x: -28, y: -32, isHeart: true },
  { id: 'mb-2', symbol: '✦', x: 28, y: -34, isHeart: false },
  { id: 'mb-3', symbol: '♪', x: 0, y: -44, isHeart: false },
];

function InteractiveStickerButton({
  label,
  isMusicPlaying = false,
  className = '',
  idleAnimate,
  playingAnimate,
  children,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [burstKey, setBurstKey] = useState(0);
  const [isCheering, setIsCheering] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleTap = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setBurstKey((prev) => prev + 1);
    setIsCheering(true);
    timerRef.current = setTimeout(() => {
      setIsCheering(false);
    }, 650);
  };

  return (
    <motion.button
      type="button"
      onClick={handleTap}
      aria-label={label}
      whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
      className={`relative inline-flex items-center justify-center cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] rounded-2xl ${className}`}
    >
      {isCheering && !shouldReduceMotion && (
        <>
          {MINI_BURST.map((item, idx) => (
            <motion.span
              key={`${item.id}-${burstKey}`}
              aria-hidden="true"
              className={`absolute left-1/2 top-1/3 pointer-events-none text-sm font-bold z-20 ${
                item.isHeart
                  ? 'text-[#FF6B6B] drop-shadow-[0_0_6px_rgba(229,57,53,0.85)]'
                  : 'text-[#FFE875] drop-shadow-[0_0_6px_rgba(255,215,0,0.9)]'
              }`}
              initial={{ x: '-50%', y: '-50%', scale: 0.4, opacity: 0 }}
              animate={{
                x: `calc(-50% + ${item.x}px)`,
                y: `calc(-50% + ${item.y}px)`,
                scale: [0.5, 1.2, 0.85],
                opacity: [0, 1, 0],
              }}
              transition={{ duration: 0.62, delay: idx * 0.04, ease: 'easeOut' }}
            >
              {item.symbol}
            </motion.span>
          ))}
        </>
      )}

      <motion.div
        className="w-full h-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)]"
        animate={
          shouldReduceMotion
            ? undefined
            : isCheering
              ? { y: [0, -10, 0, -5, 0], scale: [1, 1.12, 1] }
              : isMusicPlaying
                ? playingAnimate
                : idleAnimate
        }
        transition={
          isCheering
            ? { duration: 0.55, ease: 'easeInOut' }
            : {
                duration: isMusicPlaying ? 1.35 : 2.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
      >
        {children}
      </motion.div>
    </motion.button>
  );
}

export function CuteSnowmanSticker({ isMusicPlaying = false, className = 'w-20 h-22 sm:w-28 sm:h-30' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <InteractiveStickerButton
      label="Tap cute snowman to cheer"
      isMusicPlaying={isMusicPlaying}
      className={className}
      idleAnimate={{ y: [0, -5, 0], rotate: [-2, 2, -2] }}
      playingAnimate={{ y: [0, -9, 0], rotate: [-4, 4, -4] }}
    >
      <svg viewBox="0 0 140 150" className="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id="snowBodyGrad" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#FFF8E7" />
            <stop offset="100%" stopColor="#E6DCC6" />
          </radialGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="70" cy="140" rx="34" ry="7" fill="#000000" fillOpacity="0.28" />

        {/* Stick arms & candy cane */}
        <motion.g
          style={{ transformOrigin: '42px 92px' }}
          animate={shouldReduceMotion ? undefined : { rotate: [-8, 10, -8] }}
          transition={{ duration: isMusicPlaying ? 0.9 : 2.1, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d="M44 94 L18 76 M24 80 L19 71" stroke="#6D4C41" strokeWidth="4" strokeLinecap="round" />
          {/* Striped candy cane */}
          <path
            d="M19 78 L19 52 C19 45, 29 45, 29 52"
            fill="none"
            stroke="#FFF8E7"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M19 78 L19 52 C19 45, 29 45, 29 52"
            fill="none"
            stroke="#C62828"
            strokeWidth="5"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        </motion.g>

        <motion.g
          style={{ transformOrigin: '98px 92px' }}
          animate={shouldReduceMotion ? undefined : { rotate: [8, -10, 8] }}
          transition={{ duration: isMusicPlaying ? 0.9 : 2.1, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d="M96 94 L122 76 M116 80 L121 71" stroke="#6D4C41" strokeWidth="4" strokeLinecap="round" />
        </motion.g>

        {/* Lower & upper snowy spheres */}
        <circle cx="70" cy="108" r="31" fill="url(#snowBodyGrad)" />
        <circle cx="70" cy="64" r="24" fill="url(#snowBodyGrad)" />

        {/* Coal buttons */}
        <circle cx="70" cy="102" r="2.8" fill="#2C1D1A" />
        <circle cx="70" cy="116" r="2.8" fill="#2C1D1A" />

        {/* Festive red & gold scarf */}
        <path
          d="M52 84 C60 94, 58 106, 52 115 L63 116 C67 105, 67 94, 62 84 Z"
          fill="#C62828"
          stroke="#FFD700"
          strokeWidth="1"
        />
        <rect x="49" y="79" width="42" height="10" rx="5" fill="#C62828" stroke="#FFD700" strokeWidth="1.2" />

        {/* Face */}
        <ellipse cx="56" cy="68" rx="4.2" ry="2.6" fill="#FF8A80" fillOpacity="0.65" />
        <ellipse cx="84" cy="68" rx="4.2" ry="2.6" fill="#FF8A80" fillOpacity="0.65" />
        <motion.g
          style={{ transformOrigin: '70px 61px' }}
          animate={shouldReduceMotion ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{ duration: 4.0, times: [0, 0.85, 0.9, 0.95, 1], repeat: Infinity }}
        >
          <circle cx="61" cy="61" r="3" fill="#1F1614" />
          <circle cx="79" cy="61" r="3" fill="#1F1614" />
          <circle cx="60" cy="59.8" r="1" fill="#FFFFFF" />
          <circle cx="78" cy="59.8" r="1" fill="#FFFFFF" />
        </motion.g>
        {/* Carrot nose */}
        <polygon points="70,63 83,67 70,70" fill="#FB8C00" stroke="#E65100" strokeWidth="0.6" />
        <path d="M63 72 Q70 77 77 72" fill="none" stroke="#3E2723" strokeWidth="2" strokeLinecap="round" />

        {/* Crimson knitted beanie */}
        <path d="M48 51 C50 30, 90 30, 92 51 Z" fill="#C62828" />
        <rect x="45" y="46" width="50" height="9" rx="4.5" fill="#FFF8E7" stroke="#FFD700" strokeWidth="0.9" />
        <motion.circle
          cx="70"
          cy="28"
          r="6.5"
          fill="#FFF8E7"
          animate={shouldReduceMotion ? undefined : { y: [0, -2, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </InteractiveStickerButton>
  );
}

export function CuteReindeerSticker({ isMusicPlaying = false, className = 'w-20 h-22 sm:w-28 sm:h-30' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <InteractiveStickerButton
      label="Tap cute reindeer to cheer"
      isMusicPlaying={isMusicPlaying}
      className={className}
      idleAnimate={{ y: [0, -5, 0], rotate: [2, -2, 2] }}
      playingAnimate={{ y: [0, -9, 0], rotate: [4, -4, 4] }}
    >
      <svg viewBox="0 0 140 150" className="w-full h-full overflow-visible" aria-hidden="true">
        {/* Ground shadow */}
        <ellipse cx="70" cy="140" rx="34" ry="7" fill="#000000" fillOpacity="0.28" />

        {/* Cute reindeer body */}
        <ellipse cx="70" cy="112" rx="26" ry="25" fill="#8D5524" />
        <ellipse cx="70" cy="115" rx="16" ry="18" fill="#F4D7B8" />
        {/* Little hooves */}
        <ellipse cx="55" cy="134" rx="7" ry="4.5" fill="#4E2A1E" />
        <ellipse cx="85" cy="134" rx="7" ry="4.5" fill="#4E2A1E" />

        {/* Red collar + shimmering gold jingle bell */}
        <rect x="50" y="88" width="40" height="8" rx="4" fill="#C62828" />
        <circle cx="70" cy="99" r="6" fill="#FFD700" stroke="#B8860B" strokeWidth="1" />
        <circle cx="70" cy="100" r="1.4" fill="#7A5200" />

        {/* Head & Ears */}
        <motion.g
          style={{ transformOrigin: '70px 84px' }}
          animate={shouldReduceMotion ? undefined : { rotate: [-3, 3, -3] }}
          transition={{ duration: isMusicPlaying ? 1.1 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Ears */}
          <ellipse cx="42" cy="60" rx="9" ry="5" transform="rotate(-24 42 60)" fill="#8D5524" />
          <ellipse cx="98" cy="60" rx="9" ry="5" transform="rotate(24 98 60)" fill="#8D5524" />

          {/* Curved Antlers with tiny glowing gold bulbs */}
          <path d="M55 44 C50 28, 42 22, 36 18 M48 30 L56 22" fill="none" stroke="#5D3A1A" strokeWidth="4" strokeLinecap="round" />
          <path d="M85 44 C90 28, 98 22, 104 18 M92 30 L84 22" fill="none" stroke="#5D3A1A" strokeWidth="4" strokeLinecap="round" />
          <circle cx="36" cy="18" r="3.4" fill="#FFD700" />
          <circle cx="104" cy="18" r="3.4" fill="#FFD700" />

          {/* Cocoa-brown face & cream snout */}
          <circle cx="70" cy="66" r="24" fill="#9C602B" />
          <ellipse cx="70" cy="74" rx="15" ry="11" fill="#F4D7B8" />

          {/* Rosy cheeks */}
          <ellipse cx="51" cy="70" rx="4.5" ry="2.8" fill="#FF8A80" fillOpacity="0.6" />
          <ellipse cx="89" cy="70" rx="4.5" ry="2.8" fill="#FF8A80" fillOpacity="0.6" />

          {/* Blinking eyes */}
          <motion.g
            style={{ transformOrigin: '70px 60px' }}
            animate={shouldReduceMotion ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{ duration: 4.4, times: [0, 0.85, 0.9, 0.95, 1], repeat: Infinity }}
          >
            <circle cx="59" cy="60" r="3.2" fill="#1F1614" />
            <circle cx="81" cy="60" r="3.2" fill="#1F1614" />
            <circle cx="58" cy="58.7" r="1.1" fill="#FFFFFF" />
            <circle cx="80" cy="58.7" r="1.1" fill="#FFFFFF" />
          </motion.g>

          {/* Pulsing glowing red Rudolph nose */}
          <motion.circle
            cx="70"
            cy="71"
            r="5.2"
            fill="#E53935"
            animate={shouldReduceMotion ? undefined : { scale: [1, 1.18, 1] }}
            style={{ transformOrigin: '70px 71px' }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle cx="68.5" cy="69.5" r="1.5" fill="#FFCDD2" />
          <path d="M64 78 Q70 82 76 78" fill="none" stroke="#5D3A1A" strokeWidth="1.8" strokeLinecap="round" />
        </motion.g>
      </svg>
    </InteractiveStickerButton>
  );
}

export function CutePenguinSticker({ isMusicPlaying = false, className = 'w-12 h-12 sm:w-14 sm:h-14' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <InteractiveStickerButton
      label="Tap cute Christmas penguin to cheer"
      isMusicPlaying={isMusicPlaying}
      className={className}
      idleAnimate={{ y: [0, -3, 0], rotate: [-3, 3, -3] }}
      playingAnimate={{ y: [0, -6, 0], rotate: [-6, 6, -6] }}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible" aria-hidden="true">
        {/* Flippers flapping */}
        <motion.ellipse
          cx="28"
          cy="70"
          rx="9"
          ry="17"
          fill="#1F2D3D"
          style={{ transformOrigin: '34px 60px' }}
          animate={shouldReduceMotion ? undefined : { rotate: [10, 32, 10] }}
          transition={{ duration: isMusicPlaying ? 0.65 : 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.ellipse
          cx="92"
          cy="70"
          rx="9"
          ry="17"
          fill="#1F2D3D"
          style={{ transformOrigin: '86px 60px' }}
          animate={shouldReduceMotion ? undefined : { rotate: [-10, -32, -10] }}
          transition={{ duration: isMusicPlaying ? 0.65 : 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Feet */}
        <ellipse cx="47" cy="105" rx="9" ry="5" fill="#FB8C00" />
        <ellipse cx="73" cy="105" rx="9" ry="5" fill="#FB8C00" />

        {/* Penguin body & cream belly */}
        <ellipse cx="60" cy="68" rx="30" ry="36" fill="#233244" />
        <ellipse cx="60" cy="73" rx="22" ry="27" fill="#FFF8E7" />

        {/* Gold scarf */}
        <rect x="37" y="54" width="46" height="8" rx="4" fill="#C62828" stroke="#FFD700" strokeWidth="1" />

        {/* Face */}
        <ellipse cx="43" cy="48" rx="4" ry="2.5" fill="#FF8A80" fillOpacity="0.65" />
        <ellipse cx="77" cy="48" rx="4" ry="2.5" fill="#FF8A80" fillOpacity="0.65" />
        <circle cx="49" cy="42" r="3" fill="#111820" />
        <circle cx="71" cy="42" r="3" fill="#111820" />
        <circle cx="48" cy="41" r="1" fill="#FFFFFF" />
        <circle cx="70" cy="41" r="1" fill="#FFFFFF" />
        <polygon points="55,46 65,46 60,53" fill="#FB8C00" />

        {/* Mini Santa hat */}
        <path d="M40 31 C45 11, 72 9, 84 25 L75 31 Z" fill="#C62828" />
        <rect x="38" y="28" width="44" height="7" rx="3.5" fill="#FFF8E7" />
        <circle cx="85" cy="24" r="5" fill="#FFF8E7" />
      </svg>
    </InteractiveStickerButton>
  );
}

export function CuteGingerbreadSticker({ isMusicPlaying = false, className = 'w-12 h-12 sm:w-14 sm:h-14' }) {
  return (
    <InteractiveStickerButton
      label="Tap cute gingerbread cookie to cheer"
      isMusicPlaying={isMusicPlaying}
      className={className}
      idleAnimate={{ rotate: [-4, 4, -4] }}
      playingAnimate={{ y: [0, -5, 0], rotate: [-8, 8, -8] }}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible" aria-hidden="true">
        {/* Arms & legs */}
        <line x1="22" y1="62" x2="98" y2="62" stroke="#B86B35" strokeWidth="18" strokeLinecap="round" />
        <line x1="46" y1="78" x2="42" y2="104" stroke="#B86B35" strokeWidth="18" strokeLinecap="round" />
        <line x1="74" y1="78" x2="78" y2="104" stroke="#B86B35" strokeWidth="18" strokeLinecap="round" />

        {/* Torso & head */}
        <rect x="40" y="48" width="40" height="44" rx="16" fill="#B86B35" />
        <circle cx="60" cy="34" r="22" fill="#B86B35" />

        {/* Wavy cream icing on arms/legs */}
        <path d="M22 57 Q26 62 22 67" fill="none" stroke="#FFF8E7" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M98 57 Q94 62 98 67" fill="none" stroke="#FFF8E7" strokeWidth="2.5" strokeLinecap="round" />

        {/* Face */}
        <ellipse cx="47" cy="39" rx="3.6" ry="2.2" fill="#FF8A80" fillOpacity="0.65" />
        <ellipse cx="73" cy="39" rx="3.6" ry="2.2" fill="#FF8A80" fillOpacity="0.65" />
        <circle cx="52" cy="31" r="2.8" fill="#FFF8E7" />
        <circle cx="68" cy="31" r="2.8" fill="#FFF8E7" />
        <circle cx="52" cy="31" r="1.4" fill="#2C1D1A" />
        <circle cx="68" cy="31" r="1.4" fill="#2C1D1A" />
        <path d="M53 41 Q60 47 67 41" fill="none" stroke="#FFF8E7" strokeWidth="2.4" strokeLinecap="round" />

        {/* Crimson bowtie & candy buttons */}
        <polygon points="60,57 49,52 49,62" fill="#C62828" />
        <polygon points="60,57 71,52 71,62" fill="#C62828" />
        <circle cx="60" cy="57" r="3" fill="#FFD700" />
        <circle cx="60" cy="70" r="3.4" fill="#FFD700" />
        <circle cx="60" cy="81" r="3.4" fill="#C62828" />
      </svg>
    </InteractiveStickerButton>
  );
}

export function CuteTreeSticker({ isMusicPlaying = false, className = 'w-16 h-16 sm:w-20 sm:h-20' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <InteractiveStickerButton
      label="Tap cute Christmas tree to cheer"
      isMusicPlaying={isMusicPlaying}
      className={className}
      idleAnimate={{ scale: [1, 1.03, 1], rotate: [-1.5, 1.5, -1.5] }}
      playingAnimate={{ scale: [1, 1.07, 1], rotate: [-3.5, 3.5, -3.5] }}
    >
      <svg viewBox="0 0 120 130" className="w-full h-full overflow-visible" aria-hidden="true">
        {/* Trunk */}
        <rect x="52" y="102" width="16" height="18" rx="4" fill="#6D4C41" />

        {/* Tiered emerald boughs */}
        <polygon points="60,48 20,104 100,104" fill="#134232" stroke="#FFD700" strokeOpacity="0.35" strokeWidth="1.2" />
        <polygon points="60,30 28,78 92,78" fill="#195641" stroke="#FFD700" strokeOpacity="0.35" strokeWidth="1.2" />
        <polygon points="60,16 36,54 84,54" fill="#1F6A50" stroke="#FFD700" strokeOpacity="0.4" strokeWidth="1.2" />

        {/* Cute smiling face */}
        <ellipse cx="48" cy="70" rx="3.4" ry="2.2" fill="#FF8A80" fillOpacity="0.7" />
        <ellipse cx="72" cy="70" rx="3.4" ry="2.2" fill="#FF8A80" fillOpacity="0.7" />
        <circle cx="52" cy="64" r="2.4" fill="#FFFFFF" />
        <circle cx="68" cy="64" r="2.4" fill="#FFFFFF" />
        <circle cx="52" cy="64" r="1.3" fill="#0B2B20" />
        <circle cx="68" cy="64" r="1.3" fill="#0B2B20" />
        <path d="M55 71 Q60 76 65 71" fill="none" stroke="#FFF8E7" strokeWidth="2" strokeLinecap="round" />

        {/* Twinkling ornaments */}
        <motion.g
          animate={shouldReduceMotion ? undefined : { opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="46" cy="45" r="3.5" fill="#FFD700" />
          <circle cx="74" cy="46" r="3.5" fill="#E53935" />
          <circle cx="38" cy="91" r="4" fill="#E53935" />
          <circle cx="82" cy="91" r="4" fill="#FFD700" />
          <circle cx="60" cy="94" r="3.6" fill="#FFF8E7" />
        </motion.g>

        {/* Glowing star topper */}
        <polygon
          points="60,3 63,11 71,11 65,16 67,24 60,19 53,24 55,16 49,11 57,11"
          fill="#FFD700"
          stroke="#FFF8E7"
          strokeWidth="0.9"
        />
      </svg>
    </InteractiveStickerButton>
  );
}

export function CustomGifStrip({ gifs = [] }) {
  const [hiddenIndices, setHiddenIndices] = useState({});

  if (!Array.isArray(gifs) || gifs.length === 0) return null;

  const visibleGifs = gifs.filter((_, idx) => !hiddenIndices[idx]);
  if (visibleGifs.length === 0) return null;

  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
      {gifs.map((gif, idx) => {
        if (hiddenIndices[idx] || !gif?.src) return null;
        return (
          <div
            key={`${gif.src}-${idx}`}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border border-[#FFD700]/35 bg-[#061A13]/65 p-1 shadow-[0_10px_24px_rgba(0,0,0,0.35)]"
          >
            <img
              src={gif.src}
              alt={gif.alt || 'Christmas sticker'}
              className="w-full h-full object-cover rounded-xl"
              onError={() => setHiddenIndices((prev) => ({ ...prev, [idx]: true }))}
            />
          </div>
        );
      })}
    </div>
  );
}
