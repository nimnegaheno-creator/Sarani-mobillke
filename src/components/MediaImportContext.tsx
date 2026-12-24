import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, ImagePlus, RotateCcw, Ruler, SlidersHorizontal } from 'lucide-react';
import { MEDIA_SPECS, MediaKind } from '../utils/mediaSpecs';

/**
 * Single master switch for inline image/icon import & English name copy tools.
 * Set to `false` (or remove MediaImportProvider) when asset importing is finished.
 */
export const MEDIA_IMPORT_DEFAULT_ACTIVE = true;

const MEDIA_MODE_SESSION_KEY = 'panatel_media_import_mode_v1';

function loadInitialMediaMode(): boolean {
  try {
    const saved = sessionStorage.getItem(MEDIA_MODE_SESSION_KEY);
    if (saved === '0') return false;
    if (saved === '1') return true;
  } catch {
    // Ignore storage error
  }
  return MEDIA_IMPORT_DEFAULT_ACTIVE;
}

interface MediaImportContextValue {
  isMediaImportMode: boolean;
  setMediaImportMode: (next: boolean) => void;
  toggleMediaImportMode: () => void;
  customImages: Record<string, string>;
  onImportMedia: (key: string, label: string, maxDimension?: number) => void;
  onResetMedia: (key: string, label: string) => void;
  onOpenImageManager: () => void;
}

const MediaImportContext = createContext<MediaImportContextValue | null>(null);

export const MediaImportProvider: React.FC<{
  children: React.ReactNode;
  customImages: Record<string, string>;
  onImportMedia: (key: string, label: string, maxDimension?: number) => void;
  onResetMedia: (key: string, label: string) => void;
  onOpenImageManager: () => void;
}> = ({ children, customImages, onImportMedia, onResetMedia, onOpenImageManager }) => {
  const [isMediaImportMode, setIsMediaImportMode] = useState<boolean>(() =>
    loadInitialMediaMode()
  );

  useEffect(() => {
    try {
      sessionStorage.setItem(MEDIA_MODE_SESSION_KEY, isMediaImportMode ? '1' : '0');
    } catch {
      // Ignore storage error
    }
  }, [isMediaImportMode]);

  const value = useMemo<MediaImportContextValue>(
    () => ({
      isMediaImportMode,
      setMediaImportMode: setIsMediaImportMode,
      toggleMediaImportMode: () => setIsMediaImportMode((prev) => !prev),
      customImages,
      onImportMedia,
      onResetMedia,
      onOpenImageManager,
    }),
    [isMediaImportMode, customImages, onImportMedia, onResetMedia, onOpenImageManager]
  );

  return (
    <MediaImportContext.Provider value={value}>
      {children}
    </MediaImportContext.Provider>
  );
};

export function useMediaImport(): MediaImportContextValue {
  const ctx = useContext(MediaImportContext);
  if (!ctx) {
    return {
      isMediaImportMode: false,
      setMediaImportMode: () => {},
      toggleMediaImportMode: () => {},
      customImages: {},
      onImportMedia: () => {},
      onResetMedia: () => {},
      onOpenImageManager: () => {},
    };
  }
  return ctx;
}

interface EditableIconProps {
  /** Unique storage key in customImages (IndexedDB) */
  iconKey: string;
  /** Human-readable Persian label shown in tooltips and toasts */
  label: string;
  /** Default Lucide icon or logo graphic */
  children: React.ReactNode;
  /** Media dimension spec kind ('icon' | 'logo') */
  specKind?: Extract<MediaKind, 'icon' | 'logo'>;
  /** Size classes for the rendered custom image */
  imgClassName?: string;
  /** Keep badge extra small (e.g. inside compact nav/category rows) */
  compact?: boolean;
  /** Disable overlay trigger when icon is rendered in ultra-tight repeated lists */
  disableOverlay?: boolean;
}

/**
 * Wraps any icon or brand logo so it can be replaced with an imported image (SVG/PNG/WebP).
 * Uses <span role="button"> instead of <button> so it is safe to nest inside buttons and links.
 */
export const EditableIcon: React.FC<EditableIconProps> = ({
  iconKey,
  label,
  children,
  specKind = 'icon',
  imgClassName = 'w-full h-full object-contain',
  compact = false,
  disableOverlay = false,
}) => {
  const { isMediaImportMode, customImages, onImportMedia, onResetMedia } = useMediaImport();
  const customSrc = customImages[iconKey];
  const spec = MEDIA_SPECS[specKind];

  const handleImport = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onImportMedia(iconKey, label, spec.maxDimension);
  };

  const handleReset = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onResetMedia(iconKey, label);
  };

  const handleKey = (handler: (e: React.SyntheticEvent) => void) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      handler(e);
    }
  };

  const renderedIcon = customSrc ? (
    <img
      src={customSrc}
      alt={label}
      className={imgClassName}
    />
  ) : (
    children
  );

  if (!isMediaImportMode || disableOverlay) {
    return <span className="inline-flex items-center justify-center w-full h-full">{renderedIcon}</span>;
  }

  return (
    <span className="relative inline-flex items-center justify-center w-full h-full group/iconedit">
      {renderedIcon}
      <span
        role="button"
        tabIndex={0}
        onClick={handleImport}
        onKeyDown={handleKey(handleImport)}
        title={`ایمپورت ${label} · ${spec.detail}`}
        aria-label={`ایمپورت ${label} (${spec.short})`}
        className={`absolute -top-1.5 -right-1.5 z-30 flex items-center justify-center rounded-md bg-violet-600 hover:bg-violet-500 text-white border border-white/90 dark:border-slate-900 shadow-xs cursor-pointer transition-transform hover:scale-110 active:scale-95 ${
          compact ? 'w-4 h-4' : 'w-[18px] h-[18px]'
        }`}
      >
        <ImagePlus className={compact ? 'w-2.5 h-2.5' : 'w-2.5 h-2.5'} strokeWidth={2.4} />
      </span>

      {customSrc && (
        <span
          role="button"
          tabIndex={0}
          onClick={handleReset}
          onKeyDown={handleKey(handleReset)}
          title={`بازگردانی ${label} به آیکون پیش‌فرض`}
          aria-label={`بازگردانی ${label}`}
          className={`absolute -bottom-1.5 -left-1.5 z-30 flex items-center justify-center rounded-md bg-rose-600 hover:bg-rose-500 text-white border border-white/90 dark:border-slate-900 shadow-xs cursor-pointer transition-transform hover:scale-110 ${
            compact ? 'w-3.5 h-3.5' : 'w-4 h-4'
          }`}
        >
          <RotateCcw className="w-2.5 h-2.5" strokeWidth={2.4} />
        </span>
      )}

      {!compact && (
        <span
          dir="ltr"
          className="pointer-events-none hidden group-hover/iconedit:flex absolute -bottom-6 left-1/2 -translate-x-1/2 z-40 px-1.5 py-0.5 rounded bg-slate-950/92 text-white text-[9px] font-bold whitespace-nowrap border border-white/15 shadow-md"
        >
          {spec.short}
        </span>
      )}
    </span>
  );
};

export const MediaImportModeBar: React.FC<{ liftForTray?: boolean }> = ({
  liftForTray = false,
}) => {
  const {
    isMediaImportMode,
    toggleMediaImportMode,
    onOpenImageManager,
    customImages,
  } = useMediaImport();
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const customCount = Object.keys(customImages).length;

  if (!isMediaImportMode) {
    return (
      <div
        className={`no-print fixed left-3.5 sm:left-5 z-40 transition-all duration-200 ${
          liftForTray ? 'bottom-[138px] sm:bottom-4' : 'bottom-[74px] sm:bottom-4'
        }`}
      >
        <button
          type="button"
          onClick={toggleMediaImportMode}
          aria-label="نمایش ابزار ایمپورت تصویر"
          className="w-9 h-9 sm:w-auto sm:h-9 sm:px-3 rounded-full bg-[#0F172A]/85 dark:bg-slate-800/90 hover:bg-[#2563EB] text-white border border-white/20 shadow-lg text-[11px] font-bold flex items-center justify-center gap-1.5 backdrop-blur-md transition-colors cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          <span className="hidden sm:inline">ابزار ایمپورت</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`no-print fixed left-3.5 sm:left-5 z-40 transition-all duration-200 ${
        liftForTray ? 'bottom-[138px] sm:bottom-3.5' : 'bottom-[74px] sm:bottom-3.5'
      }`}
    >
      {/* Mobile Compact Toggle Chip (expands on tap so it never crowds mobile screens) */}
      <div className="sm:hidden flex flex-col items-end gap-2">
        {mobileExpanded && (
          <div className="rounded-2xl bg-[#0F172A]/95 dark:bg-slate-900/95 backdrop-blur-md border border-blue-500/45 text-white shadow-2xl p-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMobileExpanded(false);
                onOpenImageManager();
              }}
              className="h-8 px-3 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-white text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>مدیریت و ابعاد</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileExpanded(false);
                toggleMediaImportMode();
              }}
              className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
              <span>پنهان</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          aria-expanded={mobileExpanded}
          aria-label="ابزار ایمپورت تصویر"
          className="w-9 h-9 rounded-full bg-[#0F172A]/90 dark:bg-slate-900/95 border border-blue-400/50 text-white shadow-lg flex items-center justify-center backdrop-blur-md active:scale-95 transition-transform cursor-pointer"
        >
          <Ruler className="w-4 h-4 text-sky-300" />
        </button>
      </div>

      {/* Desktop Full Bar */}
      <div className="hidden sm:flex rounded-2xl bg-[#0F172A]/94 dark:bg-slate-900/95 backdrop-blur-md border border-blue-500/45 text-white shadow-2xl px-3 py-2 items-center gap-2">
        <span className="flex w-7 h-7 rounded-xl bg-[#2563EB] items-center justify-center shrink-0">
          <Ruler className="w-3.5 h-3.5" />
        </span>
        <div className="hidden md:block leading-tight min-w-0 pl-1">
          <div className="text-[11px] font-extrabold whitespace-nowrap">
            حالت ایمپورت تصویر و آیکون فعال است
          </div>
          <div className="text-[10px] text-slate-300 whitespace-nowrap">
            روی همه تصاویر: «کپی پرامپت» و «ایمپورت» فعال است
            {customCount > 0 ? ` · ${customCount} سفارشی` : ''}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenImageManager}
          className="h-8 px-3 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-white text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
          <span>مدیریت همه و راهنمای ابعاد</span>
        </button>
        <button
          type="button"
          onClick={toggleMediaImportMode}
          title="پنهان کردن موقت دکمه‌های ایمپورت"
          className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors"
        >
          <EyeOff className="w-3.5 h-3.5 shrink-0" />
          <span>پنهان</span>
        </button>
      </div>
    </div>
  );
};
