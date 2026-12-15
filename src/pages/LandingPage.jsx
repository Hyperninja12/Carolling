import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Music, Sparkles } from 'lucide-react';
import christmasConfig from '../config/christmasConfig';
import Tambourine from '../components/Tambourine';

export default function LandingPage({ onCompleteOpen }) {
  const shouldReduceMotion = useReducedMotion();
  const [isOpening, setIsOpening] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const hasTriggeredRef = useRef(false);
  const transitionTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const handleOpenSurprise = () => {
    // Strictly prevent repeated opening animations
    if (hasTriggeredRef.current) return;

    hasTriggeredRef.current = true;
    setIsOpening(true);
    setPulseKey((prev) => prev + 1);

    const delayMs = shouldReduceMotion ? 450 : 1200;
    transitionTimerRef.current = setTimeout(() => {
      if (typeof onCompleteOpen === 'function') {
        onCompleteOpen();
      }
    }, delayMs);
  };

  return (
    <motion.main
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.55, ease: 'easeInOut' }}
      className="relative min-h-[100dvh] w-full flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Full-screen warm golden light-bloom overlay peaking right before page transition */}
      {isOpening && (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 52%, rgba(255, 248, 231, 0.96) 0%, rgba(255, 215, 0, 0.72) 38%, rgba(11, 43, 32, 0) 76%)',
          }}
          initial={{ opacity: 0, scale: 0.75 }}
          animate={{ opacity: [0, 0.25, 0.95], scale: [0.75, 1.05, 1.35] }}
          transition={{
            duration: shouldReduceMotion ? 0.45 : 1.15,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Main centered landing stage */}
      <section className="relative z-30 w-full max-w-xl mx-auto px-5 pt-20 pb-12 flex flex-col items-center text-center">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={
            isOpening
              ? { opacity: 0, y: -12 }
              : { opacity: 1, y: 0 }
          }
          transition={{ duration: isOpening ? 0.35 : 0.65, ease: 'easeOut' }}
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#FFD700]/35 bg-[#061A13]/55 backdrop-blur-sm text-[#FFE875] text-xs sm:text-sm font-medium tracking-wide shadow-[0_0_20px_rgba(255,215,0,0.12)] mb-5 ${
            isOpening ? 'pointer-events-none' : ''
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
          <span>{christmasConfig.landing.eyebrow}</span>
        </motion.div>

        <motion.h1
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={
            isOpening
              ? { opacity: 0, y: -14 }
              : { opacity: 1, y: 0 }
          }
          transition={{
            duration: isOpening ? 0.35 : 0.7,
            delay: isOpening ? 0 : 0.1,
            ease: 'easeOut',
          }}
          className="font-display gold-text-glow text-3xl sm:text-4xl md:text-5xl font-semibold leading-[1.15] tracking-tight text-[#FFF8E7]"
        >
          {christmasConfig.landing.headline}
        </motion.h1>

        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={
            isOpening
              ? { opacity: 0, y: -10 }
              : { opacity: 1, y: 0 }
          }
          transition={{
            duration: isOpening ? 0.3 : 0.7,
            delay: isOpening ? 0 : 0.2,
            ease: 'easeOut',
          }}
          className="mt-3 sm:mt-4 text-base sm:text-lg text-[#FFF8E7]/85 max-w-md leading-relaxed"
        >
          {christmasConfig.landing.subtitle}
        </motion.p>

        {/* Centerpiece Tambourine */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.28, ease: 'easeOut' }}
          className="my-5 sm:my-7"
        >
          <Tambourine
            onOpen={handleOpenSurprise}
            isOpening={isOpening}
            pulseKey={pulseKey}
          />
        </motion.div>

        {/* Primary CTA Button */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          animate={
            isOpening
              ? { opacity: 0, y: 14 }
              : { opacity: 1, y: 0 }
          }
          transition={{
            duration: isOpening ? 0.3 : 0.65,
            delay: isOpening ? 0 : 0.36,
            ease: 'easeOut',
          }}
          className={`flex flex-col items-center ${isOpening ? 'pointer-events-none' : ''}`}
        >
          <motion.button
            type="button"
            disabled={isOpening}
            onClick={handleOpenSurprise}
            whileHover={
              shouldReduceMotion || isOpening
                ? undefined
                : {
                    scale: 1.04,
                    boxShadow: '0 0 32px rgba(255, 215, 0, 0.42)',
                  }
            }
            whileTap={shouldReduceMotion || isOpening ? undefined : { scale: 0.97 }}
            className="group relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-7 sm:px-9 py-3.5 sm:py-4 rounded-full font-semibold text-sm sm:text-base tracking-wide text-white border border-[#FFD700]/75 shadow-[0_10px_28px_rgba(0,0,0,0.45),0_0_20px_rgba(255,215,0,0.22)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0B2B20] disabled:cursor-default"
            style={{
              background:
                'linear-gradient(135deg, #E53935 0%, #C62828 52%, #9A1B1B 100%)',
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
            <Music className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFE875] shrink-0" />
            <span className="relative">{christmasConfig.landing.ctaButton}</span>
          </motion.button>

          <p className="mt-3 text-xs sm:text-sm text-[#FFF8E7]/65">
            {christmasConfig.landing.helperText}
          </p>
        </motion.div>
      </section>
    </motion.main>
  );
}
