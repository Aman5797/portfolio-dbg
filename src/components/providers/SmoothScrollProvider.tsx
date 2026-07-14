/**
 * SmoothScrollProvider.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Wraps the application in Lenis — a high-performance smooth scroll library
 * that normalises kinetic scrolling physics across desktop browsers.
 *
 * Implementation approach:
 *   • Uses `lenis/react` which ships a React-native `ReactLenis` component.
 *   • `root` prop set to `true` → Lenis takes over the window scroll target
 *     (no wrapper div required, no layout shifts, works with Next.js App Router).
 *   • `options.autoRaf: true` — Lenis manages its own requestAnimationFrame
 *     internally so we don't need to wire up a separate RAF loop.
 *
 * Scroll physics tuning (PRD: "normalize kinetic scrolling physics"):
 *   • lerp: 0.12       — interpolation factor (lower = silkier, more lag)
 *   • duration: 1.4    — scroll duration multiplier
 *   • easing           — exponential ease-out for natural deceleration
 *   • wheelMultiplier  — normalized across OS scroll speeds
 *   • touchMultiplier  — mobile touch feel
 *   • smoothWheel: true
 *
 * Usage:
 *   Wrap children in the root layout. No additional configuration needed.
 *   Components can access the Lenis instance via the `useLenis` hook from
 *   `lenis/react`.
 * ─────────────────────────────────────────────────────────────────────────────
 */

'use client';

import { ReactLenis } from 'lenis/react';
import type { ReactNode } from 'react';

/* ── Easing function ─────────────────────────────────────────────────────── */

/**
 * Exponential ease-out — produces a physically accurate deceleration curve.
 * t=0 → starts at full velocity; t=1 → smoothly comes to rest.
 */
function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/* ── Props ───────────────────────────────────────────────────────────────── */

interface SmoothScrollProviderProps {
  children: ReactNode;
}

/* ── Component ───────────────────────────────────────────────────────────── */

export default function SmoothScrollProvider({
  children,
}: SmoothScrollProviderProps) {
  return (
    <ReactLenis
      root
      options={{
        /* Physics tuning (PRD: "normalize kinetic scrolling physics") */
        lerp: 0.12,
        duration: 1.4,
        easing: easeOutExpo,

        /* Device handling */
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.5,

        /* Orientation */
        orientation: 'vertical',
        gestureOrientation: 'vertical',

        /* Lenis manages its own RAF — no external loop needed */
        autoRaf: true,
        /*
         * NOTE: Do NOT pass `eventsTarget: window` here.
         * React serializes props across the server/client boundary; the Window
         * object is circular and causes "Converting circular structure to JSON".
         * Lenis defaults to window automatically when root=true.
         */
      }}
    >
      {children}
    </ReactLenis>
  );
}
