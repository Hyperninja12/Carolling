import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, Copy, Download, QrCode, Sparkles, X } from 'lucide-react';
import christmasConfig from '../config/christmasConfig';

function ChristmasBasketSvg({ className = 'w-32 h-28' }) {
  return (
    <svg viewBox="0 0 160 140" className={`${className} overflow-visible`} aria-hidden="true">
      <defs>
        <linearGradient id="basketWickerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6A95C" />
          <stop offset="50%" stopColor="#C68134" />
          <stop offset="100%" stopColor="#8C5319" />
        </linearGradient>
        <linearGradient id="basketRimGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F3C178" />
          <stop offset="100%" stopColor="#A86924" />
        </linearGradient>
        <linearGradient id="coinGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF7C2" />
          <stop offset="50%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
      </defs>

      {/* Arched wicker handle */}
      <path
        d="M34 62 C36 14, 124 14, 126 62"
        fill="none"
        stroke="#9A5D1F"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M34 62 C36 14, 124 14, 126 62"
        fill="none"
        stroke="#E6A95C"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Shiny Aguinaldo gold coins peeking out of the basket */}
      <circle cx="56" cy="56" r="13" fill="url(#coinGoldGrad)" stroke="#FFF5BA" strokeWidth="1.2" />
      <circle cx="80" cy="49" r="15" fill="url(#coinGoldGrad)" stroke="#FFF5BA" strokeWidth="1.2" />
      <circle cx="104" cy="56" r="13" fill="url(#coinGoldGrad)" stroke="#FFF5BA" strokeWidth="1.2" />
      <text x="80" y="54" textAnchor="middle" fill="#8A6200" fontSize="13" fontWeight="bold">
        ₱
      </text>

      {/* Basket woven body */}
      <path
        d="M24 62 L136 62 L120 120 C118 126, 112 130, 104 130 L56 130 C48 130, 42 126, 40 120 Z"
        fill="url(#basketWickerGrad)"
        stroke="#6E3D0F"
        strokeWidth="1.5"
      />

      {/* Wicker weave lines */}
      <path
        d="M30 82 Q80 88 130 82 M34 100 Q80 106 126 100 M39 116 Q80 121 121 116"
        fill="none"
        stroke="#6E3D0F"
        strokeOpacity="0.45"
        strokeWidth="1.8"
      />
      <path
        d="M52 68 L58 126 M80 68 L80 128 M108 68 L102 126"
        fill="none"
        stroke="#6E3D0F"
        strokeOpacity="0.35"
        strokeWidth="1.6"
      />

      {/* Top basket rim */}
      <rect
        x="18"
        y="56"
        width="124"
        height="14"
        rx="7"
        fill="url(#basketRimGrad)"
        stroke="#6E3D0F"
        strokeWidth="1.3"
      />

      {/* Festive crimson ribbon bow on the basket front */}
      <path d="M80 70 C65 62, 56 70, 64 78 C70 80, 76 76, 80 70 Z" fill="#C62828" />
      <path d="M80 70 C95 62, 104 70, 96 78 C90 80, 84 76, 80 70 Z" fill="#E53935" />
      <path d="M76 72 L68 92 L75 88 L80 94 Z" fill="#A51D1D" />
      <path d="M84 72 L92 92 L85 88 L80 94 Z" fill="#C62828" />
      <circle cx="80" cy="70" r="5" fill="#FFD700" stroke="#FFF5BA" strokeWidth="1" />

      {/* Sparkles */}
      <path
        d="M28 36 L30 42 L36 44 L30 46 L28 52 L26 46 L20 44 L26 42 Z"
        fill="#FFE875"
      />
      <path
        d="M132 32 L133.8 37.2 L139 39 L133.8 40.8 L132 46 L130.2 40.8 L125 39 L130.2 37.2 Z"
        fill="#FFD700"
      />
    </svg>
  );
}

function playCoinChime(audioCtxRef) {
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
    const notes = [987.77, 1318.51]; // B5 -> E6 coin chime
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.34);
    });
  } catch {
    // Gracefully ignore if Web Audio API is restricted
  }
}

export default function AguinaldoPopup({ audioRef }) {
  const shouldReduceMotion = useReducedMotion();
  const config = christmasConfig.caroling.aguinaldo;
  const qrExt = /\.jpe?g(?:$|\?)/i.test(config?.qrImage || '')
    ? 'jpg'
    : /\.webp(?:$|\?)/i.test(config?.qrImage || '')
      ? 'webp'
      : 'png';
  const qrDownloadName = `gcash-aguinaldo-qr.${qrExt}`;

  const [modalView, setModalView] = useState(null); // null | 'basket' | 'qr'
  const [qrLoadError, setQrLoadError] = useState(false);
  const [copied, setCopied] = useState(false);

  const hasAutoShownRef = useRef(false);
  const lastTimeRef = useRef(0);
  const audioCtxRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Automatically pop up the Aguinaldo basket ad near the end of the caroling song
  useEffect(() => {
    const audio = audioRef?.current;
    if (!audio) return undefined;

    const handleTimeUpdate = () => {
      const currentTime = audio.currentTime || 0;
      const duration = audio.duration || 0;

      if (!hasAutoShownRef.current) {
        const nearEnd = duration > 10 && currentTime >= duration - 2.5;
        const wrappedLoop = lastTimeRef.current > 40 && currentTime < 5;

        if (nearEnd || wrappedLoop) {
          hasAutoShownRef.current = true;
          setModalView('basket');
        }
      }

      lastTimeRef.current = currentTime;
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    return () => audio.removeEventListener('timeupdate', handleTimeUpdate);
  }, [audioRef]);

  const handleOpenQr = () => {
    playCoinChime(audioCtxRef);
    setModalView('qr');
  };

  const handleCopyNumber = async () => {
    if (!config?.gcashNumber) return;
    const numberToCopy = String(config.gcashNumber).replace(/\s+/g, '');

    let copySucceeded = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(numberToCopy);
        copySucceeded = true;
      }
    } catch {
      copySucceeded = false;
    }

    if (!copySucceeded) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = numberToCopy;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        textarea.style.pointerEvents = 'none';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, numberToCopy.length);
        copySucceeded = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copySucceeded = false;
      }
    }

    if (copySucceeded) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <>
      {/* Always-accessible mini Aguinaldo Basket button */}
      <motion.button
        type="button"
        onClick={() => setModalView('basket')}
        aria-label="Open Aguinaldo basket"
        whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
        className="fixed top-12 left-3 sm:top-auto sm:bottom-5 sm:left-6 z-40 inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-full border border-[#FFD700]/65 bg-[#061A13]/92 sm:bg-[#061A13]/85 sm:backdrop-blur-md text-xs sm:text-sm font-medium text-[#FFE875] shadow-[0_6px_18px_rgba(0,0,0,0.4),0_0_16px_rgba(255,215,0,0.22)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
      >
        <ChristmasBasketSvg className="w-5 h-5 shrink-0" />
        <span>Aguinaldo</span>
      </motion.button>

      {/* Aguinaldo Basket Ad -> GCash QR Modal */}
      <AnimatePresence>
        {modalView && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={modalView === 'basket' ? 'Aguinaldo Basket' : 'GCash QR Code'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setModalView(null)}
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#04110C]/80"
          >
            <AnimatePresence mode="wait">
              {modalView === 'basket' ? (
                <motion.div
                  key="basket-ad"
                  onClick={(e) => e.stopPropagation()}
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 18 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="relative w-full max-w-sm rounded-3xl border-2 border-[#FFD700]/75 bg-gradient-to-b from-[#134232] to-[#061A13] p-6 sm:p-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
                >
                  <button
                    type="button"
                    onClick={() => setModalView(null)}
                    aria-label="Close popup"
                    className="absolute top-3.5 right-3.5 p-2 rounded-full text-[#FFF8E7]/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#FFD700]/50 bg-[#C62828]/35 text-[#FFE875] text-xs font-semibold tracking-wide mb-3">
                    <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
                    <span>{config?.badge || '🎄 PAMASKO TIME!'}</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FFF8E7] gold-text-glow">
                    {config?.adTitle || 'Nagustuhan mo ba ang caroling?'}
                  </h2>

                  <p className="mt-2 text-sm text-[#FFE875]/85">
                    {config?.adSubtitle || 'Tap the basket para sa Aguinaldo!'}
                  </p>

                  {/* Interactive Wobbling Christmas Basket */}
                  <motion.button
                    type="button"
                    onClick={handleOpenQr}
                    aria-label="Tap basket to open GCash QR code"
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.07 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : { y: [0, -6, 0], rotate: [-2.5, 2.5, -2.5] }
                    }
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="my-5 mx-auto flex items-center justify-center cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700] rounded-3xl p-2"
                  >
                    <ChristmasBasketSvg className="w-36 h-32 sm:w-40 sm:h-36" />
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={handleOpenQr}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-[#FFD700]/80 bg-gradient-to-r from-[#E53935] via-[#C62828] to-[#9A1B1B] text-white font-semibold text-sm sm:text-base shadow-[0_10px_24px_rgba(0,0,0,0.45)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]"
                  >
                    <QrCode className="w-4 h-4 text-[#FFE875]" />
                    <span>{config?.basketButtonLabel || 'Tap Basket for Aguinaldo'}</span>
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  key="gcash-qr"
                  onClick={(e) => e.stopPropagation()}
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 14 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="relative w-full max-w-sm rounded-3xl border-2 border-[#FFD700]/80 bg-gradient-to-b from-[#007DFE] via-[#005CE6] to-[#0044B3] p-5 sm:p-6 text-center text-white shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
                >
                  <button
                    type="button"
                    onClick={() => setModalView('basket')}
                    aria-label="Back to Aguinaldo basket"
                    className="absolute top-3.5 left-3.5 p-2 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalView(null)}
                    aria-label="Close GCash QR"
                    className="absolute top-3.5 right-3.5 p-2 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight mt-1">
                    {config?.qrTitle || 'GCash Aguinaldo 💙'}
                  </h2>

                  {config?.accountName && (
                    <p className="mt-1 text-xs sm:text-sm font-semibold tracking-wider uppercase text-white/90">
                      {config.accountName}
                    </p>
                  )}

                  {/* Scannable QR Card */}
                  <div className="mt-4 bg-white rounded-2xl p-3 shadow-lg mx-auto">
                    {config?.qrImage && !qrLoadError ? (
                      <img
                        src={config.qrImage}
                        alt="GCash QR Code"
                        onError={() => setQrLoadError(true)}
                        className="w-full max-w-[260px] mx-auto h-auto rounded-xl object-contain"
                      />
                    ) : (
                      <div className="py-10 px-4 rounded-xl border-2 border-dashed border-[#007DFE]/40 text-[#0044B3] flex flex-col items-center justify-center">
                        <QrCode className="w-12 h-12 text-[#007DFE] mb-2" />
                        <p className="text-sm font-semibold">GCash QR Code Placeholder</p>
                        <p className="mt-1 text-xs text-slate-600">
                          Drop your GCash QR image (<code>.png</code> or <code>.jpg</code>) into{' '}
                          <code>src/assets/gcash/</code>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Mobile save & copy actions */}
                  {(config?.qrImage || config?.gcashNumber) && (
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                      {config?.qrImage && !qrLoadError && (
                        <a
                          href={config.qrImage}
                          download={qrDownloadName}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#005CE6] font-semibold text-xs sm:text-sm shadow-md hover:bg-white/90 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Save QR</span>
                        </a>
                      )}

                      {config?.gcashNumber && (
                        <button
                          type="button"
                          onClick={handleCopyNumber}
                          aria-label={`Copy GCash number ${config.gcashNumber}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/50 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#FFE875]" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy {config.gcashNumber}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}

                  <p className="mt-4 text-xs sm:text-sm text-[#FFF8E7] font-medium">
                    {config?.thankYouText || 'Maraming salamat po! Merry Christmas! 🎄✨'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
