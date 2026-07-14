/**
 * utils.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Shared utility functions and Framer Motion animation variant presets.
 *
 * Exports:
 *   • cn()              — Class name merger (clsx-style, zero dependency)
 *   • VARIANTS          — Reusable Framer Motion animation variant objects
 *   • TRANSITIONS       — Named transition presets matching the design system
 *   • formatCount()     — Formats large numbers for counter displays
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { Variants, Transition } from 'framer-motion';

/* ═══════════════════════════════════════════════════════════════════════════
   1. CLASS NAME UTILITY
   ═══════════════════════════════════════════════════════════════════════════ */

type ClassValue = string | number | boolean | null | undefined | ClassValue[];

/**
 * Merges class names, filtering out falsy values.
 * Drop-in replacement for clsx without the extra dependency.
 *
 * @example
 *   cn('base-class', isActive && 'active', undefined)
 *   // → 'base-class active'
 */
export function cn(...args: ClassValue[]): string {
  return args
    .flat(Infinity as 20)
    .filter((val): val is string => typeof val === 'string' && val.length > 0)
    .join(' ');
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. TRANSITION PRESETS
   ═══════════════════════════════════════════════════════════════════════════ */

export const TRANSITIONS = {
  /** Snappy spring — great for UI micro-interactions */
  spring: {
    type: 'spring',
    stiffness: 400,
    damping: 30,
    mass: 0.8,
  } satisfies Transition,

  /** Soft spring — for larger layout animations */
  springGentle: {
    type: 'spring',
    stiffness: 200,
    damping: 25,
    mass: 1,
  } satisfies Transition,

  /** Exponential ease-out — 0.6s, for entrance animations */
  easeOut: {
    type: 'tween',
    duration: 0.6,
    ease: [0.19, 1, 0.22, 1],
  } satisfies Transition,

  /** Fast tween — hover state changes */
  fast: {
    type: 'tween',
    duration: 0.2,
    ease: 'easeOut',
  } satisfies Transition,

  /** Stagger parent timing — applied to container variants */
  stagger: (staggerChildren = 0.08, delayChildren = 0) =>
    ({
      type: 'tween',
      staggerChildren,
      delayChildren,
    }) satisfies Transition,
} as const;

/* ═══════════════════════════════════════════════════════════════════════════
   3. FRAMER MOTION VARIANT PRESETS
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Fade-up: slides element up from below while fading in.
 * Perfect for section entrance animations triggered by whileInView.
 *
 * Usage:
 *   <motion.div variants={VARIANTS.fadeUp} initial="hidden" whileInView="visible" />
 */
export const VARIANTS = {
  /**
   * Fade-up — most common entrance variant.
   * Use on individual elements triggered by whileInView.
   */
  fadeUp: {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: TRANSITIONS.easeOut,
    },
  } satisfies Variants,

  /**
   * Fade-in — simple opacity transition only (no position shift).
   */
  fadeIn: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: TRANSITIONS.easeOut,
    },
  } satisfies Variants,

  /**
   * Scale-up — grows from 90% to full size while fading in.
   * Good for cards and modal-style elements.
   */
  scaleUp: {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: TRANSITIONS.spring,
    },
  } satisfies Variants,

  /**
   * Slide-in from the left.
   */
  slideLeft: {
    hidden: { opacity: 0, x: -60 },
    visible: {
      opacity: 1,
      x: 0,
      transition: TRANSITIONS.easeOut,
    },
  } satisfies Variants,

  /**
   * Slide-in from the right.
   */
  slideRight: {
    hidden: { opacity: 0, x: 60 },
    visible: {
      opacity: 1,
      x: 0,
      transition: TRANSITIONS.easeOut,
    },
  } satisfies Variants,

  /**
   * Stagger container — wraps children that each use their own variants.
   * Apply to the parent element.
   *
   * Usage:
   *   <motion.ul variants={VARIANTS.staggerContainer} initial="hidden" whileInView="visible">
   *     {items.map(item => (
   *       <motion.li variants={VARIANTS.fadeUp} key={item.id}>{item.label}</motion.li>
   *     ))}
   *   </motion.ul>
   */
  staggerContainer: {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1,
      },
    },
  } satisfies Variants,

  /**
   * Character / letter reveal — for split-text animations.
   * Apply to each individual character span.
   */
  charReveal: {
    hidden: { opacity: 0, y: '0.8em', rotateX: -40 },
    visible: {
      opacity: 1,
      y: '0em',
      rotateX: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 20,
        mass: 0.5,
      },
    },
  } satisfies Variants,

  /**
   * Flicker entrance — simulates a neon/CRT flicker effect on mount.
   * Best used on heading text with a delay.
   */
  flicker: {
    hidden: { opacity: 0 },
    visible: {
      opacity: [0, 1, 0.4, 1, 0.7, 1],
      transition: {
        duration: 0.6,
        times: [0, 0.2, 0.3, 0.5, 0.8, 1],
        ease: 'linear',
      },
    },
  } satisfies Variants,

  /**
   * Timeline node — scales outward and adds glow on scroll intersection.
   * Used by the Experience component.
   */
  timelineNode: {
    hidden: { opacity: 0, scale: 0.6 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 350,
        damping: 25,
      },
    },
  } satisfies Variants,

  /**
   * Project card — combines scale + skew for velocity-responsive feel.
   * The skew is animated separately via CSS or style binding.
   */
  projectCard: {
    hidden: { opacity: 0, x: 80, rotateY: 8 },
    visible: {
      opacity: 1,
      x: 0,
      rotateY: 0,
      transition: TRANSITIONS.springGentle,
    },
  } satisfies Variants,
} as const;

/* ═══════════════════════════════════════════════════════════════════════════
   4. NUMBER FORMATTING
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Formats a number for counter displays, adding suffix if needed.
 *
 * @example
 *   formatCount(50000) // → '50,000'
 *   formatCount(4.5)   // → '4.5'
 */
export function formatCount(value: number): string {
  if (Number.isInteger(value)) {
    return value.toLocaleString();
  }
  return value.toFixed(1);
}

/* ═══════════════════════════════════════════════════════════════════════════
   5. VIEWPORT DETECTION HELPER
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Default viewport config for Framer Motion whileInView animations.
 * Triggers animation when 15% of the element is visible.
 * `once: true` prevents re-triggering on scroll-back for performance.
 */
export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.15,
} as const;
