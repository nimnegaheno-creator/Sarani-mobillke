import React, { useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Sparkles } from 'lucide-react';
import { useSiteContent } from './InlineTextEditor';
import { useMediaImport } from './MediaImportContext';
import { MEDIA_SPECS, MediaKind } from '../utils/mediaSpecs';
import { copyTextToClipboard } from '../utils/imagePrompts';

interface ImageQuickActionsProps {
  /** Fallback text if promptText is omitted */
  copyText: string;
  /** Full unified image-generation prompt (dimensions, scale, details, RTL-aware minimal style) */
  promptText?: string;
  /** Label shown in tooltips/aria-label/toast */
  itemLabel: string;
  /** Trigger native file picker to import/replace this image */
  onImport: () => void;
  /** Optional callback after successful clipboard copy */
  onCopied?: (text: string) => void;
  /** Kept for API compatibility — reset remains available inside ImageManagerModal */
  hasCustomImage?: boolean;
  onReset?: () => void;
  /** Visual placement inside a relative image container */
  positionClass?: string;
  /** Compact mode uses sleek icon-only chips (great for slim banners) */
  compact?: boolean;
  /** Recommended media dimension spec kind */
  specKind?: MediaKind;
  /** Kept for API compatibility */
  sizeHint?: string;
  /** Kept for API compatibility */
  showSizeHint?: boolean;
}

/**
 * Minimal unified overlay placed on every image across the site.
 * Exposes ONLY two clear actions:
 *   1. کپی پرامپت (copies full unified prompt with exact size, scale, RTL layout & minimal details)
 *   2. ایمپورت (opens file picker to import/replace the image)
 */
export const ImageQuickActions: React.FC<ImageQuickActionsProps> = ({
  copyText,
  promptText,
  itemLabel,
  onImport,
  onCopied,
  positionClass = 'bottom-2 left-2',
  compact = false,
  specKind = 'product',
}) => {
  const { isEditMode } = useSiteContent();
  const { isMediaImportMode } = useMediaImport();
  const [isPromptCopied, setIsPromptCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!isEditMode && !isMediaImportMode) {
    return null;
  }

  const spec = MEDIA_SPECS[specKind];
  const resolvedPrompt = (promptText ?? copyText).trim();

  const handleCopyPromptClick = async (e: React.SyntheticEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!resolvedPrompt) return;
    const ok = await copyTextToClipboard(resolvedPrompt);
    if (!ok) return;
    setIsPromptCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setIsPromptCopied(false), 1800);
    onCopied?.(`پرامپت ${itemLabel} (${spec.short})`);
  };

  const handleImportClick = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onImport();
  };

  const guardKey = (handler: (e: React.SyntheticEvent) => void) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      handler(e);
    }
  };

  return (
    <div
      className={`absolute z-30 flex items-center gap-1 sm:gap-1.5 max-w-[calc(100%-0.75rem)] ${positionClass}`}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <span
        role="button"
        tabIndex={0}
        onClick={(e) => {
          void handleCopyPromptClick(e);
        }}
        onKeyDown={guardKey((e) => {
          void handleCopyPromptClick(e);
        })}
        title={isPromptCopied ? 'پرامپت کپی شد!' : `کپی پرامپت کامل تصویر (${spec.detail})`}
        aria-label={isPromptCopied ? 'پرامپت کپی شد' : `کپی پرامپت ${itemLabel}`}
        className={`h-7 sm:h-7.5 rounded-lg backdrop-blur-md border shadow-xs transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer select-none ${
          compact ? 'w-7 sm:w-auto sm:px-2.5' : 'px-2 sm:px-2.5'
        } ${
          isPromptCopied
            ? 'bg-emerald-600/95 border-emerald-300/60 text-white'
            : 'bg-slate-950/80 hover:bg-indigo-600 border-white/25 text-white'
        }`}
      >
        {isPromptCopied ? (
          <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.25} />
        ) : (
          <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} />
        )}
        <span
          className={`text-[10.5px] sm:text-[11px] font-bold whitespace-nowrap ${
            compact ? 'hidden sm:inline' : 'inline'
          }`}
        >
          {isPromptCopied ? 'کپی شد' : 'کپی پرامپت'}
        </span>
      </span>

      <span
        role="button"
        tabIndex={0}
        onClick={handleImportClick}
        onKeyDown={guardKey(handleImportClick)}
        title={`ایمپورت تصویر ${itemLabel} (${spec.detail})`}
        aria-label={`ایمپورت تصویر ${itemLabel}`}
        className={`h-7 sm:h-7.5 rounded-lg bg-[#2563EB]/92 hover:bg-blue-500 backdrop-blur-md border border-blue-200/45 text-white shadow-xs transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer select-none ${
          compact ? 'w-7 sm:w-auto sm:px-2.5' : 'px-2 sm:px-2.5'
        }`}
      >
        <ImagePlus className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} />
        <span
          className={`text-[10.5px] sm:text-[11px] font-bold whitespace-nowrap ${
            compact ? 'hidden sm:inline' : 'inline'
          }`}
        >
          ایمپورت
        </span>
      </span>
    </div>
  );
};
