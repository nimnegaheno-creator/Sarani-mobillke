import React from 'react';
import { GitCompareArrows, Trash2, X } from 'lucide-react';
import { Product } from '../data/storeData';
import { toPersianDigits } from '../utils/formatters';

interface CompareTrayProps {
  items: Product[];
  onOpenModal: () => void;
  onRemoveItem: (product: Product) => void;
  onClearAll: () => void;
}

export const CompareTray: React.FC<CompareTrayProps> = ({
  items,
  onOpenModal,
  onRemoveItem,
  onClearAll,
}) => {
  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-[72px] sm:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-4xl no-print">
      <div className="bg-[#0D0F12]/95 dark:bg-[#15181F]/95 backdrop-blur-md text-[#F4F3EF] rounded-2xl border border-[#262B36] shadow-2xl px-3 py-2 sm:px-4 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full flex-1 min-w-0">
          <span className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-blue-400 shrink-0 pl-1">
            <GitCompareArrows className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">مقایسه ({toPersianDigits(items.length)}/۴)</span>
            <span className="hidden sm:inline">لیست مقایسه ({toPersianDigits(items.length)}/۴):</span>
          </span>

          {items.map((item) => (
            <div
              key={item.id}
              className="hidden sm:flex items-center gap-1.5 bg-white/8 border border-[#262B36] rounded-xl px-2.5 py-1 text-xs shrink-0 max-w-[175px]"
            >
              <span className="truncate font-medium">{item.title}</span>
              <button
                type="button"
                onClick={() => onRemoveItem(item)}
                aria-label={`حذف ${item.title} از مقایسه`}
                className="text-[#9CA3AF] hover:text-white shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onClearAll}
            aria-label="پاک کردن لیست مقایسه"
            className="h-8 w-8 sm:w-auto sm:h-9 sm:px-2.5 rounded-xl bg-white/8 hover:bg-white/15 text-[#F4F3EF]/85 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">پاک کردن</span>
          </button>

          <button
            type="button"
            onClick={onOpenModal}
            className="h-8 sm:h-9 px-3 sm:px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] sm:text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <GitCompareArrows className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="sm:hidden">
              {items.length >= 2 ? `مشاهده (${toPersianDigits(items.length)})` : 'مقایسه'}
            </span>
            <span className="hidden sm:inline">
              {items.length >= 2
                ? `مقایسه همزمان (${toPersianDigits(items.length)} کالا)`
                : 'افزودن مدل دوم و مقایسه'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
