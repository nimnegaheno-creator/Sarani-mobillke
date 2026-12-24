import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { Product } from '../data/storeData';
import { toPersianDigits } from '../utils/formatters';
import {
  BannerSlideTarget,
  CustomBannerSlide,
  resolveBannerSlideImage,
} from '../utils/bannerSlides';
import { buildBannerImagePrompt } from '../utils/imagePrompts';
import { ImageQuickActions } from './ImageQuickActions';

const AUTOPLAY_INTERVAL_MS = 6000;
const SWIPE_THRESHOLD_PX = 48;
const FLICK_VELOCITY_PX_MS = 0.32;

interface DynamicBannerSliderProps {
  slides: CustomBannerSlide[];
  products: Product[];
  customImages?: Record<string, string>;
  onQuickView: (product: Product) => void;
  onNavigateTarget: (target: BannerSlideTarget, productId?: string) => void;
  onImportImage?: (key: string, label: string, maxDimension?: number) => void;
  onCopyName?: (text: string) => void;
  onResetImage?: (key: string, label: string) => void;
}

function getSlidePresentation(slide: CustomBannerSlide): {
  rootBg: string;
  imgLayoutClass: string;
  imgObjectClass: string;
  edgeMaskClass?: string;
} {
  switch (slide.theme) {
    case 'cobalt':
      return {
        rootBg: 'bg-[#0D0F12]',
        imgLayoutClass: 'inset-0 w-full h-full',
        imgObjectClass: 'object-cover object-[42%_50%]',
      };
    case 'oak':
      return {
        rootBg: 'bg-[#EFE6D5] dark:bg-[#15181F]',
        imgLayoutClass: 'inset-0 w-full h-full',
        imgObjectClass: 'object-cover object-[18%_52%]',
        edgeMaskClass:
          'bg-[linear-gradient(to_left,#ECE6DA_0%,#ECE6DA_32%,transparent_39%)] dark:bg-[linear-gradient(to_left,#15181F_0%,#15181F_32%,transparent_39%)]',
      };
    case 'stairs':
      return {
        rootBg: 'bg-[#0D0F12]',
        imgLayoutClass: 'inset-0 w-full h-full',
        imgObjectClass: 'object-cover object-[18%_52%]',
        // Masks the stray lettering baked into the rightmost ~20% of the default stairs photo
        edgeMaskClass:
          'bg-gradient-to-l from-[#0D0F12] from-[20%] via-[#0D0F12]/90 via-[25%] to-transparent',
      };
    default:
      return {
        rootBg: 'bg-[#0D0F12]',
        imgLayoutClass: 'inset-0 w-full h-full',
        imgObjectClass: 'object-cover object-[50%_54%]',
      };
  }
}

export const DynamicBannerSlider: React.FC<DynamicBannerSliderProps> = ({
  slides,
  customImages = {},
  onNavigateTarget,
  onImportImage,
  onCopyName,
  onResetImage,
}) => {
  const activeSlides = useMemo(
    () => slides.filter((s) => s.enabled).slice(0, 5),
    [slides]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [isDocHidden, setIsDocHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const [isDragging, setIsDragging] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [transitionMode, setTransitionMode] = useState<'auto' | 'manual'>('auto');

  const touchRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    lastX: number;
    axis: 'none' | 'x' | 'y';
  } | null>(null);
  const didSwipeRef = useRef(false);

  const totalSlides = activeSlides.length;
  const safeActiveIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => setIsDocHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const isPlaying =
    totalSlides > 1 &&
    !userPaused &&
    !isHoveredOrFocused &&
    !isDragging &&
    !isDocHidden &&
    !prefersReducedMotion;

  const goToSlide = useCallback(
    (nextIdx: number, mode: 'auto' | 'manual' = 'manual') => {
      if (totalSlides <= 1) return;
      const normalized = (nextIdx + totalSlides) % totalSlides;
      setTransitionMode(mode);
      setActiveIndex(normalized);
    },
    [totalSlides]
  );

  const handleNext = useCallback(() => {
    goToSlide(safeActiveIndex + 1, 'manual');
  }, [goToSlide, safeActiveIndex]);

  const handlePrev = useCallback(() => {
    goToSlide(safeActiveIndex - 1, 'manual');
  }, [goToSlide, safeActiveIndex]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      setTransitionMode('auto');
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeActiveIndex, totalSlides]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (totalSlides <= 1) return;
    const t = e.touches[0];
    didSwipeRef.current = false;
    touchRef.current = {
      startX: t.clientX,
      startY: t.clientY,
      startTime: performance.now(),
      lastX: t.clientX,
      axis: 'none',
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const state = touchRef.current;
    if (!state || totalSlides <= 1) return;

    const t = e.touches[0];
    const dx = t.clientX - state.startX;
    const dy = t.clientY - state.startY;
    state.lastX = t.clientX;

    if (state.axis === 'none') {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.1) {
        state.axis = 'x';
        setIsDragging(true);
      } else {
        state.axis = 'y';
        return;
      }
    }

    if (state.axis !== 'x') return;

    const atStartEdge = safeActiveIndex === 0 && dx > 0;
    const atEndEdge = safeActiveIndex === totalSlides - 1 && dx < 0;
    setDragOffsetPx(atStartEdge || atEndEdge ? dx * 0.28 : dx);
  };

  const handleTouchEnd = () => {
    const state = touchRef.current;
    touchRef.current = null;
    if (!state) return;

    if (state.axis === 'x') {
      const dx = state.lastX - state.startX;
      const dt = Math.max(16, performance.now() - state.startTime);
      const velocity = Math.abs(dx) / dt;
      const shouldSwitch =
        Math.abs(dx) > SWIPE_THRESHOLD_PX ||
        (Math.abs(dx) > 20 && velocity > FLICK_VELOCITY_PX_MS);

      if (Math.abs(dx) > 10) didSwipeRef.current = true;

      setTransitionMode('manual');
      setIsDragging(false);
      setDragOffsetPx(0);

      if (shouldSwitch) {
        if (dx < 0) goToSlide(safeActiveIndex + 1, 'manual');
        else goToSlide(safeActiveIndex - 1, 'manual');
      }
    } else {
      setIsDragging(false);
      setDragOffsetPx(0);
    }
  };

  const handleTouchCancel = () => {
    touchRef.current = null;
    setIsDragging(false);
    setDragOffsetPx(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (totalSlides <= 1) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handlePrev();
    }
  };

  if (totalSlides === 0) return null;

  const trackTransitionStyle =
    isDragging || prefersReducedMotion
      ? 'none'
      : transitionMode === 'manual'
      ? 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <section
      aria-label="اسلایدر اصلی فروشگاه"
      className="w-full pt-0 sm:pt-4 pb-2"
    >
      <div className="max-w-[1280px] mx-auto px-0 sm:px-6">
        <div
          aria-roledescription="carousel"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsHoveredOrFocused(true)}
          onMouseLeave={() => setIsHoveredOrFocused(false)}
          onFocusCapture={() => setIsHoveredOrFocused(true)}
          onBlurCapture={() => setIsHoveredOrFocused(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          className="relative w-full aspect-[2170/725] rounded-none sm:rounded-2xl lg:rounded-3xl overflow-hidden bg-[#0D0F12] border-b sm:border border-[#E5E1D8] dark:border-[#262B36] shadow-none sm:shadow-[0_10px_30px_-18px_rgba(17,19,24,0.28)] select-none touch-pan-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] focus-visible:ring-offset-2"
        >
          {/* LTR horizontal flex track prevents RTL scroll/transform inversions */}
          <div
            dir="ltr"
            className="flex w-full h-full will-change-transform"
            style={{
              transform: `translate3d(calc(-${safeActiveIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
              transition: trackTransitionStyle,
            }}
          >
            {activeSlides.map((slide, index) => {
              const isActive = index === safeActiveIndex;
              const slideImageKey = `banner-slide-${slide.id}`;
              const hasCustomSlideImage = Boolean(customImages[slideImageKey]);
              const imgSrc =
                customImages[slideImageKey] ?? resolveBannerSlideImage(slide.imageSource);
              const style = getSlidePresentation(slide);

              return (
                <div
                  key={slide.id}
                  dir="rtl"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`اسلاید ${toPersianDigits(index + 1)} از ${toPersianDigits(totalSlides)}`}
                  aria-hidden={!isActive}
                  onClick={() => {
                    if (didSwipeRef.current) {
                      didSwipeRef.current = false;
                      return;
                    }
                    onNavigateTarget(slide.target, slide.targetProductId);
                  }}
                  className={`relative w-full h-full shrink-0 overflow-hidden cursor-pointer ${style.rootBg}`}
                >
                  {/* Full-Bleed Slide Photography */}
                  <div
                    className={`pointer-events-none absolute overflow-hidden ${
                      hasCustomSlideImage ? 'inset-0 w-full h-full' : style.imgLayoutClass
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={slide.title}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className={`w-full h-full ${
                        hasCustomSlideImage
                          ? 'object-cover object-center'
                          : `${style.imgObjectClass} transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                              isActive && !prefersReducedMotion ? 'scale-100' : 'scale-[1.03]'
                            }`
                      }`}
                    />
                  </div>

                  {/* Subtle edge blend only when needed for default bundled assets */}
                  {!hasCustomSlideImage && style.edgeMaskClass && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 ${style.edgeMaskClass}`}
                    />
                  )}

                  {index === 0 && (
                    <h1 className="sr-only">{slide.title}</h1>
                  )}

                  {onImportImage && (
                    <ImageQuickActions
                      copyText={`PANATEL Hero Slide ${index + 1}`}
                      promptText={buildBannerImagePrompt({
                        key: slideImageKey,
                        title: slide.title,
                        specKind: 'sliderBanner',
                        slideIndex: index,
                      })}
                      itemLabel={`اسلاید ${toPersianDigits(index + 1)} (${slide.badgeText || slide.title})`}
                      onImport={() => onImportImage(slideImageKey, `اسلاید ${toPersianDigits(index + 1)}`, 2170)}
                      onCopied={onCopyName}
                      hasCustomImage={hasCustomSlideImage}
                      onReset={
                        onResetImage
                          ? () => onResetImage(slideImageKey, `اسلاید ${toPersianDigits(index + 1)}`)
                          : undefined
                      }
                      positionClass="top-3 left-3 sm:top-4 sm:left-4"
                      compact
                      specKind="sliderBanner"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Navigation Controls */}
          {totalSlides > 1 && (
            <div className="absolute bottom-2 sm:bottom-4 inset-x-2.5 sm:inset-x-6 lg:inset-x-10 z-20 flex items-center justify-between gap-2 pointer-events-none">
              {/* Slide Dots */}
              <div
                className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto rounded-full bg-[#0D0F12]/60 backdrop-blur-md px-2 py-1 sm:px-2.5 sm:py-1.5 border border-white/15"
                role="tablist"
                aria-label="انتخاب اسلاید"
              >
                {activeSlides.map((slide, idx) => {
                  const active = idx === safeActiveIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`نمایش اسلاید ${toPersianDigits(idx + 1)}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        goToSlide(idx, 'manual');
                      }}
                      className={`cursor-pointer h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] ${
                        active ? 'w-5 sm:w-7 bg-[#EAB308]' : 'w-1.5 sm:w-2 bg-white/45 hover:bg-white/80'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Prev / Next / Pause Buttons */}
              <div className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setUserPaused((prev) => !prev);
                  }}
                  aria-label={userPaused ? 'ادامه پخش خودکار' : 'توقف پخش خودکار'}
                  className="hidden sm:flex cursor-pointer w-9 h-9 rounded-full bg-[#0D0F12]/60 hover:bg-[#0D0F12]/85 backdrop-blur-md text-white border border-white/15 items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
                >
                  {userPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  aria-label="اسلاید قبلی"
                  className="cursor-pointer w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#0D0F12]/60 hover:bg-[#0D0F12]/85 backdrop-blur-md text-white border border-white/15 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
                >
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  aria-label="اسلاید بعدی"
                  className="cursor-pointer w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#0D0F12]/60 hover:bg-[#0D0F12]/85 backdrop-blur-md text-white border border-white/15 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
                >
                  <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Subtle Autoplay Progress Line */}
          {isPlaying && (
            <div
              aria-hidden="true"
              className="absolute bottom-0 inset-x-0 h-[2.5px] bg-white/15 z-20 overflow-hidden"
            >
              <div
                key={`${safeActiveIndex}-${userPaused}`}
                className="banner-progress-fill h-full w-full bg-[#EAB308] origin-right"
                style={{ animationDuration: `${AUTOPLAY_INTERVAL_MS}ms` }}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
