import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Product } from '../data/storeData';
import { ProductVisual } from './ProductVisual';

export interface FlyToCartEvent {
  id: number;
  product: Product;
  startRect: { left: number; top: number; width: number; height: number };
  endRect: { left: number; top: number; width: number; height: number };
}

interface FlyToCartOverlayProps {
  flights: FlyToCartEvent[];
  onFlightLanded: (id: number) => void;
}

const CARD_SIZE = 60;

interface SingleFlightProps {
  flight: FlyToCartEvent;
  onLanded: (id: number) => void;
}

const SingleFlightItem: React.FC<SingleFlightProps> = ({ flight, onLanded }) => {
  const mainRef = useRef<HTMLDivElement>(null);
  const trailOneRef = useRef<HTMLDivElement>(null);
  const trailTwoRef = useRef<HTMLDivElement>(null);
  const landedCalledRef = useRef(false);

  const safeFinish = () => {
    if (landedCalledRef.current) return;
    landedCalledRef.current = true;
    onLanded(flight.id);
  };

  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      safeFinish();
      return;
    }

    const mainEl = mainRef.current;
    if (!mainEl) {
      safeFinish();
      return;
    }

    const startCenterX = flight.startRect.left + flight.startRect.width / 2;
    const startCenterY = flight.startRect.top + flight.startRect.height / 2;
    const endCenterX = flight.endRect.left + flight.endRect.width / 2;
    const endCenterY = flight.endRect.top + flight.endRect.height / 2;

    const sx = startCenterX - CARD_SIZE / 2;
    const sy = startCenterY - CARD_SIZE / 2;
    const ex = endCenterX - CARD_SIZE / 2;
    const ey = endCenterY - CARD_SIZE / 2;

    const distance = Math.hypot(ex - sx, ey - sy);
    const arcLift = Math.min(180, Math.max(70, distance * 0.24));
    const cx = (sx + ex) / 2 + (sx > ex ? 48 : -48);
    const cy = Math.min(sy, ey) - arcLift;

    const STEPS = 18;
    const mainKeyframes: Keyframe[] = [];
    const trailOneKeyframes: Keyframe[] = [];
    const trailTwoKeyframes: Keyframe[] = [];

    for (let i = 0; i <= STEPS; i++) {
      const t = i / STEPS;
      const omt = 1 - t;
      const x = omt * omt * sx + 2 * omt * t * cx + t * t * ex;
      const y = omt * omt * sy + 2 * omt * t * cy + t * t * ey;

      // Pop up slightly on launch, shrink smoothly into the cart icon
      let scale = 1;
      if (t < 0.16) {
        scale = 0.88 + (t / 0.16) * 0.24; // 0.88 -> 1.12
      } else {
        const shrinkT = (t - 0.16) / 0.84;
        scale = 1.12 - shrinkT * 0.78; // 1.12 -> 0.34
      }

      const rotate = -8 + t * 18;
      const opacity = t < 0.1 ? 0.65 + (t / 0.1) * 0.35 : t > 0.84 ? Math.max(0, 1 - (t - 0.84) / 0.16) : 1;

      mainKeyframes.push({
        transform: `translate3d(${x}px, ${y}px, 0) scale(${scale}) rotate(${rotate}deg)`,
        opacity,
      });

      const trailScale1 = Math.max(0.24, scale * 0.78);
      const trailOpacity1 = t < 0.15 ? 0.4 : t > 0.75 ? 0 : 0.45 * (1 - t);
      trailOneKeyframes.push({
        transform: `translate3d(${x}px, ${y}px, 0) scale(${trailScale1})`,
        opacity: trailOpacity1,
      });

      const trailScale2 = Math.max(0.18, scale * 0.56);
      const trailOpacity2 = t < 0.15 ? 0.28 : t > 0.68 ? 0 : 0.32 * (1 - t);
      trailTwoKeyframes.push({
        transform: `translate3d(${x}px, ${y}px, 0) scale(${trailScale2})`,
        opacity: trailOpacity2,
      });
    }

    const duration = Math.min(760, Math.max(540, Math.round(distance * 0.52 + 340)));

    const mainAnim = mainEl.animate(mainKeyframes, {
      duration,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    });

    const trailOneAnim = trailOneRef.current?.animate(trailOneKeyframes, {
      duration,
      delay: 42,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    });

    const trailTwoAnim = trailTwoRef.current?.animate(trailTwoKeyframes, {
      duration,
      delay: 85,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    });

    mainAnim.onfinish = () => {
      safeFinish();
    };

    const fallbackTimer = window.setTimeout(safeFinish, duration + 120);

    return () => {
      window.clearTimeout(fallbackTimer);
      mainAnim.cancel();
      trailOneAnim?.cancel();
      trailTwoAnim?.cancel();
    };
  }, [flight]);

  // Safety cleanup if component stays mounted too long
  useEffect(() => {
    const id = window.setTimeout(safeFinish, 1200);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <>
      {/* Soft Glowing Trail Ghosts */}
      <div
        ref={trailTwoRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[60px] h-[60px] rounded-2xl bg-amber-400/50 dark:bg-amber-400/40 blur-[2px] pointer-events-none opacity-0"
      />
      <div
        ref={trailOneRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[60px] h-[60px] rounded-2xl bg-[#2563EB]/45 dark:bg-blue-400/45 blur-[1px] pointer-events-none opacity-0"
      />

      {/* Flying Product Thumbnail Card */}
      <div
        ref={mainRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[60px] h-[60px] rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border-2 border-[#2563EB] shadow-[0_12px_30px_rgba(37,99,235,0.4)] pointer-events-none ring-4 ring-blue-500/20"
      >
        <ProductVisual
          kind={flight.product.visualKind}
          imageUrl={flight.product.imageUrl}
          title={flight.product.title}
          brand={flight.product.brand}
        />
      </div>
    </>
  );
};

export const FlyToCartOverlay: React.FC<FlyToCartOverlayProps> = ({
  flights,
  onFlightLanded,
}) => {
  if (flights.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[70] pointer-events-none overflow-hidden no-print">
      {flights.map((flight) => (
        <SingleFlightItem
          key={flight.id}
          flight={flight}
          onLanded={onFlightLanded}
        />
      ))}
    </div>
  );
};

export function resolveFlyRects(sourceEl?: HTMLElement | null): {
  startRect: { left: number; top: number; width: number; height: number };
  endRect: { left: number; top: number; width: number; height: number };
} {
  let startEl: Element | null = sourceEl ?? null;
  const cardAncestor = sourceEl?.closest('[data-fly-card]');
  const coverInsideCard = cardAncestor?.querySelector('[data-fly-cover]');
  if (coverInsideCard) {
    startEl = coverInsideCard;
  }

  const rawStart = startEl?.getBoundingClientRect();
  const startRect =
    rawStart && rawStart.width > 0 && rawStart.height > 0
      ? {
          left: rawStart.left,
          top: rawStart.top,
          width: rawStart.width,
          height: rawStart.height,
        }
      : {
          left: window.innerWidth / 2 - 30,
          top: window.innerHeight / 2 - 30,
          width: 60,
          height: 60,
        };

  const cartEl = document.getElementById('header-cart-button');
  const rawEnd = cartEl?.getBoundingClientRect();
  const endRect =
    rawEnd && rawEnd.width > 0 && rawEnd.height > 0
      ? {
          left: rawEnd.left,
          top: rawEnd.top,
          width: rawEnd.width,
          height: rawEnd.height,
        }
      : {
          left: 36,
          top: 24,
          width: 44,
          height: 36,
        };

  return { startRect, endRect };
}
