import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { MediaKind } from '../utils/mediaSpecs';

/**
 * Master switch for inline image/icon import & English name copy tools.
 * Disabled permanently so the storefront remains clean for customers.
 */
export const MEDIA_IMPORT_DEFAULT_ACTIVE = false;

const MEDIA_MODE_SESSION_KEY = 'panatel_media_import_mode_v1';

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

const noop = () => {};

export const MediaImportProvider: React.FC<{
  children: React.ReactNode;
  customImages: Record<string, string>;
  onImportMedia: (key: string, label: string, maxDimension?: number) => void;
  onResetMedia: (key: string, label: string) => void;
  onOpenImageManager: () => void;
}> = ({ children, customImages, onImportMedia, onResetMedia, onOpenImageManager }) => {
  useEffect(() => {
    try {
      sessionStorage.removeItem(MEDIA_MODE_SESSION_KEY);
    } catch {
      // Ignore storage error
    }
  }, []);

  const value = useMemo<MediaImportContextValue>(
    () => ({
      isMediaImportMode: false,
      setMediaImportMode: noop,
      toggleMediaImportMode: noop,
      customImages,
      onImportMedia,
      onResetMedia,
      onOpenImageManager,
    }),
    [customImages, onImportMedia, onResetMedia, onOpenImageManager]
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
      setMediaImportMode: noop,
      toggleMediaImportMode: noop,
      customImages: {},
      onImportMedia: noop,
      onResetMedia: noop,
      onOpenImageManager: noop,
    };
  }
  return ctx;
}

interface EditableIconProps {
  /** Unique storage key in customImages (IndexedDB) */
  iconKey: string;
  /** Human-readable Persian label */
  label: string;
  /** Default Lucide icon or logo graphic */
  children: React.ReactNode;
  /** Media dimension spec kind ('icon' | 'logo') */
  specKind?: Extract<MediaKind, 'icon' | 'logo'>;
  /** Size classes for the rendered custom image */
  imgClassName?: string;
  /** Kept for API compatibility */
  compact?: boolean;
  /** Kept for API compatibility */
  disableOverlay?: boolean;
}

/**
 * Renders the icon or logo cleanly without any inline import/edit overlays.
 */
export const EditableIcon: React.FC<EditableIconProps> = ({
  iconKey,
  label,
  children,
  imgClassName = 'w-full h-full object-contain',
}) => {
  const { customImages } = useMediaImport();
  const customSrc = customImages[iconKey];

  return (
    <span className="inline-flex items-center justify-center w-full h-full">
      {customSrc ? (
        <img src={customSrc} alt={label} className={imgClassName} />
      ) : (
        children
      )}
    </span>
  );
};

export const MediaImportModeBar: React.FC<{ liftForTray?: boolean }> = () => null;

