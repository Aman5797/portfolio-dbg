/**
 * MagneticCursor.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Custom two-layer magnetic cursor component.
 *
 * Architecture:
 *   • Inner dot  — tracks the real mouse position with zero lag (direct MotionValue)
 *   • Outer ring — follows with spring physics (stiffness: 500, damping: 50)
 *     producing a natural trailing effect
 *
 * Special behaviours:
 *   • `data-magnetic` elements → ring scales to 2.5× and switches to
 *     `mix-blend-mode: difference` (white fill inverts background colors)
 *   • Click → brief scale-down pulse on both layers
 *   • Touch/pointer:coarse devices → entire component is hidden (CSS media query)
 *
 * Usage:
 *   Render once at the root layout level. No props required.
 *   Add `data-magnetic` to any interactive element to trigger the hover state.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

/* ── Spring configurations ─────────────────────────────────────────────────── */

/** Outer ring: intentionally sluggish for a trailing-halo effect */
const RING_SPRING = { stiffness: 500, damping: 50, mass: 0.5 } as const;

/** Inner dot: tight spring — feels almost instant */
const DOT_SPRING = { stiffness: 2000, damping: 80, mass: 0.2 } as const;

/* ── Cursor state type ─────────────────────────────────────────────────────── */
type CursorState = 'default' | 'magnetic' | 'clicking';

/* ── Component ─────────────────────────────────────────────────────────────── */

export default function MagneticCursor() {
  /* Raw mouse position — updated on every mousemove event */
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  /* Outer ring follows mouse with spring physics */
  const ringX = useSpring(mouseX, RING_SPRING);
  const ringY = useSpring(mouseY, RING_SPRING);

  /* Inner dot follows mouse with a tighter spring */
  const dotX = useSpring(mouseX, DOT_SPRING);
  const dotY = useSpring(mouseY, DOT_SPRING);

  /* Track whether the user has moved their mouse yet (avoids flash at 0,0) */
  const [isVisible, setIsVisible] = useState(false);

  /* Current interaction state */
  const [state, setCursorState] = useState<CursorState>('default');

  /* Ref to clean up MutationObserver */
  const observerRef = useRef<MutationObserver | null>(null);

  /* ── Derived animation values ─────────────────────────────────────────── */

  /**
   * Ring size: 32px default → 80px magnetic.
   * Transform maps the state to a scale multiplier via the `scale` motion value.
   */
  const ringScale = useMotionValue(1);

  /* Ring opacity — hidden until first mouse move */
  const ringOpacity = useTransform(ringScale, (v) => (isVisible ? 1 : 0));

  /* ── Magnetic element detection ───────────────────────────────────────── */

  /**
   * Attaches enter/leave listeners to all [data-magnetic] elements.
   * Returns a cleanup function.
   */
  const attachMagneticListeners = useCallback(() => {
    const magneticEls = document.querySelectorAll<HTMLElement>('[data-magnetic]');

    const handleEnter = () => setCursorState('magnetic');
    const handleLeave = () => setCursorState('default');

    magneticEls.forEach((el) => {
      el.addEventListener('mouseenter', handleEnter);
      el.addEventListener('mouseleave', handleLeave);
    });

    return () => {
      magneticEls.forEach((el) => {
        el.removeEventListener('mouseenter', handleEnter);
        el.removeEventListener('mouseleave', handleLeave);
      });
    };
  }, []);

  /* ── Effects ───────────────────────────────────────────────────────────── */

  useEffect(() => {
    /* Track raw mouse position */
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);

      if (!isVisible) setIsVisible(true);
    };

    /* Click pulse */
    const handleMouseDown = () => setCursorState('clicking');
    const handleMouseUp = () => setCursorState('default');

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);

    /* Initial attachment of magnetic listeners */
    let cleanupListeners = attachMagneticListeners();

    /**
     * MutationObserver watches for DOM additions so that dynamically
     * rendered [data-magnetic] elements are also handled.
     */
    observerRef.current = new MutationObserver(() => {
      cleanupListeners(); // Remove old listeners
      cleanupListeners = attachMagneticListeners(); // Re-attach to all elements
    });

    observerRef.current.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);
      cleanupListeners();
      observerRef.current?.disconnect();
    };
  }, [mouseX, mouseY, isVisible, attachMagneticListeners]);

  /* ── Synchronise ring scale with cursor state ─────────────────────────── */

  useEffect(() => {
    const targetScale =
      state === 'magnetic' ? 2.5 :
      state === 'clicking' ? 0.7 :
      1;

    /* Animate the scale motion value to the target */
    ringScale.set(targetScale);
  }, [state, ringScale]);

  /* ── Render ────────────────────────────────────────────────────────────── */

  return (
    /**
     * Wrapper is pointer-events: none so it never interferes with click events.
     * `max-sm:hidden` hides the cursor on mobile/touch viewports.
     */
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] max-sm:hidden"
    >
      {/* ── Outer ring (spring-lagged, mix-blend-mode: difference when magnetic) ── */}
      <motion.div
        className="absolute top-0 left-0"
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <motion.div
          style={{
            scale: ringScale,
            opacity: isVisible ? 1 : 0,
          }}
          transition={{
            scale: { type: 'spring', stiffness: 300, damping: 30 },
            opacity: { duration: 0.3 },
          }}
          className="relative"
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              border: `1.5px solid ${state === 'magnetic' ? 'white' : 'rgba(0,242,254,0.8)'}`,
              background: state === 'magnetic' ? 'white' : 'transparent',
              mixBlendMode: state === 'magnetic' ? 'difference' : 'normal',
              transition: 'background 0.2s ease, border-color 0.2s ease, mix-blend-mode 0.2s ease',
            }}
          />
        </motion.div>
      </motion.div>

      {/* ── Inner dot (precise, minimal lag) ── */}
      <motion.div
        className="absolute top-0 left-0"
        style={{
          x: dotX,
          y: dotY,
          translateX: '-50%',
          translateY: '-50%',
        }}
      >
        <motion.div
          style={{
            width: state === 'magnetic' ? 0 : 6,
            height: state === 'magnetic' ? 0 : 6,
            borderRadius: '50%',
            background: 'rgba(0, 242, 254, 0.9)',
            opacity: isVisible ? 1 : 0,
            transition: 'width 0.15s ease, height 0.15s ease, opacity 0.3s ease',
            boxShadow: '0 0 6px rgba(0, 242, 254, 0.6)',
          }}
        />
      </motion.div>
    </div>
  );
}
