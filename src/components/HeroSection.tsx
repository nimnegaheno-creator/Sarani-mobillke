import React from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Smartphone,
  Truck,
  Volume2,
  Wrench,
} from 'lucide-react';
import { CategoryId } from '../data/storeData';
import { EditableText } from './InlineTextEditor';
import { EditableIcon } from './MediaImportContext';

interface HeroSectionProps {
  customImages: Record<string, string>;
  onExploreProducts: () => void;
  onExploreUsed: () => void;
  onExploreRepair?: () => void;
  onSelectCategory: (catId: CategoryId) => void;
  onImportImage: (key: string, label: string, maxDimension?: number) => void;
  onCopyName: (text: string) => void;
  onResetImage: (key: string, label: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreProducts,
  onExploreUsed,
  onExploreRepair,
  onSelectCategory,
}) => {
  const handleRepairClick = () => {
    if (onExploreRepair) {
      onExploreRepair();
      return;
    }
    const el = document.getElementById('mobile-repair-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const mobileShortcuts = [
    {
      id: 'products',
      label: 'محصولات',
      onClick: onExploreProducts,
      iconBg: 'bg-[#EAB308]/18 text-[#111318] dark:bg-[#EAB308]/20 dark:text-[#EAB308]',
      icon: <Smartphone className="w-[18px] h-[18px]" strokeWidth={1.75} />,
    },
    {
      id: 'used',
      label: 'کارکرده',
      onClick: onExploreUsed,
      iconBg: 'bg-[#1E6B52]/12 text-[#1E6B52] dark:bg-[#1E6B52]/25 dark:text-[#6EE7B7]',
      icon: <BadgeCheck className="w-[18px] h-[18px]" strokeWidth={1.75} />,
    },
    {
      id: 'repair',
      label: 'تعمیرات',
      onClick: handleRepairClick,
      iconBg: 'bg-[#EFE6D5] text-[#B07D4F] dark:bg-[#B07D4F]/20 dark:text-[#D4B483]',
      icon: <Wrench className="w-[18px] h-[18px]" strokeWidth={1.75} />,
    },
    {
      id: 'speakers',
      label: 'اسپیکرها',
      onClick: () => onSelectCategory('speakers-audio'),
      iconBg: 'bg-[#2563EB]/10 text-[#1D4ED8] dark:bg-[#2563EB]/20 dark:text-blue-400',
      icon: <Volume2 className="w-[18px] h-[18px]" strokeWidth={1.75} />,
    },
  ];

  return (
    <section id="top" className="pt-3 pb-2 sm:pt-5 sm:pb-6">
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 space-y-4 sm:space-y-5">
        {/* Minimal Unified Mobile Category Shortcut Cards */}
        <div className="grid grid-cols-4 gap-2.5 sm:hidden">
          {mobileShortcuts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="group shortcut-tile-float rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] py-3 px-1.5 flex flex-col items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] cursor-pointer"
            >
              <span className={`w-9 h-9 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0 transition-colors duration-200 group-active:bg-[#EAB308] group-active:text-[#111318]`}>
                {item.icon}
              </span>
              <span className="text-[11.5px] font-bold text-[#111318] dark:text-[#F4F3EF] whitespace-nowrap leading-none">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* Desktop & Tablet Minimal Benefits Strip */}
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-float-lift h-full rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] px-4 py-4 flex items-center gap-3.5">
            <span className="w-9.5 h-9.5 rounded-xl bg-[#2563EB]/10 dark:bg-[#2563EB]/20 text-[#1D4ED8] dark:text-blue-400 flex items-center justify-center shrink-0">
              <EditableIcon iconKey="icon-trust-1" label="آیکون ضمانت اصالت کالا">
                <ShieldCheck className="w-[18px] h-[18px]" strokeWidth={1.75} />
              </EditableIcon>
            </span>
            <span className="text-sm font-bold text-[#111318] dark:text-[#F4F3EF] leading-snug">
              <EditableText id="trust.1" defaultValue="ضمانت اصالت کالا" />
            </span>
          </div>

          <div className="card-float-lift h-full rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] px-4 py-4 flex items-center gap-3.5">
            <span className="w-9.5 h-9.5 rounded-xl bg-[#1E6B52]/12 dark:bg-[#1E6B52]/25 text-[#1E6B52] dark:text-[#6EE7B7] flex items-center justify-center shrink-0">
              <EditableIcon iconKey="icon-trust-2" label="آیکون ارسال سریع">
                <Truck className="w-[18px] h-[18px]" strokeWidth={1.75} />
              </EditableIcon>
            </span>
            <span className="text-sm font-bold text-[#111318] dark:text-[#F4F3EF] leading-snug">
              <EditableText id="trust.2" defaultValue="ارسال سریع" />
            </span>
          </div>

          <div className="card-float-lift h-full rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] px-4 py-4 flex items-center gap-3.5">
            <span className="w-9.5 h-9.5 rounded-xl bg-[#B07D4F]/14 dark:bg-[#B07D4F]/22 text-[#B07D4F] dark:text-[#D4B483] flex items-center justify-center shrink-0">
              <EditableIcon iconKey="icon-trust-3" label="آیکون قاب و لوازم متنوع">
                <Layers className="w-[18px] h-[18px]" strokeWidth={1.75} />
              </EditableIcon>
            </span>
            <span className="text-sm font-bold text-[#111318] dark:text-[#F4F3EF] leading-snug">
              <EditableText id="trust.3" defaultValue="قاب و لوازم متنوع" />
            </span>
          </div>

          <div className="card-float-lift h-full rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] px-4 py-4 flex items-center gap-3.5">
            <span className="w-9.5 h-9.5 rounded-xl bg-[#EFE6D5] dark:bg-[#D4B483]/18 text-[#111318] dark:text-[#D4B483] flex items-center justify-center shrink-0">
              <EditableIcon iconKey="icon-trust-4" label="آیکون کارکرده‌های تست‌شده">
                <CheckCircle2 className="w-[18px] h-[18px]" strokeWidth={1.75} />
              </EditableIcon>
            </span>
            <span className="text-sm font-bold text-[#111318] dark:text-[#F4F3EF] leading-snug">
              <EditableText id="trust.4" defaultValue="کارکرده‌های تست‌شده" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
