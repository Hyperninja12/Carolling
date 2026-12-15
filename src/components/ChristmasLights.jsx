import { memo, useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const BULB_PALETTE = [
  { color: '#FFD700', glow: 'rgba(255, 215, 0, 0.55)' },
  { color: '#E53935', glow: 'rgba(229, 57, 53, 0.55)' },
  { color: '#FFF8E7', glow: 'rgba(255, 248, 231, 0.55)' },
  { color: '#FFB74D', glow: 'rgba(255, 183, 77, 0.55)' },
];

const ALL_BULBS = Array.from({ length: 16 }, (_, index) => {
  const leftPercent = 3.2 + index * 6.24;
  const archPhase = (leftPercent % 25) / 25;
  const sagPx = Math.round(Math.sin(archPhase * Math.PI) * 18);
  const theme = BULB_PALETTE[index % BULB_PALETTE.length];

  return {
    id: index,
    leftPercent,
    topPx: 8 + sagPx,
    color: theme.color,
    glow: theme.glow,
    duration: 1.9 + (index % 4) * 0.45,
    delay: (index % 5) * 0.35,
  };
});

function ChristmasLights() {
  const shouldReduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const visibleBulbs = isMobile ? ALL_BULBS.filter((_, idx) => idx % 2 === 0) : ALL_BULBS;

  return (
    <div
      className="fixed top-0 inset-x-0 pointer-events-none z-20 overflow-hidden h-24"
      aria-hidden="true"
    >
      {/* Ambient corner fairy-light glows using radial gradients (zero blur filter cost) */}
      <div
        className="absolute -top-12 -left-12 w-48 h-48 rounded-full opacity-35"
        style={{
          background: 'radial-gradient(circle, rgba(255, 215, 0, 0.42) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute -top-12 -right-12 w-48 h-48 rounded-full opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(198, 40, 40, 0.42) 0%, transparent 70%)',
        }}
      />

      {/* Scalloped dark pine wire */}
      <svg viewBox="0 0 1200 44" preserveAspectRatio="none" className="w-full h-11 block">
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
        {visibleBulbs.map((bulb) => (
          <div
            key={bulb.id}
            className="absolute -translate-x-1/2 flex flex-col items-center"
            style={{
              left: `${bulb.leftPercent}%`,
              top: `${bulb.topPx}px`,
            }}
          >
            <span className="w-2 h-1.5 rounded-t-sm bg-[#1C2A24] border border-white/15" />

            <div
              className={`relative flex items-center justify-center ${
                shouldReduceMotion ? '' : 'animate-bulb-twinkle'
              }`}
              style={{
                '--bulb-duration': `${bulb.duration}s`,
                '--bulb-delay': `${bulb.delay}s`,
              }}
            >
              {/* Soft radial halo without expensive blur filter */}
              <span
                className="absolute w-7 h-7 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${bulb.glow} 0%, transparent 70%)`,
                }}
              />
              {/* Glass bulb */}
              <span
                className="relative w-3 h-4 rounded-b-full rounded-t-[45%]"
                style={{
                  background: `radial-gradient(circle at 35% 30%, #FFFFFF 0%, ${bulb.color} 55%, ${bulb.color} 100%)`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default memo(ChristmasLights);
