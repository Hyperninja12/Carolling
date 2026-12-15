import { motion, useReducedMotion } from 'framer-motion';

const BULB_PALETTE = [
  { color: '#FFD700', glow: 'rgba(255, 215, 0, 0.75)' },
  { color: '#E53935', glow: 'rgba(229, 57, 53, 0.75)' },
  { color: '#FFF8E7', glow: 'rgba(255, 248, 231, 0.75)' },
  { color: '#FFB74D', glow: 'rgba(255, 183, 77, 0.75)' },
];

// 16 bulbs evenly spaced across 4 scalloped wire arches (each arch spans 25% width)
const LIGHT_BULBS = Array.from({ length: 16 }, (_, index) => {
  const leftPercent = 3.2 + index * 6.24;
  // Approximate scalloped drop depth per arch (4 arches across 0..100%)
  const archPhase = (leftPercent % 25) / 25;
  const sagPx = Math.round(Math.sin(archPhase * Math.PI) * 18);
  const theme = BULB_PALETTE[index % BULB_PALETTE.length];

  return {
    id: index,
    leftPercent,
    topPx: 8 + sagPx,
    color: theme.color,
    glow: theme.glow,
    duration: 1.8 + (index % 4) * 0.45,
    delay: (index % 5) * 0.35,
    mobileVisible: index % 2 === 0,
  };
});

export default function ChristmasLights() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className="fixed top-0 inset-x-0 pointer-events-none z-20 overflow-hidden h-24"
      aria-hidden="true"
    >
      {/* Ambient corner fairy-light glow orbs */}
      <div
        className="absolute -top-12 -left-12 w-48 h-48 rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #FFD700 0%, transparent 70%)' }}
      />
      <div
        className="absolute -top-12 -right-12 w-48 h-48 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #C62828 0%, transparent 70%)' }}
      />

      {/* Scalloped dark pine wire */}
      <svg
        viewBox="0 0 1200 44"
        preserveAspectRatio="none"
        className="w-full h-11 block"
      >
        <path
          d="M 0 8 Q 150 38 300 8 Q 450 38 600 8 Q 750 38 900 8 Q 1050 38 1200 8"
          fill="none"
          stroke="rgba(255, 215, 0, 0.28)"
          strokeWidth="2.5"
        />
        <path
          d="M 0 8 Q 150 38 300 8 Q 450 38 600 8 Q 750 38 900 8 Q 1050 38 1200 8"
          fill="none"
          stroke="#05140E"
          strokeWidth="1.5"
        />
      </svg>

      {/* Hanging glowing bulbs */}
      <div className="relative w-full -mt-11 h-20">
        {LIGHT_BULBS.map((bulb) => (
          <div
            key={bulb.id}
            className={`absolute -translate-x-1/2 flex flex-col items-center ${
              bulb.mobileVisible ? 'flex' : 'hidden sm:flex'
            }`}
            style={{
              left: `${bulb.leftPercent}%`,
              top: `${bulb.topPx}px`,
            }}
          >
            {/* Bulb socket cap */}
            <span className="w-2 h-1.5 rounded-t-sm bg-[#1C2A24] border border-white/15" />

            {/* Glowing bulb + radial halo */}
            <motion.div
              className="relative flex items-center justify-center"
              animate={
                shouldReduceMotion
                  ? { opacity: 0.9 }
                  : {
                      opacity: [0.55, 1, 0.72, 1],
                      scale: [0.94, 1.08, 0.98, 1.05],
                    }
              }
              transition={{
                duration: bulb.duration,
                delay: bulb.delay,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }}
            >
              {/* Soft outer halo */}
              <span
                className="absolute w-7 h-7 rounded-full blur-md opacity-70"
                style={{ backgroundColor: bulb.glow }}
              />
              {/* Glass bulb */}
              <span
                className="relative w-3 h-4 rounded-b-full rounded-t-[45%] shadow-sm"
                style={{
                  background: `radial-gradient(circle at 35% 30%, #FFFFFF 0%, ${bulb.color} 55%, ${bulb.color} 100%)`,
                  boxShadow: `0 0 12px ${bulb.glow}`,
                }}
              />
            </motion.div>
          </div>
        ))}
      </div>
    </div>
  );
}
