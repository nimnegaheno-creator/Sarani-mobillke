import React, { useCallback, useEffect, useRef } from 'react';

interface PointerGlowOptions {
  /** Maximum parallax pixel shift applied to --px / --py (default: 0 = disabled) */
  parallaxStrength?: number;
}

/**
 * Lightweight, zero-re-render pointer glow & parallax hook.
 * Updates CSS custom properties (--mx, --my, --px, --py) on mouse move via rAF.
 * Safely no-ops on touch pointers and respects prefers-reduced-motion.
 */
export function usePointerGlow<T extends HTMLElement = HTMLElement>(
  options: PointerGlowOptions = {}
) {
  const { parallaxStrength = 0 } = options;
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef<T | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (e.pointerType !== 'mouse') return;
      if (
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      const el = e.currentTarget;
      targetRef.current = el;
      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = window.requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        el.style.setProperty('--mx', `${x.toFixed(1)}px`);
        el.style.setProperty('--my', `${y.toFixed(1)}px`);

        if (parallaxStrength > 0) {
          const nx = (x / rect.width - 0.5) * 2;
          const ny = (y / rect.height - 0.5) * 2;
          el.style.setProperty('--px', `${(-nx * parallaxStrength).toFixed(2)}px`);
          el.style.setProperty('--py', `${(-ny * (parallaxStrength * 0.65)).toFixed(2)}px`);
        }
      });
    },
    [parallaxStrength]
  );

  const onPointerLeave = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = targetRef.current;
    if (!el) return;
    if (parallaxStrength > 0) {
      el.style.setProperty('--px', '0px');
      el.style.setProperty('--py', '0px');
    }
  }, [parallaxStrength]);

  return { onPointerMove, onPointerLeave };
}
