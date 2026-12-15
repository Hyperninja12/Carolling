import { memo, useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const ALL_SNOWFLAKES = Array.from({ length: 28 }, (_, index) => {
  const seed = index + 1;
  return {
    id: seed,
    left: `${((seed * 29) % 98) + 1}%`,
    size: 3 + (seed % 5),
    duration: 11 + (seed % 9),
    delay: -((seed * 1.9) % 15),
    sway: (seed % 2 === 0 ? 1 : -1) * (10 + (seed % 14)),
    opacity: Number((0.32 + (seed % 5) * 0.1).toFixed(2)),
  };
});

function Snowfall() {
  const shouldReduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const visibleFlakes = isMobile ? ALL_SNOWFLAKES.slice(0, 14) : ALL_SNOWFLAKES;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-10"
      aria-hidden="true"
    >
      {visibleFlakes.map((flake) => {
        if (shouldReduceMotion) {
          return (
            <span
              key={flake.id}
              className="absolute rounded-full bg-white"
              style={{
                left: flake.left,
                top: `${(flake.id * 19) % 92}%`,
                width: flake.size,
                height: flake.size,
                opacity: flake.opacity * 0.75,
              }}
            />
          );
        }

        return (
          <span
            key={flake.id}
            className="absolute top-0 rounded-full bg-white animate-snowfall"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              '--flake-duration': `${flake.duration}s`,
              '--flake-delay': `${flake.delay}s`,
              '--flake-sway': `${flake.sway}px`,
              '--flake-opacity': flake.opacity,
            }}
          />
        );
      })}
    </div>
  );
}

export default memo(Snowfall);
