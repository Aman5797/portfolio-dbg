import { useEffect, useRef, RefObject } from 'react';
import { FluidRenderer } from '../FluidRenderer';

export function useFluid(canvasRef: RefObject<HTMLCanvasElement | null>) {
  const rendererRef = useRef<FluidRenderer | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    /* Respect user prefers-reduced-motion accessibility setting */
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    let renderer: FluidRenderer;
    try {
      renderer = new FluidRenderer(canvas);
      rendererRef.current = renderer;
    } catch (err) {
      console.error(err);
      return;
    }

    /* Event Handlers */
    const onPointerMove = (e: PointerEvent) => {
      renderer.handlePointerMove(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const t = e.touches[0];
        renderer.handlePointerMove(t.clientX, t.clientY);
      }
    };

    const onPointerUpOrLeave = () => {
      renderer.resetLastPointer();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUpOrLeave, { passive: true });
    window.addEventListener('pointercancel', onPointerUpOrLeave, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onPointerUpOrLeave, { passive: true });

    /* Resize Observer */
    const resizeObserver = new ResizeObserver(() => {
      renderer.resize();
    });
    resizeObserver.observe(canvas);

    /* Animation loop */
    let lastTime = performance.now();
    let frameId: number;

    const tick = (now: number) => {
      /* Calculate delta time in seconds, capped at 1/20s (50ms) to prevent simulation explosions */
      const dt = Math.min((now - lastTime) / 1000.0, 0.05);
      lastTime = now;

      renderer.step(dt);
      renderer.render();

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    /* Clean up */
    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUpOrLeave);
      window.removeEventListener('pointercancel', onPointerUpOrLeave);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onPointerUpOrLeave);
      renderer.clean();
    };
  }, [canvasRef]);
}
