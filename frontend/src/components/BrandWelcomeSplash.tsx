import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

interface BrandWelcomeSplashProps {
  show: boolean;
  userName?: string | null;
  onComplete: () => void;
}

const SPLASH_HOLD_MS = 1350;

export const BrandWelcomeSplash: React.FC<BrandWelcomeSplashProps> = ({
  show,
  userName,
  onComplete,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  useEffect(() => {
    if (!show) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(
      onComplete,
      prefersReducedMotion ? 250 : SPLASH_HOLD_MS,
    );
    return () => window.clearTimeout(timer);
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="brand-welcome-splash"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.62, ease: [0.76, 0, 0.24, 1] },
          }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-gradient-to-br from-[#06101F] via-[#0B1D36] to-[#0D2E52] flex flex-col items-center justify-center px-6 overflow-hidden select-none print:hidden"
        >
          {/* Crisp bottom luminous edge visible as the curtain lifts */}
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400/80 to-transparent shadow-[0_0_24px_rgba(56,189,248,0.85)] pointer-events-none" />

          {/* Subtle Maritime Blueprint Grid */}
          <svg
            className="absolute inset-0 w-full h-full opacity-[0.06] pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id="splash-grid" width="48" height="48" patternUnits="userSpaceOnUse">
                <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#7dd3fc" strokeWidth="0.7" />
                <circle cx="0" cy="0" r="1.2" fill="#38bdf8" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#splash-grid)" />
          </svg>

          {/* Subtle Rotating Nautical Compass Ring */}
          <motion.svg
            viewBox="0 0 440 440"
            fill="none"
            initial={{ opacity: 0, scale: 0.85, rotate: -25 }}
            animate={{ opacity: 0.18, scale: 1, rotate: 12 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute w-[30rem] h-[30rem] sm:w-[36rem] sm:h-[36rem] pointer-events-none"
          >
            <circle cx="220" cy="220" r="206" stroke="#38bdf8" strokeWidth="1" strokeDasharray="6 10" />
            <circle cx="220" cy="220" r="164" stroke="#7dd3fc" strokeWidth="0.8" />
            <circle cx="220" cy="220" r="118" stroke="#38bdf8" strokeWidth="0.7" strokeDasharray="3 8" />
            <line x1="220" y1="10" x2="220" y2="430" stroke="#7dd3fc" strokeWidth="0.6" strokeDasharray="4 10" />
            <line x1="10" y1="220" x2="430" y2="220" stroke="#7dd3fc" strokeWidth="0.6" strokeDasharray="4 10" />
            <polygon points="220,18 225,38 215,38" fill="#38bdf8" />
          </motion.svg>

          {/* Expanding Concentric Sonar Pulses */}
          {[0, 0.28].map((delay, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0.55, opacity: 0.5 }}
              animate={{ scale: 2.15, opacity: 0 }}
              transition={{ duration: 1.15, delay, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-52 h-52 rounded-full border border-sky-400/40 pointer-events-none"
            />
          ))}

          {/* Ambient Dual Ocean Glow */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1.15, opacity: 0.42 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="absolute w-[28rem] h-[28rem] rounded-full bg-sky-500/35 blur-[120px] pointer-events-none"
          />

          {/* Centerpiece Content */}
          <motion.div
            exit={{
              y: -26,
              opacity: 0,
              scale: 0.97,
              transition: { duration: 0.32, ease: [0.4, 0, 1, 1] },
            }}
            className="relative z-10 flex flex-col items-center text-center max-w-lg"
          >
            {/* Cirrus Group Logo Card with Crisp Scale-Glide + Subtle Sheen */}
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden bg-white rounded-2xl px-7 py-4 shadow-[0_20px_60px_rgba(2,12,27,0.6)] ring-1 ring-white/30 mb-6"
            >
              <img
                src="/cirrus-group-logo.png"
                alt="Cirrus Group"
                className="h-10 sm:h-11 w-auto object-contain relative z-10"
              />
              {/* Subtle Glass Sheen */}
              <motion.div
                initial={{ x: '-140%' }}
                animate={{ x: '240%' }}
                transition={{ duration: 0.9, delay: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                className="absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent pointer-events-none z-20"
              />
            </motion.div>

            {/* Self-Drawing Animated Checkmark Pill */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-semibold shadow-[0_0_20px_rgba(16,185,129,0.2)] mb-4"
            >
              <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none">
                <motion.circle
                  cx="10"
                  cy="10"
                  r="8"
                  stroke="#34d399"
                  strokeWidth="1.6"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.38, delay: 0.22, ease: 'easeOut' }}
                />
                <motion.path
                  d="M6.5 10.3 L8.9 12.7 L13.8 7.6"
                  stroke="#6ee7b7"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.32, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <span>{isEn ? 'Authentication Verified' : 'ยืนยันตัวตนสำเร็จ'}</span>
            </motion.div>

            {/* Kinetic Masked Greeting Reveal */}
            <div className="overflow-hidden py-0.5">
              <motion.h2
                initial={{ y: '105%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.48, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="text-2xl sm:text-4xl font-bold text-white tracking-tight font-display"
              >
                {isEn
                  ? `Welcome back${userName ? `, ${userName}` : ''}`
                  : `ยินดีต้อนรับ${userName ? `, ${userName}` : ''}`}
              </motion.h2>
            </div>

            <div className="overflow-hidden mt-2">
              <motion.p
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="text-xs sm:text-sm text-sky-200/80 tracking-wide"
              >
                {isEn
                  ? 'Opening Cirrus Marine Inventory Workspace'
                  : 'กำลังเปิดระบบจัดการสต็อกและคลังสินค้า Cirrus Marine'}
              </motion.p>
            </div>

            {/* Luminous Progress Track */}
            <motion.div
              initial={{ opacity: 0, scaleX: 0.8 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.35, delay: 0.3 }}
              className="w-56 h-1 rounded-full bg-white/10 overflow-hidden mt-7 ring-1 ring-white/5"
            >
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.0, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 shadow-[0_0_12px_rgba(56,189,248,0.85)]"
              />
            </motion.div>

            {/* Subtle Nautical Status Footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.65 }}
              transition={{ duration: 0.4, delay: 0.45 }}
              className="mt-5 flex items-center gap-2 text-[10px] font-mono tracking-[0.18em] text-sky-200/75 uppercase"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>CIRRUS MARINE • WAREHOUSE OPERATIONS</span>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
