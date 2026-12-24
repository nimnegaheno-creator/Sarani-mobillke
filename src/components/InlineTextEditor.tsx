import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Pencil, RotateCcw, Trash2, X } from 'lucide-react';
import { toPersianDigits } from '../utils/formatters';

const CONTENT_STORAGE_KEY = 'panatel_inline_content_v1';

interface SiteContentContextValue {
  overrides: Record<string, string>;
  editedCount: number;
  isEditMode: boolean;
  setEditMode: (next: boolean) => void;
  toggleEditMode: () => void;
  getText: (key: string, fallback: string) => string;
  setText: (key: string, value: string, fallback?: string) => void;
  resetText: (key: string) => void;
  resetAllTexts: () => void;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

function loadOverrides(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string') clean[k] = v;
    }
    return clean;
  } catch {
    return {};
  }
}

const EDIT_MODE_SESSION_KEY = 'panatel_edit_mode_v1';

function loadSessionEditMode(): boolean {
  try {
    return sessionStorage.getItem(EDIT_MODE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export const SiteContentProvider: React.FC<{
  children: React.ReactNode;
  onNotify?: (message: string) => void;
}> = ({ children, onNotify }) => {
  const [overrides, setOverrides] = useState<Record<string, string>>(() => loadOverrides());
  const [isEditMode, setIsEditMode] = useState<boolean>(() => loadSessionEditMode());

  useEffect(() => {
    try {
      localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      // Ignore storage quota errors
    }
  }, [overrides]);

  useEffect(() => {
    try {
      if (isEditMode) {
        sessionStorage.setItem(EDIT_MODE_SESSION_KEY, '1');
      } else {
        sessionStorage.removeItem(EDIT_MODE_SESSION_KEY);
      }
    } catch {
      // Ignore sessionStorage errors
    }
  }, [isEditMode]);

  const value = useMemo<SiteContentContextValue>(
    () => ({
      overrides,
      editedCount: Object.keys(overrides).length,
      isEditMode,
      setEditMode: setIsEditMode,
      toggleEditMode: () => setIsEditMode((prev) => !prev),
      getText: (key, fallback) =>
        Object.prototype.hasOwnProperty.call(overrides, key) ? overrides[key] : fallback,
      setText: (key, nextValue, fallback) => {
        setOverrides((prev) => {
          const next = { ...prev };
          if (fallback !== undefined && nextValue === fallback) {
            delete next[key];
          } else {
            next[key] = nextValue;
          }
          return next;
        });
        onNotify?.(nextValue === '' ? 'متن حذف شد' : 'متن با موفقیت ذخیره شد');
      },
      resetText: (key) => {
        setOverrides((prev) => {
          if (!Object.prototype.hasOwnProperty.call(prev, key)) return prev;
          const next = { ...prev };
          delete next[key];
          return next;
        });
        onNotify?.('متن به حالت پیش‌فرض بازگشت');
      },
      resetAllTexts: () => {
        setOverrides({});
        onNotify?.('تمام متن‌ها به حالت پیش‌فرض بازگردانده شدند');
      },
    }),
    [overrides, isEditMode, onNotify]
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    return {
      overrides: {},
      editedCount: 0,
      isEditMode: false,
      setEditMode: () => {},
      toggleEditMode: () => {},
      getText: (_key, fallback) => fallback,
      setText: () => {},
      resetText: () => {},
      resetAllTexts: () => {},
    };
  }
  return ctx;
}

interface EditableTextProps {
  /** Unique storage key for this piece of copy */
  id: string;
  /** Default text displayed when not customized */
  defaultValue: string;
  /** Use textarea when editing longer paragraphs */
  multiline?: boolean;
  /** Optional className applied to the rendered text span */
  className?: string;
  /** Render inline inside buttons/headings cleanly */
  inline?: boolean;
  /** Optional aria-label / tooltip describing the block */
  label?: string;
  /** Light pencil button tone for dark backgrounds */
  tone?: 'auto' | 'light';
}

export const EditableText: React.FC<EditableTextProps> = ({
  id,
  defaultValue,
  multiline = false,
  className = '',
  inline = true,
  label,
  tone = 'auto',
}) => {
  const { isEditMode, getText, setText, resetText, overrides } = useSiteContent();
  const currentValue = getText(id, defaultValue);
  const isCustomized = Object.prototype.hasOwnProperty.call(overrides, id);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(currentValue);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft(currentValue);
  }, [currentValue]);

  useEffect(() => {
    if (!isEditMode && editing) {
      setEditing(false);
    }
  }, [isEditMode, editing]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const handleOpenEdit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    setDraft(currentValue);
    setEditing(true);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setText(id, '', defaultValue);
    setDraft('');
    setEditing(false);
  };

  const handleSave = (e?: React.MouseEvent | React.FormEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    const trimmed = draft.trim();
    setText(id, trimmed, defaultValue);
    setEditing(false);
  };

  const handleCancel = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    setDraft(currentValue);
    setEditing(false);
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    resetText(id);
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      handleCancel();
    } else if (e.key === 'Enter' && (!multiline || e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSave();
    }
  };

  const isDeleted = isCustomized && currentValue === '';

  if (!isEditMode) {
    if (isDeleted) return null;
    return <span className={className}>{currentValue}</span>;
  }

  if (editing) {
    return (
      <span
        className="inline-flex flex-col gap-1.5 w-full max-w-md z-30 relative bg-white dark:bg-slate-900 text-[#0F172A] dark:text-white p-2 rounded-xl border-2 border-[#2563EB] shadow-lg my-0.5 align-middle font-normal text-right"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={3}
            className="w-full min-w-[200px] p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB] resize-y"
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full min-w-[160px] h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
          />
        )}
        <span className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleSave}
              className="h-7 px-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-[11px] font-bold inline-flex items-center gap-1"
            >
              <Check className="w-3 h-3" />
              <span>ذخیره</span>
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="h-7 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold inline-flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>لغو</span>
            </button>
          </span>
          <span className="flex items-center gap-1">
            {!isDeleted && (
              <button
                type="button"
                onClick={handleDelete}
                title="حذف و پنهان کردن این متن"
                className="h-7 px-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-[10px] font-bold inline-flex items-center gap-1 hover:bg-rose-100 dark:hover:bg-rose-900/60"
              >
                <Trash2 className="w-3 h-3" />
                <span>حذف</span>
              </button>
            )}
            {isCustomized && (
              <button
                type="button"
                onClick={handleReset}
                title="بازگردانی به متن پیش‌فرض"
                className="h-7 px-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-[10px] font-bold inline-flex items-center gap-1 hover:bg-amber-100"
              >
                <RotateCcw className="w-3 h-3" />
                <span>پیش‌فرض</span>
              </button>
            )}
          </span>
        </span>
      </span>
    );
  }

  const pencilClass =
    tone === 'light'
      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200/80'
      : 'bg-[#2563EB] hover:bg-blue-700 text-white border-white/80 dark:border-slate-900';

  if (isDeleted) {
    return (
      <span
        className={`${
          inline ? 'inline-flex' : 'flex'
        } items-center gap-1 rounded-md outline-1 outline-dashed outline-rose-400/80 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-300 align-middle`}
      >
        <span>متن حذف‌شده</span>
        <button
          type="button"
          onClick={handleReset}
          title="بازگردانی این متن"
          aria-label={`بازگردانی متن ${label ?? defaultValue}`}
          className="w-4.5 h-4.5 rounded-sm bg-amber-500 hover:bg-amber-600 text-white inline-flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
        >
          <RotateCcw className="w-2.5 h-2.5" strokeWidth={2.4} />
        </button>
        <button
          type="button"
          onClick={handleOpenEdit}
          title={`نوشتن متن جدید${label ? `: ${label}` : ''}`}
          aria-label={`نوشتن متن جدید برای ${label ?? defaultValue}`}
          className={`w-4.5 h-4.5 rounded-sm border inline-flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${pencilClass}`}
        >
          <Pencil className="w-2.5 h-2.5" strokeWidth={2.4} />
        </button>
      </span>
    );
  }

  return (
    <span
      className={`${
        inline ? 'inline-flex' : 'flex'
      } items-center gap-1 max-w-full rounded-md outline-1 outline-dashed ${
        isCustomized
          ? 'outline-amber-500/80 bg-amber-500/5'
          : 'outline-[#2563EB]/45 hover:outline-[#2563EB]'
      } px-0.5 transition-colors`}
    >
      <span className={className}>{currentValue}</span>
      <button
        type="button"
        onClick={handleOpenEdit}
        title={`ویرایش متن${label ? `: ${label}` : ''}`}
        aria-label={`ویرایش متن ${label ?? currentValue}`}
        className={`w-5 h-5 rounded-md border shadow-xs shrink-0 inline-flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer ${pencilClass}`}
      >
        <Pencil className="w-2.5 h-2.5" strokeWidth={2.4} />
      </button>
    </span>
  );
};

export const InlineEditModeBar: React.FC = () => {
  const { isEditMode, setEditMode, editedCount, resetAllTexts } = useSiteContent();

  if (!isEditMode) return null;

  return (
    <div className="no-print fixed bottom-[72px] sm:bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-xl">
      <div className="rounded-2xl bg-[#0F172A]/95 dark:bg-slate-800/95 backdrop-blur-md border border-blue-500/50 text-white shadow-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#2563EB] flex items-center justify-center shrink-0">
            <Pencil className="w-4 h-4" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="text-xs font-extrabold truncate">
              حالت ویرایش زنده متن‌ها فعال است
            </div>
            <div className="text-[10px] text-slate-300 mt-0.5 truncate">
              روی آیکون مداد کنار هر متن بزنید تا تغییر دهید
              {editedCount > 0 ? ` · ${toPersianDigits(editedCount)} تغییر ذخیره شده` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {editedCount > 0 && (
            <button
              type="button"
              onClick={resetAllTexts}
              title="بازگردانی همه متن‌ها به حالت پیش‌فرض"
              className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-rose-600 text-slate-100 text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">بازگردانی</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className="h-8 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold flex items-center gap-1 transition-colors whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" />
            <span>اتمام ویرایش</span>
          </button>
        </div>
      </div>
    </div>
  );
};
