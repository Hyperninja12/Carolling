import { motion, useReducedMotion } from 'framer-motion';

const SNOWFLAKES = Array.from({ length: 36 }, (_, index) => {
  const seed = index + 1;
  return {
    id: seed,
    left: `${((seed * 29) % 98) + 1}%`,
    size: 3 + (seed % 6),
    duration: 10 + (seed % 10),
    delay: -((seed * 1.7) % 14),
    sway: (seed % 2 === 0 ? 1 : -1) * (10 + (seed % 18)),
    opacity: 0.28 + ((seed % 6) * 0.1),
    blur: seed % 5 === 0 ? 'blur-[1px]' : '',
    mobileVisible: index % 2 === 0,
  };
});

export default function Snowfall() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-10"
      aria-hidden="true"
    >
      {SNOWFLAKES.map((flake) => {
        const visibilityClass = flake.mobileVisible ? 'block' : 'hidden sm:block';

        if (shouldReduceMotion) {
          return (
            <span
              key={flake.id}
              className={`absolute rounded-full bg-white ${flake.blur} ${visibilityClass}`}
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
          <motion.span
            key={flake.id}
            className={`absolute top-0 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.6)] ${flake.blur} ${visibilityClass}`}
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
            }}
            initial={{ y: '-8vh', x: 0, opacity: 0 }}
            animate={{
              y: ['-8vh', '108vh'],
              x: [0, flake.sway, -flake.sway * 0.65, flake.sway * 0.35, 0],
              opacity: [0, flake.opacity, flake.opacity, 0],
            }}
            transition={{
              y: {
                duration: flake.duration,
                repeat: Infinity,
                ease: 'linear',
                delay: flake.delay,
              },
              x: {
                duration: flake.duration * 0.8,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: flake.delay,
              },
              opacity: {
                duration: flake.duration,
                repeat: Infinity,
                ease: 'linear',
                delay: flake.delay,
                times: [0, 0.12, 0.88, 1],
              },
            }}
          />
        );
      })}
    </div>
  );
}
