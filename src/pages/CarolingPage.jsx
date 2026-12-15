import { motion, useReducedMotion } from 'framer-motion';
import { Film, RotateCcw, Sparkles } from 'lucide-react';
import DanceStage from '../components/DanceStage';
import Fireworks from '../components/Fireworks';
import SyncedLyrics from '../components/SyncedLyrics';
import { WishingLanternSky } from '../components/WishingLanterns';

export default function CarolingPage({
  isMusicPlaying = false,
  audioTime = 0,
  onReplayIntro,
  onRewatchVideo,
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.main
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.75, ease: 'easeOut' }}
      className="relative min-h-[100dvh] w-full flex flex-col items-center pt-12 sm:pt-14 pb-20 overflow-hidden"
    >
      {/* Dissolving golden welcome glow on arrival */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-30 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(255, 248, 231, 0.55) 0%, rgba(255, 215, 0, 0.25) 40%, transparent 72%)',
          }}
          initial={{ opacity: 0.85 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      )}

      {/* Animated Christmas Fireworks & Floating Wishing Lanterns sky */}
      <Fireworks isActive />
      <WishingLanternSky isMusicPlaying={isMusicPlaying} />

      {/* Designed "Merry Christmas!" Decorative Banner */}
      <motion.header
        initial={shouldReduceMotion ? false : { opacity: 0, y: -16, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-30 px-4 flex flex-col items-center text-center pointer-events-none select-none"
      >
        {/* Top ornamental line & holly accents */}
        <div className="flex items-center justify-center gap-2.5 mb-2" aria-hidden="true">
          <span className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#FFD700]/75" />
          <span className="w-2 h-2 rounded-full bg-[#E53935] shadow-[0_0_8px_rgba(229,57,53,0.85)]" />
          <Sparkles className="w-4 h-4 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.8)]" />
          <span className="w-2 h-2 rounded-full bg-[#E53935] shadow-[0_0_8px_rgba(229,57,53,0.85)]" />
          <span className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#FFD700]/75" />
        </div>

        {/* Metallic gold-to-cream Merry Christmas typography */}
        <div className="relative inline-flex items-center justify-center">
          <motion.span
            aria-hidden="true"
            className="hidden sm:inline-block mr-3 text-[#FFD700] text-xl"
            animate={
              shouldReduceMotion ? undefined : { scale: [0.85, 1.2, 0.85], opacity: [0.6, 1, 0.6] }
            }
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            ✦
          </motion.span>

          <h1
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-b from-[#FFFDF7] via-[#FFE875] to-[#D4AF37] bg-clip-text text-transparent"
            style={{
              filter: 'drop-shadow(0 4px 20px rgba(255, 215, 0, 0.35))',
            }}
          >
            Merry Christmas!
          </h1>

          <motion.span
            aria-hidden="true"
            className="hidden sm:inline-block ml-3 text-[#FFD700] text-xl"
            animate={
              shouldReduceMotion ? undefined : { scale: [0.85, 1.2, 0.85], opacity: [0.6, 1, 0.6] }
            }
            transition={{ duration: 2.2, delay: 0.7, repeat: Infinity, ease: 'easeInOut' }}
          >
            ✦
          </motion.span>
        </div>

        {/* Decorative golden curved ribbon flourish underneath */}
        <svg
          viewBox="0 0 280 26"
          className="w-56 sm:w-72 h-auto mt-1 overflow-visible drop-shadow-[0_2px_10px_rgba(255,215,0,0.4)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="flourishGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFD700" stopOpacity="0" />
              <stop offset="30%" stopColor="#FFE875" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#FFF8E7" stopOpacity="1" />
              <stop offset="70%" stopColor="#FFE875" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#FFD700" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M12 10 Q 75 22, 140 12 Q 205 2, 268 10"
            fill="none"
            stroke="url(#flourishGold)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <polygon
            points="140,3 142.8,9.5 149.5,10 144.2,14.2 146,20.8 140,17 134,20.8 135.8,14.2 130.5,10 137.2,9.5"
            fill="#E53935"
            stroke="#FFD700"
            strokeWidth="1"
          />
        </svg>
      </motion.header>

      {/* Clean balanced dance GIF grid popping up one-by-one */}
      <div className="flex-1 flex items-center justify-center w-full">
        <DanceStage isMusicPlaying={isMusicPlaying} />
      </div>

      {/* Time-synced karaoke lyrics for Wish Ko Sa Pasko */}
      <SyncedLyrics currentTime={audioTime} isMusicPlaying={isMusicPlaying} />

      {/* Subtle bottom-pinned replay controls */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5">
        {typeof onRewatchVideo === 'function' && (
          <motion.button
            type="button"
            onClick={onRewatchVideo}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#FFD700]/45 bg-[#061A13]/80 backdrop-blur-md hover:border-[#FFD700]/80 text-xs font-medium text-[#FFE875] shadow-[0_8px_22px_rgba(0,0,0,0.4)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
          >
            <Film className="w-3.5 h-3.5" />
            <span>Watch Video</span>
          </motion.button>
        )}

        {typeof onReplayIntro === 'function' && (
          <motion.button
            type="button"
            onClick={onReplayIntro}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#FFD700]/45 bg-[#061A13]/80 backdrop-blur-md hover:border-[#FFD700]/80 text-xs font-medium text-[#FFE875] shadow-[0_8px_22px_rgba(0,0,0,0.4)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </motion.button>
        )}
      </div>
    </motion.main>
  );
}
