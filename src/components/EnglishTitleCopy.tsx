import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface EnglishTitleCopyProps {
  englishTitle: string;
  onCopied?: (englishTitle: string) => void;
  variant?: 'card' | 'dark-card' | 'modal' | 'manager';
  showCopyLabel?: boolean;
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below if clipboard API is blocked in iframe
    }
  }

  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      textarea.style.pointerEvents = 'none';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }

  return false;
}

export const EnglishTitleCopy: React.FC<EnglishTitleCopyProps> = ({
  englishTitle,
  onCopied,
  variant = 'card',
  showCopyLabel = false,
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const ok = await copyTextSafe(englishTitle);
    if (!ok) return;

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);

    onCopied?.(englishTitle);
  };

  const textClass =
    variant === 'dark-card'
      ? 'text-[11px] font-medium text-slate-300/90 truncate'
      : variant === 'modal'
      ? 'text-xs font-semibold text-slate-500 dark:text-slate-400 break-words'
      : 'text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate';

  const buttonBaseClass =
    variant === 'dark-card'
      ? copied
        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
        : 'bg-white/10 hover:bg-[#2563EB] border-white/15 hover:border-[#2563EB] text-slate-200 hover:text-white'
      : copied
      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-600 dark:text-emerald-400'
      : 'bg-slate-100/90 dark:bg-slate-800 hover:bg-[#2563EB] dark:hover:bg-[#2563EB] border-slate-200/80 dark:border-slate-700 hover:border-[#2563EB] text-slate-500 dark:text-slate-300 hover:text-white';

  return (
    <div
      dir="ltr"
      className="flex items-center justify-between gap-1.5 min-w-0 pt-0.5"
    >
      <span className={textClass} title={englishTitle}>
        {englishTitle}
      </span>

      <button
        type="button"
        onClick={handleCopy}
        title={copied ? 'کپی شد!' : `کپی نام انگلیسی: ${englishTitle}`}
        aria-label={copied ? 'کپی شد' : `کپی نام انگلیسی ${englishTitle}`}
        className={`shrink-0 border transition-colors flex items-center justify-center gap-1 ${
          showCopyLabel ? 'h-7 px-2.5 rounded-lg text-[11px] font-bold' : 'w-6 h-6 rounded-md'
        } ${buttonBaseClass}`}
      >
        {copied ? (
          <Check className="w-3 h-3" strokeWidth={2.25} />
        ) : (
          <Copy className="w-3 h-3" strokeWidth={1.85} />
        )}
        {showCopyLabel && (
          <span dir="rtl">{copied ? 'کپی شد' : 'کپی'}</span>
        )}
      </button>
    </div>
  );
};
