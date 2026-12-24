import React from 'react';
import {
  BatteryCharging,
  Headphones,
  ShieldCheck,
  Smartphone,
  Speaker,
  Video,
  Watch,
  Wrench,
} from 'lucide-react';
import { CatalogFilterCategory, CategoryId } from '../data/storeData';

interface QuickCategoryStripProps {
  activeCategory: CatalogFilterCategory;
  onSelectCategory: (catId: CategoryId) => void;
  onScrollToRepair: () => void;
}

interface QuickStripItem {
  id: string;
  label: string;
  hint: string;
  catId?: CategoryId;
  action?: 'repair';
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
  accentClass: string;
}

const STRIP_ITEMS: QuickStripItem[] = [
  {
    id: 'speakers',
    label: 'اسپیکر و پارتی‌باکس',
    hint: 'صوتی و LEDدار',
    catId: 'speakers-audio',
    icon: Speaker,
    accentClass: 'bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#1D4ED8]/20 dark:text-[#60A5FA]',
  },
  {
    id: 'cases',
    label: 'قاب و محافظ',
    hint: 'سیلیکونی و مگ‌سیف',
    catId: 'cases-protectors',
    icon: ShieldCheck,
    accentClass: 'bg-[#B07D4F]/12 text-[#B07D4F] dark:bg-[#B07D4F]/22 dark:text-[#D4B483]',
  },
  {
    id: 'chargers',
    label: 'شارژر و کابل',
    hint: 'فست شارژ اصل',
    catId: 'chargers-cables',
    icon: BatteryCharging,
    accentClass: 'bg-[#1E6B52]/10 text-[#1E6B52] dark:bg-[#1E6B52]/22 dark:text-[#6EE7B7]',
  },
  {
    id: 'headphones',
    label: 'هدفون و هندزفری',
    hint: 'روگوشی و ایرپاد',
    catId: 'headphones-handsfree',
    icon: Headphones,
    accentClass: 'bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#1D4ED8]/20 dark:text-[#60A5FA]',
  },
  {
    id: 'watch',
    label: 'بند ساعت هوشمند',
    hint: 'فلزی و سیلیکونی',
    catId: 'smartwatch-straps',
    icon: Watch,
    accentClass: 'bg-[#B07D4F]/12 text-[#B07D4F] dark:bg-[#B07D4F]/22 dark:text-[#D4B483]',
  },
  {
    id: 'content',
    label: 'تولید محتوا و رینگ‌لایت',
    hint: 'سه‌پایه و هولدر',
    catId: 'content-holders',
    icon: Video,
    accentClass: 'bg-[#EFE6D5] text-[#111318] dark:bg-[#D4B483]/18 dark:text-[#EFE6D5]',
  },
  {
    id: 'phones',
    label: 'گوشی موبایل',
    hint: 'آیفون و اندروید',
    catId: 'phones-tablets',
    icon: Smartphone,
    accentClass: 'bg-[#EFE6D5] text-[#111318] dark:bg-[#D4B483]/18 dark:text-[#EFE6D5]',
  },
  {
    id: 'repair',
    label: 'تعمیرات تخصصی',
    hint: 'ثبت درخواست و پیگیری',
    action: 'repair',
    icon: Wrench,
    accentClass: 'bg-[#EAB308]/20 text-[#111318] dark:bg-[#EAB308]/22 dark:text-[#EAB308]',
  },
];

export const QuickCategoryStrip: React.FC<QuickCategoryStripProps> = ({
  activeCategory,
  onSelectCategory,
  onScrollToRepair,
}) => {
  return (
    <section aria-label="دسترسی سریع دسته‌بندی‌ها" className="py-3 sm:py-5">
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6">
        <div className="flex overflow-x-auto no-scrollbar gap-2.5 pb-1 lg:grid lg:grid-cols-8 lg:gap-3 lg:overflow-visible">
          {STRIP_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.catId ? activeCategory === item.catId : false;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.action === 'repair') {
                    onScrollToRepair();
                  } else if (item.catId) {
                    onSelectCategory(item.catId);
                  }
                }}
                className={`group shrink-0 w-[132px] sm:w-[144px] lg:w-auto p-3 rounded-2xl border text-right lg:text-center flex flex-col items-start lg:items-center gap-2 transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#EAB308] border-[#EAB308] text-[#111318] shadow-xs'
                    : 'bg-white dark:bg-[#15181F] border-[#E5E1D8] dark:border-[#262B36] text-[#111318] dark:text-[#F4F3EF] hover:border-[#B07D4F] dark:hover:border-[#D4B483]'
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    isActive ? 'bg-[#111318]/12 text-[#111318]' : item.accentClass
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={1.85} />
                </span>
                <div className="min-w-0 w-full">
                  <div className="text-xs font-extrabold leading-snug line-clamp-1">
                    {item.label}
                  </div>
                  <div
                    className={`text-[10.5px] mt-0.5 line-clamp-1 ${
                      isActive ? 'text-[#111318]/80 font-semibold' : 'text-[#6E7785] dark:text-[#9CA3AF]'
                    }`}
                  >
                    {item.hint}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
