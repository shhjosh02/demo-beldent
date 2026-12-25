// Sistema de física de movimiento JC Labs para BelDent (GSAP -> motion/react)

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 28,
  mass: 0.85,
};

export const SPRING_SOFT = {
  type: 'spring' as const,
  stiffness: 280,
  damping: 26,
  mass: 0.95,
};

export const SPRING_DONUT = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 24,
  mass: 0.9,
};

export const SCROLL_SPRING = {
  stiffness: 260,
  damping: 32,
  restDelta: 0.001,
};

export const VIEWPORT_REVEAL = {
  once: true,
  amount: 0.12,
} as const;

export const STAGGER_REVEAL = 0.06;

export const REVEAL_INITIAL = {
  opacity: 0,
  y: 22,
} as const;

export const REVEAL_VISIBLE = {
  opacity: 1,
  y: 0,
} as const;

export function revealTransition(index = 0, step = STAGGER_REVEAL) {
  return {
    duration: 0.46,
    delay: index * step,
    ease: EASE_EDITORIAL,
  };
}
