export const motionTokens = {
  duration: {
    instant: 0.12,
    fast: 0.16,
    standard: 0.24,
    considered: 0.48,
  },
  ease: {
    enter: [0.16, 1, 0.3, 1] as const,
    standard: [0.22, 1, 0.36, 1] as const,
    exit: [0.7, 0, 0.84, 0] as const,
  },
  blur: {
    subtle: 2,
    soft: 4,
  },
  spring: {
    morph: { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.85 },
    snappy: { type: 'spring' as const, stiffness: 520, damping: 36, mass: 0.8 },
    smooth: { type: 'spring' as const, stiffness: 360, damping: 32, mass: 0.9 },
  },
} as const;
