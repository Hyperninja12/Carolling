import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import christmasConfig from '../config/christmasConfig';

export default function ChristmasMessage() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.section
      aria-labelledby="personal-message-heading"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.15, ease: 'easeOut' }}
      className="w-full rounded-3xl border border-[#FFD700]/35 bg-[#061A13]/72 backdrop-blur-md p-6 sm:p-9 shadow-[0_20px_50px_rgba(0,0,0,0.45),0_0_32px_rgba(255,215,0,0.1)] text-center"
    >
      {/* Top ornamental divider with animated beating heart */}
      <div className="flex items-center justify-center gap-3 mb-5" aria-hidden="true">
        <span className="h-px w-14 sm:w-20 bg-gradient-to-r from-transparent to-[#FFD700]/65" />
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : { scale: [1, 1.18, 1, 1.12, 1] }
          }
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          className="p-2 rounded-full border border-[#FFD700]/35 bg-[#C62828]/25 shadow-[0_0_18px_rgba(229,57,53,0.35)]"
        >
          <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF6B6B] fill-[#E53935]" />
        </motion.div>
        <span className="h-px w-14 sm:w-20 bg-gradient-to-l from-transparent to-[#FFD700]/65" />
      </div>

      <h2
        id="personal-message-heading"
        className="font-display text-xl sm:text-2xl font-semibold text-[#FFE875] tracking-wide"
      >
        Dear {christmasConfig.recipientName},
      </h2>

      <p className="mt-4 font-display italic text-lg sm:text-xl text-[#FFF8E7] leading-relaxed max-w-xl mx-auto">
        “{christmasConfig.caroling.greeting}”
      </p>

      <div className="mt-6 flex items-center justify-center gap-2 text-sm sm:text-base text-[#FFE875]/90">
        <Sparkles className="w-4 h-4 text-[#FFD700]" />
        <span className="font-display italic">
          Warmest wishes, {christmasConfig.senderName}
        </span>
      </div>
    </motion.section>
  );
}
