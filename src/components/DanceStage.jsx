import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Music } from 'lucide-react';
import christmasConfig from '../config/christmasConfig';

const TAP_CONFETTI = [
  { id: 'tc-1', symbol: '🎉', x: -72, y: -64 },
  { id: 'tc-2', symbol: '✨', x: 72, y: -66 },
  { id: 'tc-3', symbol: '♥', x: -84, y: 18 },
  { id: 'tc-4', symbol: '♫', x: 82, y: 16 },
];

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function DanceStage({ isMusicPlaying = false }) {
  const shouldReduceMotion = useReducedMotion();
  const stageConfig = christmasConfig.caroling.danceStage;
  const allDancers = useMemo(() => stageConfig?.dancers || [], [stageConfig]);
  const sideBand = useMemo(() => stageConfig?.sideBand || [], [stageConfig]);
  const switchIntervalMs = stageConfig?.batchDurationMs || 5000;

  const deckRef = useRef([]);
  const lastIdRef = useRef(null);

  const drawNextDancer = useCallback(() => {
    if (allDancers.length === 0) return null;
    if (allDancers.length === 1) return allDancers[0];

    if (deckRef.current.length === 0) {
      const reshuffled = shuffleArray(allDancers);
      // Avoid repeating the exact same dancer back-to-back across deck boundaries
      if (reshuffled[0]?.id === lastIdRef.current && reshuffled.length > 1) {
        const swapIdx = 1 + Math.floor(Math.random() * (reshuffled.length - 1));
        [reshuffled[0], reshuffled[swapIdx]] = [reshuffled[swapIdx], reshuffled[0]];
      }
      deckRef.current = reshuffled;
    }

    const picked = deckRef.current.shift();
    lastIdRef.current = picked?.id || null;
    return picked;
  }, [allDancers]);

  const [activeDancer, setActiveDancer] = useState(() => drawNextDancer());
  const [cycle, setCycle] = useState(0);
  const [cheerKey, setCheerKey] = useState(0);
  const [isCheering, setIsCheering] = useState(false);
  const [failedIds, setFailedIds] = useState({});
  const [orientations, setOrientations] = useState({});
  const cheerTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (cheerTimerRef.current) clearTimeout(cheerTimerRef.current);
    };
  }, []);

  // Rotate to next individual random dancer every 5 seconds
  useEffect(() => {
    if (allDancers.length <= 1) return undefined;

    const timerId = setInterval(() => {
      setActiveDancer(drawNextDancer());
      setCycle((prev) => prev + 1);
    }, switchIntervalMs);

    return () => clearInterval(timerId);
  }, [allDancers.length, drawNextDancer, switchIntervalMs]);

  if (!activeDancer) return null;

  const handleCheer = () => {
    if (cheerTimerRef.current) clearTimeout(cheerTimerRef.current);
    setCheerKey((prev) => prev + 1);
    setIsCheering(true);
    cheerTimerRef.current = setTimeout(() => {
      setIsCheering(false);
    }, 700);
  };

  const handleImageLoad = (dancerId, event) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    if (!naturalWidth || !naturalHeight) return;
    const orientation = naturalHeight > naturalWidth ? 'tall' : 'wide';
    setOrientations((prev) =>
      prev[dancerId] === orientation ? prev : { ...prev, [dancerId]: orientation }
    );
  };

  const orientation = orientations[activeDancer.id];
  const imgSizeClass =
    orientation === 'tall'
      ? 'block h-[310px] sm:h-[380px] md:h-[430px] lg:h-[460px] w-auto max-w-[88vw] sm:max-w-[520px] rounded-3xl'
      : orientation === 'wide'
        ? 'block w-[88vw] max-w-[360px] sm:w-[460px] md:w-[540px] lg:w-[600px] sm:max-w-[600px] h-auto max-h-[310px] sm:max-h-[380px] md:max-h-[430px] lg:max-h-[460px] rounded-3xl'
        : 'block max-w-[88vw] max-h-[310px] sm:max-w-[520px] sm:max-h-[400px] w-auto h-auto rounded-3xl';

  const sideSlots = [
    {
      positionClass: 'left-1 sm:left-4 md:left-8 lg:left-12 top-[24%] sm:top-[34%]',
      fromLeft: true,
    },
    {
      positionClass: 'right-1 sm:right-4 md:right-8 lg:right-12 top-[24%] sm:top-[34%]',
      fromLeft: false,
    },
    {
      positionClass:
        cycle % 2 === 0
          ? 'left-2 sm:left-8 md:left-14 top-[60%] sm:top-[62%]'
          : 'right-2 sm:right-8 md:right-14 top-[60%] sm:top-[62%]',
      fromLeft: cycle % 2 === 0,
    },
  ];

  return (
    <>
      {/* Background side-stage cat band synced with each center GIF transition */}
      {sideBand.length > 0 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
        >
          <AnimatePresence>
            {sideSlots.slice(0, sideBand.length).map((slot, idx) => {
              const cat = sideBand[(idx + cycle) % sideBand.length];
              if (!cat || failedIds[cat.id]) return null;
              const enterX = slot.fromLeft ? -40 : 40;
              const exitX = slot.fromLeft ? -30 : 30;

              return (
                <motion.div
                  key={`side-${cycle}-${idx}-${cat.id}`}
                  className={`absolute ${slot.positionClass}`}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: enterX, scale: 0.55 }
                  }
                  animate={
                    shouldReduceMotion
                      ? { opacity: 0.9 }
                      : { opacity: 0.95, x: 0, scale: 1 }
                  }
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: exitX, scale: 0.6 }
                  }
                  transition={
                    shouldReduceMotion
                      ? { duration: 0.25 }
                      : {
                          type: 'spring',
                          stiffness: 230,
                          damping: 20,
                          delay: 0.12 + idx * 0.1,
                        }
                  }
                >
                  <img
                    src={cat.src}
                    alt=""
                    decoding="async"
                    onError={() =>
                      setFailedIds((prev) => ({ ...prev, [cat.id]: true }))
                    }
                    className="w-20 sm:w-28 md:w-36 lg:w-44 max-h-[96px] sm:max-h-[150px] md:max-h-[185px] h-auto object-contain rounded-2xl"
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Main solo centered dance GIF */}
      <section
        aria-label="Christmas dancer"
        className="relative z-30 w-full max-w-4xl mx-auto px-4 my-auto py-3 min-h-[320px] sm:min-h-[400px] md:min-h-[450px] flex items-center justify-center"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${cycle}-${activeDancer.id}`}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.35 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.86 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.3 }
                : { type: 'spring', stiffness: 250, damping: 19 }
            }
            className="relative flex items-center justify-center"
          >
            {/* Golden sparkle flash ring on entry */}
            {!shouldReduceMotion && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-3xl border-2 border-[#FFD700]/75 pointer-events-none"
                initial={{ scale: 0.72, opacity: 0.9 }}
                animate={{ scale: 1.25, opacity: 0 }}
                transition={{ duration: 0.72, ease: 'easeOut' }}
              />
            )}

            <motion.button
              type="button"
              onClick={handleCheer}
              aria-label={`Cheer ${activeDancer.name}`}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
              animate={
                shouldReduceMotion
                  ? undefined
                  : isCheering
                    ? { y: [0, -12, 0], scale: [1, 1.08, 1] }
                    : isMusicPlaying
                      ? { y: [0, -7, 0] }
                      : { y: [0, -3, 0] }
              }
              transition={{
                duration: isCheering ? 0.5 : isMusicPlaying ? 1.15 : 2.6,
                repeat: isCheering ? 0 : Infinity,
                ease: 'easeInOut',
              }}
              className="relative inline-flex items-center justify-center cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] rounded-3xl"
            >
              {isCheering && !shouldReduceMotion && (
                <>
                  {TAP_CONFETTI.map((item, idx) => (
                    <motion.span
                      key={`${item.id}-${cheerKey}`}
                      aria-hidden="true"
                      className="absolute left-1/2 top-1/2 text-xl sm:text-2xl pointer-events-none z-30"
                      initial={{ x: '-50%', y: '-50%', scale: 0.4, opacity: 0 }}
                      animate={{
                        x: `calc(-50% + ${item.x}px)`,
                        y: `calc(-50% + ${item.y}px)`,
                        scale: [0.5, 1.25, 0.9],
                        opacity: [0, 1, 0],
                      }}
                      transition={{ duration: 0.68, delay: idx * 0.04, ease: 'easeOut' }}
                    >
                      {item.symbol}
                    </motion.span>
                  ))}
                </>
              )}

              {failedIds[activeDancer.id] ? (
                <div className="p-12 rounded-3xl bg-[#061A13]/70 flex items-center justify-center text-[#FFE875]">
                  <Music className="w-12 h-12" />
                </div>
              ) : (
                <div className="inline-flex overflow-hidden rounded-3xl shadow-[0_16px_36px_rgba(0,0,0,0.65)]">
                  <img
                    src={activeDancer.src}
                    alt={activeDancer.name}
                    decoding="async"
                    onLoad={(e) => handleImageLoad(activeDancer.id, e)}
                    onError={() =>
                      setFailedIds((prev) => ({ ...prev, [activeDancer.id]: true }))
                    }
                    className={imgSizeClass}
                  />
                </div>
              )}
            </motion.button>
          </motion.div>
        </AnimatePresence>
      </section>
    </>
  );
}

export default memo(DanceStage);
