'use client';

import React, { useRef } from 'react';
import { useFluid } from './hooks/useFluid';

/**
 * InteractiveBackground
 *
 * Full-screen GPU-accelerated fluid simulation rendering thick glossy oil paint
 * on a white glass-like canvas. It sits behind page elements and listens to moves.
 */
export default function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useFluid(canvasRef);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: -1,
        background: '#ffffff',
      }}
    />
  );
}
