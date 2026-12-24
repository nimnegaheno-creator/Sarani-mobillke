import React, { useMemo, useState } from 'react';
import {
  BatteryCharging,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Cpu,
  Layers,
  MapPin,
  MessageCircle,
  Printer,
  Search,
  Settings2,
  ShieldCheck,
  Smartphone,
  Truck,
  Volume2,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  REPAIR_BRANDS,
  REPAIR_SERVICES,
  REPAIR_STATUS_STEPS,
  REPAIR_TIERS,
  RepairBrandId,
  RepairDeliveryMethod,
  RepairDeviceTier,
  RepairService,
  RepairTicket,
  estimateRepairCost,
} from '../data/repairData';
import { formatToman, toPersianDigits } from '../utils/formatters';
import { normalizeEnglishDigits } from '../utils/productOverrides';
import { buildWhatsAppUrl } from '../utils/storeSettings';
import { EditableText } from './InlineTextEditor';
import { EditableIcon } from './MediaImportContext';

type RepairTab = 'services' | 'booking' | 'tracking';

interface MobileRepairSectionProps {
  tickets: RepairTicket[];
  onCreateTicket: (
    payload: Omit<RepairTicket, 'id' | 'trackingCode' | 'statusStep' | 'createdAt'>
  ) => RepairTicket;
  onCopiedCode?: (code: string) => void;
  onPrintTicket?: (ticket: RepairTicket) => void;
  whatsappNumber?: string;
}

const ServiceIcon: React.FC<{
  name: RepairService['iconName'];
  className?: string;
}> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'smartphone':
      return <Smartphone className={className} strokeWidth={1.75} />;
    case 'battery':
      return <BatteryCharging className={className} strokeWidth={1.75} />;
    case 'zap':
      return <Zap className={className} strokeWidth={1.75} />;
    case 'layers':
      return <Layers className={className} strokeWidth={1.75} />;
    case 'cpu':
      return <Cpu className={className} strokeWidth={1.75} />;
    case 'volume':
      return <Volume2 className={className} strokeWidth={1.75} />;
    case 'shield':
      return <ShieldCheck className={className} strokeWidth={1.75} />;
    case 'settings':
      return <Settings2 className={className} strokeWidth={1.75} />;
  }
};

export const MobileRepairSection: React.FC<MobileRepairSectionProps> = ({
  tickets,
  onCreateTicket,
  onCopiedCode,
  onPrintTicket,
  whatsappNumber,
}) => {
  const [activeTab, setActiveTab] = useState<RepairTab>('services');

  // Shared estimator & booking selection state
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    REPAIR_SERVICES[0].id
  );
  const [selectedBrandId, setSelectedBrandId] = useState<RepairBrandId>('apple');
  const [selectedTier, setSelectedTier] = useState<RepairDeviceTier>('flagship');

  // Booking form fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [deliveryMethod, setDeliveryMethod] =
    useState<RepairDeliveryMethod>('in-store');
  const [note, setNote] = useState('');
  const [createdTicket, setCreatedTicket] = useState<RepairTicket | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Tracking lookup
  const [trackingQuery, setTrackingQuery] = useState('');

  const selectedService = useMemo(
    () =>
      REPAIR_SERVICES.find((s) => s.id === selectedServiceId) ??
      REPAIR_SERVICES[0],
    [selectedServiceId]
  );

  const selectedBrand = useMemo(
    () =>
      REPAIR_BRANDS.find((b) => b.id === selectedBrandId) ?? REPAIR_BRANDS[0],
    [selectedBrandId]
  );

  const estimate = useMemo(
    () => estimateRepairCost(selectedService, selectedBrandId, selectedTier),
    [selectedService, selectedBrandId, selectedTier]
  );

  const matchedTicket = useMemo(() => {
    const raw = normalizeEnglishDigits(trackingQuery).trim().toUpperCase();
    if (!raw) return null;
    return (
      tickets.find((t) => {
        const code = normalizeEnglishDigits(t.trackingCode).toUpperCase();
        const phoneClean = normalizeEnglishDigits(t.phone);
        return code === raw || phoneClean === raw || code.endsWith(raw);
      }) ?? null
    );
  }, [trackingQuery, tickets]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Ignore clipboard permission errors
    }
    setCopiedId(code);
    onCopiedCode?.(code);
    setTimeout(() => {
      setCopiedId((prev) => (prev === code ? null : prev));
    }, 1800);
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanPhone = normalizeEnglishDigits(phone).trim();
    const cleanModel = deviceModel.trim();
    if (!cleanName || !cleanPhone || !cleanModel) return;

    const ticket = onCreateTicket({
      customerName: cleanName,
      phone: cleanPhone,
      brandId: selectedBrandId,
      brandLabel: selectedBrand.label,
      deviceModel: cleanModel,
      serviceId: selectedService.id,
      serviceTitle: selectedService.title,
      deliveryMethod,
      estimatedMinPrice: estimate.min,
      estimatedMaxPrice: estimate.max,
      note: note.trim() || undefined,
    });

    setCreatedTicket(ticket);
    setCustomerName('');
    setPhone('');
    setDeviceModel('');
    setNote('');
  };

  return (
    <section
      id="mobile-repair-section"
      className="scroll-mt-20 sm:scroll-mt-24 py-10 sm:py-14 bg-[#EFE6D5] dark:bg-[#12151C] border-y border-[#D4B483]/45 dark:border-[#262B36] transition-colors"
    >
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6">
        <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-[#15181F] border border-[#D4B483]/45 dark:border-[#262B36] shadow-[0_2px_12px_rgba(17,19,24,0.05)] p-4 sm:p-7 lg:p-8 transition-colors space-y-4 sm:space-y-6">
          {/* Header & Segmented Tab Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 pb-4 sm:pb-5 border-b border-[#EFECE5] dark:border-[#262B36]">
            <div className="space-y-1">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#EFE6D5] dark:bg-[#D4B483]/15 border border-[#D4B483]/45 text-[#111318] dark:text-[#D4B483] flex items-center justify-center shrink-0">
                  <EditableIcon iconKey="icon-repair-header" label="آیکون مرکز تعمیرات">
                    <Wrench className="w-5 h-5" strokeWidth={1.8} />
                  </EditableIcon>
                </span>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-xl font-extrabold text-[#111318] dark:text-[#F4F3EF] leading-snug">
                    <EditableText
                      id="repair.title"
                      defaultValue="مرکز تعمیرات تخصصی موبایل"
                      label="عنوان بخش تعمیرات"
                    />
                    <span className="hidden sm:inline"> موبایل سارانی (پاناتل)</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6E7785] dark:text-[#9CA3AF] mt-1 leading-relaxed">
                    <EditableText
                      id="repair.subtitle"
                      defaultValue="پذیرش و بررسی تخصصی سخت‌افزار و نرم‌افزار"
                      label="زیرعنوان تعمیرات"
                    />
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-2xl bg-[#EFE6D5]/70 dark:bg-[#0D0F12] p-1 border border-[#D4B483]/40 dark:border-[#262B36] gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className={`min-h-[44px] px-2 sm:px-3.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 ${
                  activeTab === 'services'
                    ? 'bg-[#EAB308] text-[#111318] shadow-xs'
                    : 'text-[#6E7785] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F3EF]'
                }`}
              >
                <Wrench className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">خدمات</span>
                <span className="hidden sm:inline">خدمات و برآورد هزینه</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreatedTicket(null);
                  setActiveTab('booking');
                }}
                className={`min-h-[44px] px-2 sm:px-3.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 ${
                  activeTab === 'booking'
                    ? 'bg-[#EAB308] text-[#111318] shadow-xs'
                    : 'text-[#6E7785] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F3EF]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">ثبت تعمیر</span>
                <span className="hidden sm:inline">ثبت درخواست تعمیر</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tracking')}
                className={`min-h-[44px] px-2 sm:px-3.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 ${
                  activeTab === 'tracking'
                    ? 'bg-[#EAB308] text-[#111318] shadow-xs'
                    : 'text-[#6E7785] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F3EF]'
                }`}
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">پیگیری</span>
                <span className="hidden sm:inline">پیگیری تعمیر</span>
              </button>
            </div>
          </div>

          {/* Tab 1: Services Catalog + Live Estimator */}
          {activeTab === 'services' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
              {/* Services Catalog — horizontal snap-scroll on mobile so estimator stays immediately visible */}
              <div className="lg:col-span-8 space-y-1.5">
                <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 -mx-4 px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 sm:gap-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {REPAIR_SERVICES.map((service) => {
                    const isSelected = service.id === selectedServiceId;
                    const est = estimateRepairCost(
                      service,
                      selectedBrandId,
                      selectedTier
                    );
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => setSelectedServiceId(service.id)}
                        className={`w-[74vw] max-w-[260px] shrink-0 snap-start sm:w-auto sm:max-w-none text-right p-3.5 sm:p-4 rounded-2xl border transition-colors flex flex-col justify-between gap-3 ${
                          isSelected
                            ? 'bg-[#EFE6D5]/75 dark:bg-[#D4B483]/12 border-[#B07D4F] dark:border-[#D4B483] shadow-xs'
                            : 'bg-[#F7F6F2] dark:bg-[#0D0F12]/60 border-[#E5E1D8] dark:border-[#262B36] hover:border-[#D4B483] dark:hover:border-[#B07D4F]/70'
                        }`}
                      >
                        <div className="space-y-2 sm:space-y-0 sm:flex sm:items-start sm:justify-between sm:gap-3">
                          <div className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-3 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'bg-[#B07D4F] text-white'
                                    : 'bg-[#EFE6D5]/80 dark:bg-[#15181F] border border-[#D4B483]/45 dark:border-[#262B36] text-[#111318] dark:text-[#D4B483]'
                                }`}
                              >
                                <EditableIcon iconKey={`icon-repair-service-${service.id}`} label={`آیکون ${service.title}`}>
                                  <ServiceIcon name={service.iconName} className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                                </EditableIcon>
                              </span>
                              {service.express && (
                                <span className="sm:hidden px-2 py-0.5 rounded-lg bg-[#EFE6D5] dark:bg-[#D4B483]/20 text-[#111318] dark:text-[#D4B483] border border-[#D4B483]/40 text-xs font-bold shrink-0">
                                  فوری
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-extrabold text-[#111318] dark:text-[#F4F3EF] leading-snug">
                                {service.title}
                              </div>
                              <p className="hidden sm:block text-xs text-[#6E7785] dark:text-[#9CA3AF] mt-1 leading-relaxed">
                                {service.shortDesc}
                              </p>
                            </div>
                          </div>
                          {service.express && (
                            <span className="hidden sm:inline-block px-2 py-0.5 rounded-lg bg-[#EFE6D5] dark:bg-[#D4B483]/20 text-[#111318] dark:text-[#D4B483] border border-[#D4B483]/40 text-xs font-bold shrink-0">
                              فوری
                            </span>
                          )}
                        </div>

                        <div className="pt-2.5 border-t border-[#E5E1D8] dark:border-[#262B36] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 text-xs">
                          <span className="font-extrabold text-[#111318] dark:text-[#F4F3EF] tabular-nums truncate">
                            از {formatToman(est.min)}
                          </span>
                          <span className="flex items-center gap-1 text-[#6E7785] dark:text-[#9CA3AF] font-semibold truncate">
                            <Clock className="w-3.5 h-3.5 shrink-0 text-[#B07D4F]" />
                            <span className="truncate">{service.durationLabel}</span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="sm:hidden text-xs text-[#6E7785] text-center">
                  برای دیدن همه خدمات به طرفین بکشید
                </p>
              </div>

              {/* Live Cost & Turnaround Estimator Card */}
              <div className="lg:col-span-4 rounded-2xl bg-[#0D0F12] border border-[#262B36] p-4 sm:p-5 text-[#F4F3EF] space-y-4">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#F4F3EF]">
                    برآوردگر سریع هزینه تعمیر
                  </h3>
                  <p className="text-xs text-[#D4B483]/85 mt-1 leading-relaxed">
                    برند و رده دستگاه را انتخاب کنید تا بازه هزینه و زمان تحویل محاسبه شود.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                      برند گوشی
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {REPAIR_BRANDS.map((brand) => (
                        <button
                          key={brand.id}
                          type="button"
                          onClick={() => setSelectedBrandId(brand.id)}
                          className={`min-h-[42px] px-2.5 rounded-xl text-xs font-bold transition-colors border ${
                            selectedBrandId === brand.id
                              ? 'bg-[#EFE6D5] border-[#D4B483] text-[#111318]'
                              : 'bg-[#15181F] border-[#262B36] text-[#F4F3EF]/85 hover:border-[#B07D4F]/60'
                          }`}
                        >
                          {brand.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                      رده دستگاه
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {REPAIR_TIERS.map((tier) => (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setSelectedTier(tier.id)}
                          className={`min-h-[42px] px-2 rounded-xl text-xs font-bold transition-colors border ${
                            selectedTier === tier.id
                              ? 'bg-[#EFE6D5] border-[#D4B483] text-[#111318]'
                              : 'bg-[#15181F] border-[#262B36] text-[#F4F3EF]/85 hover:border-[#B07D4F]/60'
                          }`}
                        >
                          {tier.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#9CA3AF] mb-1.5">
                      خدمت انتخاب‌شده
                    </label>
                    <select
                      aria-label="انتخاب خدمت تعمیر"
                      value={selectedServiceId}
                      onChange={(e) => setSelectedServiceId(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl bg-[#15181F] border border-[#262B36] text-xs font-bold text-[#F4F3EF] focus:outline-none focus:border-[#D4B483]"
                    >
                      {REPAIR_SERVICES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="rounded-xl bg-[#15181F] border border-[#262B36] p-3.5 space-y-2">
                  <div className="text-xs text-[#9CA3AF]">
                    بازه تقریبی هزینه تعمیر:
                  </div>
                  <div className="text-base font-extrabold text-[#F4F3EF] tabular-nums">
                    {formatToman(estimate.min)} تا {formatToman(estimate.max)}
                  </div>
                  <div className="pt-2 border-t border-[#262B36] flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA3AF]">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#D4B483]" />
                      {selectedService.durationLabel}
                    </span>
                    <span className="flex items-center gap-1 text-[#5FB596] font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {selectedService.warrantyLabel}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {whatsappNumber && (() => {
                    const waRepairUrl = buildWhatsAppUrl(
                      whatsappNumber,
                      `سلام، برای استعلام دقیق هزینه و زمان تعمیر «${selectedService.title}» برند ${selectedBrand.label} پیام می‌دهم.`
                    );
                    return waRepairUrl ? (
                      <a
                        href={waRepairUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-11 rounded-xl bg-[#1E6B52] hover:bg-[#175541] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>استعلام سریع این تعمیر در واتساپ</span>
                      </a>
                    ) : null;
                  })()}

                  <button
                    type="button"
                    onClick={() => {
                      setCreatedTicket(null);
                      setActiveTab('booking');
                    }}
                    className="w-full h-11 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors"
                  >
                    ثبت درخواست تعمیر این مورد
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Online Repair Request Booking Form */}
          {activeTab === 'booking' && (
            <div className="max-w-3xl mx-auto">
              {createdTicket ? (
                <div className="rounded-2xl bg-[#1E6B52]/10 dark:bg-[#1E6B52]/15 border border-[#1E6B52]/30 p-5 sm:p-6 text-center space-y-4">
                  <CheckCircle2 className="w-11 h-11 text-[#1E6B52] dark:text-[#5FB596] mx-auto" />
                  <div className="space-y-1.5">
                    <h3 className="text-base font-extrabold text-[#111318] dark:text-[#F4F3EF]">
                      درخواست تعمیر شما با موفقیت ثبت شد
                    </h3>
                    <p className="text-xs sm:text-sm text-[#6E7785] dark:text-[#9CA3AF] leading-relaxed">
                      کارشناسان تعمیرات موبایل سارانی (پاناتل) برای هماهنگی و عیب‌یابی با شماره{' '}
                      <span dir="ltr" className="font-bold tabular-nums text-[#111318] dark:text-[#F4F3EF]">
                        {createdTicket.phone}
                      </span>{' '}
                      تماس می‌گیرند.
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-[#15181F] border border-[#1E6B52]/35">
                    <span className="text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                      کد پیگیری تعمیر:
                    </span>
                    <span
                      dir="ltr"
                      className="text-sm font-extrabold text-[#111318] dark:text-[#F4F3EF] tabular-nums"
                    >
                      {createdTicket.trackingCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(createdTicket.trackingCode)}
                      aria-label="کپی کد پیگیری"
                      className="w-9 h-9 rounded-lg bg-[#EFE6D5] dark:bg-[#0D0F12] hover:bg-[#EAB308] hover:text-[#111318] text-[#111318] dark:text-[#F4F3EF] flex items-center justify-center transition-colors"
                    >
                      {copiedId === createdTicket.trackingCode ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    {onPrintTicket && (
                      <button
                        type="button"
                        onClick={() => onPrintTicket(createdTicket)}
                        className="h-11 px-4 rounded-xl bg-[#111318] dark:bg-[#0D0F12] hover:bg-[#262B36] border border-transparent dark:border-[#262B36] text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                      >
                        <Printer className="w-4 h-4" />
                        <span>چاپ قبض پذیرش</span>
                      </button>
                    )}
                    {whatsappNumber && (() => {
                      const waTicketUrl = buildWhatsAppUrl(
                        whatsappNumber,
                        `سلام، درخواست تعمیر دستگاه «${createdTicket.deviceModel}» با کد پیگیری ${createdTicket.trackingCode} ثبت کردم. لطفاً هماهنگی بفرمایید.`
                      );
                      return waTicketUrl ? (
                        <a
                          href={waTicketUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-11 px-4 rounded-xl bg-[#1E6B52] hover:bg-[#175541] text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>هماهنگی در واتساپ</span>
                        </a>
                      ) : null;
                    })()}

                    <button
                      type="button"
                      onClick={() => {
                        setTrackingQuery(createdTicket.trackingCode);
                        setActiveTab('tracking');
                      }}
                      className="h-11 px-4 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors"
                    >
                      مشاهده وضعیت این درخواست
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreatedTicket(null)}
                      className="h-11 px-4 rounded-xl border border-[#E5E1D8] dark:border-[#262B36] text-xs font-bold text-[#111318] dark:text-[#F4F3EF] hover:bg-white dark:hover:bg-[#15181F]"
                    >
                      ثبت درخواست جدید
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmitBooking}
                  className="rounded-2xl bg-[#F7F6F2] dark:bg-[#0D0F12]/70 border border-[#E5E1D8] dark:border-[#262B36] p-4 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E1D8] dark:border-[#262B36]">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#111318] dark:text-[#F4F3EF]">
                        فرم ثبت پذیرش آنلاین تعمیر موبایل
                      </h3>
                      <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF] mt-0.5">
                        هزینه نهایی پس از عیب‌یابی دقیق و با تایید شما انجام می‌شود
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-[#111318] dark:text-[#D4B483] tabular-nums">
                      برآورد: {formatToman(estimate.min)} تا {formatToman(estimate.max)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-[#111318] dark:text-[#F4F3EF]/85 mb-1.5">
                        نام و نام خانوادگی
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="مثلاً سارا محمدی"
                        className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs text-[#111318] dark:text-[#F4F3EF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111318] dark:text-[#F4F3EF]/85 mb-1.5">
                        شماره تماس
                      </label>
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(normalizeEnglishDigits(e.target.value))}
                        placeholder="09123456789"
                        className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs font-semibold text-[#111318] dark:text-[#F4F3EF] tabular-nums focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111318] dark:text-[#F4F3EF]/85 mb-1.5">
                        برند گوشی
                      </label>
                      <select
                        value={selectedBrandId}
                        onChange={(e) =>
                          setSelectedBrandId(e.target.value as RepairBrandId)
                        }
                        className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs font-bold text-[#111318] dark:text-[#F4F3EF] focus:outline-none"
                      >
                        {REPAIR_BRANDS.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111318] dark:text-[#F4F3EF]/85 mb-1.5">
                        مدل دقیق دستگاه
                      </label>
                      <input
                        type="text"
                        required
                        dir="ltr"
                        value={deviceModel}
                        onChange={(e) => setDeviceModel(e.target.value)}
                        placeholder="iPhone 13 Pro / Galaxy A55"
                        className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs text-[#111318] dark:text-[#F4F3EF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111318] dark:text-[#F4F3EF]/85 mb-1.5">
                        نوع ایراد / خدمت مورد نیاز
                      </label>
                      <select
                        value={selectedServiceId}
                        onChange={(e) => setSelectedServiceId(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs font-bold text-[#111318] dark:text-[#F4F3EF] focus:outline-none"
                      >
                        {REPAIR_SERVICES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111318] dark:text-[#F4F3EF]/85 mb-1.5">
                        روش تحویل دستگاه
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setDeliveryMethod('in-store')}
                          className={`h-11 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                            deliveryMethod === 'in-store'
                              ? 'bg-[#B07D4F] border-[#B07D4F] text-white'
                              : 'bg-white dark:bg-[#15181F] border-[#E5E1D8] dark:border-[#262B36] text-[#6E7785] dark:text-[#9CA3AF]'
                          }`}
                        >
                          <MapPin className="w-4 h-4" />
                          <span>حضوری</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeliveryMethod('courier')}
                          className={`h-11 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                            deliveryMethod === 'courier'
                              ? 'bg-[#B07D4F] border-[#B07D4F] text-white'
                              : 'bg-white dark:bg-[#15181F] border-[#E5E1D8] dark:border-[#262B36] text-[#6E7785] dark:text-[#9CA3AF]'
                          }`}
                        >
                          <Truck className="w-4 h-4" />
                          <span>پیک فروشگاه</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#111318] dark:text-[#F4F3EF]/85 mb-1.5">
                      توضیح کوتاه مشکل (اختیاری)
                    </label>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="مثلاً بعد از افتادن گوشی، تاچ بالای صفحه کار نمی‌کند..."
                      className="w-full p-3 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs text-[#111318] dark:text-[#F4F3EF] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:justify-end gap-2 pt-1">
                    {whatsappNumber && (() => {
                      const waFormUrl = buildWhatsAppUrl(
                        whatsappNumber,
                        `سلام، برای استعلام تعمیر${deviceModel.trim() ? ` «${deviceModel.trim()}»` : ''} (${selectedService.title})${note.trim() ? ` - توضیح: ${note.trim()}` : ''} پیام می‌دهم.`
                      );
                      return waFormUrl ? (
                        <a
                          href={waFormUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full sm:w-auto h-11 px-5 rounded-xl bg-[#1E6B52] hover:bg-[#175541] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>استعلام سریع در واتساپ</span>
                        </a>
                      ) : null;
                    })()}
                    <button
                      type="submit"
                      className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors shadow-xs"
                    >
                      ثبت درخواست و دریافت کد پیگیری
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Tab 3: Live Repair Ticket Tracking */}
          {activeTab === 'tracking' && (
            <div className="max-w-3xl mx-auto space-y-5">
              <div className="rounded-2xl bg-[#F7F6F2] dark:bg-[#0D0F12]/70 border border-[#E5E1D8] dark:border-[#262B36] p-4 sm:p-5 space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6E7785] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    dir="ltr"
                    value={trackingQuery}
                    onChange={(e) => setTrackingQuery(e.target.value)}
                    placeholder="کد پیگیری (مثل REP-2041) یا شماره موبایل..."
                    className="w-full h-11 pr-10 pl-4 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs sm:text-sm font-bold text-[#111318] dark:text-[#F4F3EF] placeholder:text-[#6E7785] tabular-nums focus:outline-none text-right"
                  />
                </div>

                {tickets.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                    <span>کدهای ثبت‌شده:</span>
                    {tickets.slice(0, 4).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        dir="ltr"
                        onClick={() => setTrackingQuery(t.trackingCode)}
                        className="min-h-[36px] px-3 rounded-lg bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] hover:border-[#B07D4F] text-[#111318] dark:text-[#F4F3EF] font-bold tabular-nums transition-colors"
                      >
                        {t.trackingCode}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {trackingQuery.trim().length > 0 && !matchedTicket && (
                <div className="rounded-2xl border border-dashed border-[#E5E1D8] dark:border-[#262B36] p-8 text-center text-xs font-bold text-[#6E7785] dark:text-[#9CA3AF]">
                  پرونده تعمیری با این کد یا شماره تماس پیدا نشد.
                </div>
              )}

              {matchedTicket && (
                <div className="rounded-2xl bg-white dark:bg-[#0D0F12]/70 border border-[#E5E1D8] dark:border-[#262B36] p-4 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EFECE5] dark:border-[#262B36]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          dir="ltr"
                          className="text-sm font-extrabold text-[#111318] dark:text-[#F4F3EF] tabular-nums"
                        >
                          {matchedTicket.trackingCode}
                        </span>
                        <span className="text-xs text-[#6E7785] dark:text-[#9CA3AF] tabular-nums">
                          · {matchedTicket.createdAt}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-[#111318] dark:text-[#F4F3EF]">
                        {matchedTicket.serviceTitle} —{' '}
                        <span dir="ltr" className="inline-block">
                          {matchedTicket.deviceModel}
                        </span>
                      </h3>
                      <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                        مشتری: {matchedTicket.customerName} ·{' '}
                        {matchedTicket.deliveryMethod === 'courier'
                          ? 'پیک فروشگاه'
                          : 'تحویل حضوری'}
                      </p>
                    </div>

                    <div className="text-left shrink-0">
                      <div className="text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                        {matchedTicket.finalPrice ? 'هزینه قطعی:' : 'بازه برآورد:'}
                      </div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#111318] dark:text-[#D4B483] tabular-nums mt-0.5">
                        {matchedTicket.finalPrice
                          ? formatToman(matchedTicket.finalPrice)
                          : `${formatToman(matchedTicket.estimatedMinPrice)} تا ${formatToman(matchedTicket.estimatedMaxPrice)}`}
                      </div>
                    </div>
                  </div>

                  {/* 5-step visual status pipeline */}
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-2.5">
                    {REPAIR_STATUS_STEPS.map((st) => {
                      const done = matchedTicket.statusStep > st.step;
                      const current = matchedTicket.statusStep === st.step;
                      return (
                        <div
                          key={st.step}
                          className={`rounded-xl p-3 border flex items-center gap-3 sm:flex-col sm:text-center sm:gap-1.5 transition-colors ${
                            current
                              ? 'bg-[#EFE6D5]/80 dark:bg-[#D4B483]/15 border-[#B07D4F] dark:border-[#D4B483]'
                              : done
                                ? 'bg-[#1E6B52]/10 dark:bg-[#1E6B52]/18 border-[#1E6B52]/35'
                                : 'bg-[#F7F6F2] dark:bg-[#15181F] border-[#E5E1D8] dark:border-[#262B36] opacity-65'
                          }`}
                        >
                          <div
                            className={`w-7 h-7 shrink-0 sm:mx-auto rounded-full text-xs font-extrabold flex items-center justify-center tabular-nums ${
                              current
                                ? 'bg-[#EAB308] text-[#111318]'
                                : done
                                  ? 'bg-[#1E6B52] text-white'
                                  : 'bg-[#E5E1D8] dark:bg-[#262B36] text-[#6E7785]'
                            }`}
                          >
                            {done ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              toPersianDigits(st.step + 1)
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF] leading-tight">
                              {st.label}
                            </div>
                            <div className="text-xs text-[#6E7785] dark:text-[#9CA3AF] leading-tight mt-0.5">
                              {st.shortDesc}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {matchedTicket.note && (
                    <div className="rounded-xl bg-[#EFE6D5]/55 dark:bg-[#15181F] border border-[#D4B483]/40 dark:border-[#262B36] px-3.5 py-2.5 text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                      <span className="font-bold text-[#111318] dark:text-[#F4F3EF] ml-1">
                        گزارش تعمیرکار:
                      </span>
                      {matchedTicket.note}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Clean Bottom Guarantee Row */}
          <div className="pt-4 border-t border-[#EFECE5] dark:border-[#262B36] grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#6E7785] dark:text-[#9CA3AF]">
              <ShieldCheck className="w-4 h-4 text-[#1E6B52] dark:text-[#5FB596] shrink-0" />
              <EditableText id="repair.g1" defaultValue="بررسی فنی دستگاه" className="font-semibold text-[#111318] dark:text-[#F4F3EF]/85" />
            </div>
            <div className="flex items-center gap-2 text-[#6E7785] dark:text-[#9CA3AF]">
              <Clock className="w-4 h-4 text-[#B07D4F] dark:text-[#D4B483] shrink-0" />
              <EditableText id="repair.g2" defaultValue="اعلام زمان پس از بررسی" className="font-semibold text-[#111318] dark:text-[#F4F3EF]/85" />
            </div>
            <div className="flex items-center gap-2 text-[#6E7785] dark:text-[#9CA3AF]">
              <Cpu className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
              <EditableText id="repair.g3" defaultValue="سخت‌افزار و نرم‌افزار" className="font-semibold text-[#111318] dark:text-[#F4F3EF]/85" />
            </div>
            <div className="flex items-center gap-2 text-[#6E7785] dark:text-[#9CA3AF]">
              <Truck className="w-4 h-4 text-[#1E6B52] dark:text-[#5FB596] shrink-0" />
              <EditableText id="repair.g4" defaultValue="تحویل حضوری یا پیک" className="font-semibold text-[#111318] dark:text-[#F4F3EF]/85" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
