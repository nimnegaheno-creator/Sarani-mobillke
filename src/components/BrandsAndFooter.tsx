import React from 'react';
import { Award, BarChart3, CheckCircle2, Clock, Instagram, Layers, MapPin, MessageCircle, Pencil, Phone, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { CATEGORIES, CategoryId, SHOWCASE_BRANDS } from '../data/storeData';
import { DEFAULT_STORE_SETTINGS, StoreSettings, buildWhatsAppUrl } from '../utils/storeSettings';
import { EditableText, useSiteContent } from './InlineTextEditor';
import { EditableIcon, useMediaImport } from './MediaImportContext';

interface BrandsAndFooterProps {
  settings?: StoreSettings;
  onSelectBrand: (brandName: string) => void;
  onSelectCategory: (catId: CategoryId) => void;
  onScrollToRepair: () => void;
  onOpenAbout: () => void;
  onOpenTracking: () => void;
  onOpenStoreManagement: () => void;
}

export const BrandsAndFooter: React.FC<BrandsAndFooterProps> = ({
  settings = DEFAULT_STORE_SETTINGS,
  onSelectBrand,
  onSelectCategory,
  onScrollToRepair,
  onOpenAbout,
  onOpenTracking,
  onOpenStoreManagement,
}) => {
  const { isEditMode, toggleEditMode } = useSiteContent();
  const { isMediaImportMode, toggleMediaImportMode, onOpenImageManager } = useMediaImport();

  return (
    <>
      {/* Mobile-Only Trust Benefits Strip (minimal unified style) */}
      <section className="sm:hidden pt-4 pb-2">
        <div className="max-w-[1280px] mx-auto px-3.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] px-3 py-3 flex items-center gap-2.5">
              <span className="w-8.5 h-8.5 rounded-xl bg-[#2563EB]/10 dark:bg-[#2563EB]/15 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
              </span>
              <span className="text-[11.5px] font-bold text-[#111318] dark:text-[#F4F3EF] leading-tight">
                ضمانت اصالت کالا
              </span>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] px-3 py-3 flex items-center gap-2.5">
              <span className="w-8.5 h-8.5 rounded-xl bg-[#1E6B52]/10 dark:bg-[#1E6B52]/20 text-[#1E6B52] dark:text-[#5FB596] flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" strokeWidth={1.75} />
              </span>
              <span className="text-[11.5px] font-bold text-[#111318] dark:text-[#F4F3EF] leading-tight">
                ارسال سریع
              </span>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] px-3 py-3 flex items-center gap-2.5">
              <span className="w-8.5 h-8.5 rounded-xl bg-[#EFE6D5] dark:bg-[#B07D4F]/20 text-[#B07D4F] dark:text-[#D4B483] flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" strokeWidth={1.75} />
              </span>
              <span className="text-[11.5px] font-bold text-[#111318] dark:text-[#F4F3EF] leading-tight">
                قاب و لوازم متنوع
              </span>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] px-3 py-3 flex items-center gap-2.5">
              <span className="w-8.5 h-8.5 rounded-xl bg-[#1E6B52]/10 dark:bg-[#1E6B52]/20 text-[#1E6B52] dark:text-[#5FB596] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
              </span>
              <span className="text-[11.5px] font-bold text-[#111318] dark:text-[#F4F3EF] leading-tight">
                کارکرده‌های تست‌شده
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Brands Strip */}
      <section className="py-5 sm:py-8">
        <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6">
          <div className="rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] px-5 py-4 sm:p-6 transition-colors">
            <div className="flex items-center justify-start sm:justify-between gap-7 overflow-x-auto no-scrollbar sm:flex-wrap sm:gap-y-3">
              {SHOWCASE_BRANDS.map((brand) => (
                <button
                  key={brand.name}
                  type="button"
                  dir="ltr"
                  onClick={() => onSelectBrand(brand.name)}
                  className="text-sm font-extrabold text-[#6E7785] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#EAB308] transition-colors tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {brand.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="mt-6 sm:mt-8 bg-white dark:bg-[#15181F] border-t border-[#E5E1D8] dark:border-[#262B36] transition-colors">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 pb-[calc(88px+env(safe-area-inset-bottom))] sm:pt-12 sm:pb-12">
          {/* Instagram & Map Quick Banner */}
          {(() => {
            const cleanHandle = (settings.instagramHandle || 'mobile_panatel').replace(/^@/, '');
            const igUrl = `https://instagram.com/${cleanHandle}`;
            return (
              <div className="mb-8 rounded-2xl bg-[#EFE6D5]/65 dark:bg-[#0D0F12] border border-[#D4B483]/50 dark:border-[#262B36] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#B07D4F] text-white flex items-center justify-center shrink-0">
                    <Instagram className="w-5 h-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <div className="text-xs sm:text-sm font-extrabold text-[#111318] dark:text-[#F4F3EF]">
                      <EditableText
                        id="footer.ig.title"
                        defaultValue="همراه ما در اینستاگرام و بازدید حضوری باشید"
                        label="تیتر بنر اینستاگرام"
                      />
                    </div>
                    <div className="text-xs sm:text-sm text-[#6E7785] dark:text-[#9CA3AF] mt-1 leading-relaxed">
                      <EditableText
                        id="footer.ig.subtitle"
                        defaultValue="تست صدای اسپیکرها، مدل‌های جدید قاب و گزارش روزانه فروشگاه دوطبقه"
                        label="زیرتیتر بنر اینستاگرام"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={igUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="h-10 px-4 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" strokeWidth={1.9} />
                    <span>@{cleanHandle}</span>
                  </a>
                  {settings.mapUrl ? (
                    <a
                      href={settings.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 px-3.5 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] hover:border-[#2563EB] text-[#111318] dark:text-[#F4F3EF] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                      <span>مسیریابی نقشه</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenAbout}
                      className="h-10 px-3.5 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] hover:border-[#2563EB] text-[#111318] dark:text-[#F4F3EF] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                      <span>آدرس و مسیریابی</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 pb-6 sm:pb-8 border-b border-[#E5E1D8] dark:border-[#262B36]">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[#EAB308] text-[#111318] flex items-center justify-center font-extrabold text-sm shrink-0">
                  <EditableIcon
                    iconKey="icon-brand-logo"
                    label="لوگوی اصلی فروشگاه"
                    specKind="logo"
                    imgClassName="w-full h-full object-contain rounded-xl"
                    compact
                  >
                    P
                  </EditableIcon>
                </span>
                <div className="leading-tight">
                  <div className="text-base font-extrabold text-[#111318] dark:text-[#F4F3EF]">
                    {settings.storeName}
                  </div>
                  <div dir="ltr" className="text-xs font-bold text-[#B07D4F] dark:text-[#D4B483] text-right">
                    {settings.englishBrand || 'PANATEL'}
                  </div>
                </div>
              </div>
              <div className="space-y-2.5 text-[14px] text-[#111318] dark:text-[#F4F3EF]/90 pt-1 leading-relaxed">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#B07D4F] dark:text-[#D4B483] shrink-0" />
                  <span>{settings.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#1E6B52] dark:text-[#5FB596] shrink-0" />
                  <span className="tabular-nums">
                    {settings.phoneMobile}
                    {settings.phoneLandline?.trim() ? ` · ${settings.phoneLandline}` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#6E7785] dark:text-[#9CA3AF] shrink-0" />
                  <span>{settings.workingHours}</span>
                </div>
                {(() => {
                  const waHref = buildWhatsAppUrl(
                    settings.whatsappNumber,
                    `سلام، از وب‌سایت ${settings.storeName} برای پشتیبانی و مشاوره پیام می‌دهم.`
                  );
                  return waHref ? (
                    <div className="pt-2">
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 px-4 rounded-xl bg-[#1E6B52] hover:bg-[#175541] text-white text-xs font-extrabold items-center gap-2 transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>پشتیبانی و سفارش سریع واتساپ</span>
                      </a>
                    </div>
                  ) : null;
                })()}
              </div>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-extrabold text-[#111318] dark:text-[#F4F3EF] mb-3">
                دسته‌بندی‌ها
              </h3>
              <ul className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.id)}
                      className="text-[14px] text-[#6E7785] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#EAB308] transition-colors text-right font-medium"
                    >
                      {cat.shortTitle}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="flex-1 p-3 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] flex flex-col items-center gap-1 text-center">
                  <span className="w-7 h-7 flex items-center justify-center">
                    <EditableIcon iconKey="icon-footer-badge1" label="آیکون نشان اعتماد اول">
                      <ShieldCheck className="w-5 h-5 text-[#2563EB] dark:text-blue-400" />
                    </EditableIcon>
                  </span>
                  <span className="text-[11px] font-bold text-[#111318] dark:text-[#F4F3EF]">
                    <EditableText id="footer.badge1" defaultValue="نماد اعتماد" label="نشان اعتماد اول" />
                  </span>
                </div>
                <div className="flex-1 p-3 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] flex flex-col items-center gap-1 text-center">
                  <span className="w-7 h-7 flex items-center justify-center">
                    <EditableIcon iconKey="icon-footer-badge2" label="آیکون نشان اعتماد دوم">
                      <Award className="w-5 h-5 text-[#B07D4F] dark:text-[#D4B483]" />
                    </EditableIcon>
                  </span>
                  <span className="text-[11px] font-bold text-[#111318] dark:text-[#F4F3EF]">
                    <EditableText id="footer.badge2" defaultValue="ضمانت اصالت" label="نشان اعتماد دوم" />
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onOpenTracking}
                  className="py-2.5 px-2 rounded-xl bg-[#2563EB]/10 dark:bg-[#2563EB]/15 hover:bg-[#2563EB]/20 text-xs font-bold text-[#2563EB] dark:text-blue-400 transition-colors"
                >
                  پیگیری سفارش
                </button>
                <button
                  type="button"
                  onClick={onOpenAbout}
                  className="py-2.5 px-2 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] hover:bg-[#EFE6D5] dark:hover:bg-[#1E222B] border border-[#E5E1D8] dark:border-[#262B36] text-xs font-bold text-[#111318] dark:text-[#F4F3EF] transition-colors"
                >
                  استعلام و تماس
                </button>
              </div>
              <button
                type="button"
                onClick={onScrollToRepair}
                className="w-full py-2.5 px-3 rounded-xl bg-[#EFE6D5] dark:bg-[#D4B483]/15 hover:bg-[#B07D4F] text-[#111318] dark:text-[#D4B483] hover:text-white border border-[#D4B483]/45 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <Wrench className="w-4 h-4" />
                <span>تعمیرات تخصصی موبایل</span>
              </button>
              <button
                type="button"
                onClick={toggleEditMode}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                  isEditMode
                    ? 'bg-[#1E6B52] hover:bg-[#175541] text-white'
                    : 'bg-[#F7F6F2] dark:bg-[#0D0F12] hover:bg-[#EFE6D5] dark:hover:bg-[#1E222B] text-[#111318] dark:text-[#F4F3EF] border border-[#E5E1D8] dark:border-[#262B36]'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{isEditMode ? 'اتمام ویرایش زنده متن‌ها' : 'ویرایش زنده متن‌ها'}</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={toggleMediaImportMode}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold transition-colors border ${
                    isMediaImportMode
                      ? 'bg-[#B07D4F] border-[#B07D4F] text-white'
                      : 'bg-[#F7F6F2] dark:bg-[#0D0F12] border-[#E5E1D8] dark:border-[#262B36] text-[#6E7785] dark:text-[#9CA3AF]'
                  }`}
                >
                  {isMediaImportMode ? 'ایمپورت آیکون فعال' : 'نمایش ابزار ایمپورت'}
                </button>
                <button
                  type="button"
                  onClick={onOpenImageManager}
                  className="py-2 px-2 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] hover:bg-[#EFE6D5] dark:hover:bg-[#1E222B] border border-[#E5E1D8] dark:border-[#262B36] text-[11px] font-bold text-[#111318] dark:text-[#F4F3EF] transition-colors"
                >
                  مدیریت تصاویر و ابعاد
                </button>
              </div>
              <button
                type="button"
                onClick={onOpenStoreManagement}
                className="w-full py-2.5 px-3 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-xs font-extrabold text-[#111318] transition-colors flex items-center justify-center gap-1.5"
              >
                <BarChart3 className="w-4 h-4 text-[#111318]" />
                <span>مدیریت فروشگاه و نمودار فروش</span>
              </button>
            </div>
          </div>

          <div className="pt-4 sm:pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[13px] text-[#6E7785] dark:text-[#9CA3AF] text-center sm:text-right">
            <EditableText
              id="footer.copyright"
              defaultValue={settings.footerCopyright}
              label="متن کپی‌رایت فوتر"
            />
            {settings.showDemoNotice && (
              <EditableText
                id="footer.demoNotice"
                defaultValue="قیمت‌ها جنبه نمایش دمو دارند"
                label="یادداشت دمو در فوتر"
              />
            )}
          </div>
        </div>
      </footer>
    </>
  );
};
