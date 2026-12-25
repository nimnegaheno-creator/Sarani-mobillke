import React from 'react';
import { MediaKind } from '../utils/mediaSpecs';

interface ImageQuickActionsProps {
  /** Fallback text if promptText is omitted */
  copyText: string;
  /** Full unified image-generation prompt */
  promptText?: string;
  /** Label shown in tooltips/aria-label/toast */
  itemLabel: string;
  /** Trigger native file picker to import/replace this image */
  onImport: () => void;
  /** Optional callback after successful clipboard copy */
  onCopied?: (text: string) => void;
  /** Kept for API compatibility */
  hasCustomImage?: boolean;
  onReset?: () => void;
  /** Visual placement inside a relative image container */
  positionClass?: string;
  /** Compact mode */
  compact?: boolean;
  /** Recommended media dimension spec kind */
  specKind?: MediaKind;
  /** Kept for API compatibility */
  sizeHint?: string;
  /** Kept for API compatibility */
  showSizeHint?: boolean;
}

/**
 * Disabled permanently so no image import or prompt-copy buttons appear on the storefront.
 */
export const ImageQuickActions: React.FC<ImageQuickActionsProps> = () => null;

