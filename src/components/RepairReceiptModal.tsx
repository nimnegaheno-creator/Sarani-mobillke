import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  Download,
  Printer,
  ShieldCheck,
  Square,
  Wrench,
  X,
} from 'lucide-react';
import { REPAIR_STATUS_STEPS, RepairTicket } from '../data/repairData';
import { StoreSettings } from '../utils/storeSettings';
import { formatToman, toPersianDigits } from '../utils/formatters';

interface RepairReceiptModalProps {
  ticket: RepairTicket | null;
  settings: StoreSettings;
  onClose: () => void;
  onDownloadSuccess?: () => void;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ACCESSORY_ITEMS = [
  { id: 'sim', label: 'سیم‌کارت' },
  { id: 'sd', label: 'کارت حافظه' },
  { id: 'case', label: 'قاب محافظ' },
  { id: 'box', label: 'جعبه دستگاه' },
  { id: 'charger', label: 'شارژر / کابل' },
] as const;

export const RepairReceiptModal: React.FC<RepairReceiptModalProps> = ({
  ticket,
  settings,
  onClose,
  onDownloadSuccess,
}) => {
  const [accessories, setAccessories] = useState<string[]>([]);
  const [deviceImei, setDeviceImei] = useState('');
  const [physicalCondition, setPhysicalCondition] = useState(
    'ظاهر دستگاه بررسی و ثبت شد'
  );
  const [technicianName, setTechnicianName] = useState('واحد فنی موبایل سارانی (پاناتل)');
  const [prepayment, setPrepayment] = useState('');

  useEffect(() => {
    if (!ticket) return;
    setAccessories([]);
    setDeviceImei('');
    setPhysicalCondition('ظاهر دستگاه بررسی و ثبت شد');
    setPrepayment('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ticket, onClose]);

  if (!ticket) return null;

  const statusInfo =
    REPAIR_STATUS_STEPS.find((s) => s.step === ticket.statusStep) ??
    REPAIR_STATUS_STEPS[0];

  const prepaymentAmount = Number(
    prepayment
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/\D/g, '')
  );
  const payableBase = ticket.finalPrice ?? 0;
  const remainingAmount =
    payableBase > 0 ? Math.max(0, payableBase - prepaymentAmount) : 0;

  const toggleAccessory = (label: string) => {
    setAccessories((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    const safeStore = escapeHtml(settings.storeName);
    const safeAddress = escapeHtml(settings.address);
    const safePhone = escapeHtml(`${settings.phoneLandline} · ${settings.phoneMobile}`);
    const safeAccessories =
      accessories.length > 0 ? escapeHtml(accessories.join('، ')) : 'بدون لوازم همراه';
    const safeImei = escapeHtml(deviceImei.trim() || 'ثبت نشده');
    const safeCondition = escapeHtml(physicalCondition.trim() || '—');
    const safeTech = escapeHtml(technicianName.trim() || '—');
    const safeNote = escapeHtml(ticket.note?.trim() || 'ثبت نشده');
    const priceDisplay = ticket.finalPrice
      ? formatToman(ticket.finalPrice)
      : `${formatToman(ticket.estimatedMinPrice)} تا ${formatToman(ticket.estimatedMaxPrice)} (برآورد اولیه)`;

    const htmlDoc = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>قبض پذیرش تعمیر - ${escapeHtml(ticket.trackingCode)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 10mm 12mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Vazirmatn', Tahoma, Arial, sans-serif; background: #f1f5f9; color: #0f172a; margin: 0; padding: 20px; direction: rtl; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .num { font-variant-numeric: tabular-nums; }
    .toolbar { max-width: 780px; margin: 0 auto 12px; display: flex; justify-content: flex-end; }
    .print-btn { font-family: inherit; background: #0f172a; color: #fff; border: none; border-radius: 10px; padding: 9px 16px; font-size: 12px; font-weight: 700; cursor: pointer; }
    .sheet { max-width: 780px; margin: 0 auto; background: #fff; border: 1.5px solid #94a3b8; border-radius: 12px; padding: 22px 24px; }
    .header { display: flex; justify-content: space-between; align-items: center; gap: 16px; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 14px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }
    .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 11px 13px; background: #f8fafc; font-size: 12px; line-height: 1.85; }
    .box-title { font-weight: 800; color: #0f172a; margin-bottom: 4px; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; }
    .code { font-size: 16px; font-weight: 800; color: #2563eb; }
    .cut-line { border-top: 1.5px dashed #94a3b8; margin: 20px 0; text-align: center; font-size: 10px; color: #64748b; padding-top: 6px; }
    .sign-row { display: flex; justify-content: space-between; margin-top: 18px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-size: 12px; }
    @media print { body { background: #fff; padding: 0; } .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="toolbar no-print">
    <button class="print-btn" onclick="window.print()">چاپ / ذخیره PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div>
        <div style="font-size:17px;font-weight:800;">مرکز تعمیرات تخصصی ${safeStore}</div>
        <div style="font-size:11px;color:#475569;">${safeAddress} · ${safePhone}</div>
      </div>
      <div style="text-align:left;">
        <div style="font-size:11px;color:#475569;">کد پیگیری (نسخه مشتری)</div>
        <div class="code num" dir="ltr">${escapeHtml(ticket.trackingCode)}</div>
        <div style="font-size:10.5px;color:#64748b;" class="num">${escapeHtml(ticket.createdAt)}</div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <div class="box-title">مشخصات مشتری</div>
        <div>نام: <strong>${escapeHtml(ticket.customerName)}</strong></div>
        <div class="num">شماره تماس: <strong dir="ltr">${escapeHtml(ticket.phone)}</strong></div>
        <div>روش تحویل: ${ticket.deliveryMethod === 'courier' ? 'ارسال با پیک' : 'تحویل حضوری'}</div>
      </div>
      <div class="box">
        <div class="box-title">مشخصات دستگاه و خدمت</div>
        <div>دستگاه: <strong dir="ltr">${escapeHtml(ticket.deviceModel)}</strong> (${escapeHtml(ticket.brandLabel)})</div>
        <div>خدمت: <strong>${escapeHtml(ticket.serviceTitle)}</strong></div>
        <div class="num">وضعیت: <strong>${toPersianDigits(statusInfo.step + 1)}. ${escapeHtml(statusInfo.label)}</strong></div>
      </div>
    </div>

    <div class="box" style="margin-bottom:14px;">
      <div class="box-title">جزئیات فنی و مالی</div>
      <div>لوازم همراه تحویل‌شده: <strong>${safeAccessories}</strong></div>
      <div class="num">IMEI / سریال: <strong>${safeImei}</strong></div>
      <div>وضعیت ظاهری هنگام پذیرش: ${safeCondition}</div>
      <div>گزارش / یادداشت فنی: ${safeNote}</div>
      <div>تکنسین مسئول: ${safeTech}</div>
      <div style="margin-top:6px;padding-top:6px;border-top:1px solid #cbd5e1;" class="num">
        هزینه: <strong>${escapeHtml(priceDisplay)}</strong>
        ${prepaymentAmount > 0 ? ` · بیعانه: <strong>${formatToman(prepaymentAmount)}</strong>` : ''}
        ${payableBase > 0 && prepaymentAmount > 0 ? ` · مانده قابل پرداخت: <strong>${formatToman(remainingAmount)}</strong>` : ''}
      </div>
    </div>

    <div style="font-size:11px;color:#475569;line-height:1.85;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;">
      <strong>شرایط پذیرش و تحویل:</strong> ${escapeHtml(settings.receiptWarrantyNote)}
    </div>

    <div class="sign-row">
      <div>امضا و تحویل مشتری: ........................</div>
      <div>مهر و امضا پذیرش ${safeStore}: ........................</div>
    </div>

    <div class="cut-line">خط برش — برچسب داخلی کارگاه (نسخه بایگانی / اتصال به دستگاه)</div>

    <div class="box" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
      <div>
        <div style="font-weight:800;">برچسب پرونده تعمیر: <span dir="ltr" class="num">${escapeHtml(ticket.trackingCode)}</span></div>
        <div>${escapeHtml(ticket.customerName)} · <span dir="ltr" class="num">${escapeHtml(ticket.phone)}</span></div>
        <div><span dir="ltr">${escapeHtml(ticket.deviceModel)}</span> — ${escapeHtml(ticket.serviceTitle)}</div>
      </div>
      <div style="text-align:left;font-size:11px;">
        <div>همراه: ${safeAccessories}</div>
        <div class="num">هزینه: ${escapeHtml(priceDisplay)}</div>
      </div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sarani-repair-receipt-${ticket.trackingCode}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onDownloadSuccess?.();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 print-modal-shell"
      role="dialog"
      aria-modal="true"
      aria-labelledby="repair-receipt-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/60 dark:bg-black/75 backdrop-blur-xs no-print"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[92vh] flex flex-col print-modal-card">
        {/* Toolbar (hidden on print) */}
        <div className="no-print px-5 py-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-400 flex items-center justify-center">
              <Wrench className="w-5 h-5" />
            </span>
            <div>
              <h2
                id="repair-receipt-title"
                className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-white"
              >
                چاپ رسید و قبض پذیرش تعمیرات
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                شامل نسخه مشتری و برچسب داخلی کارگاه (آماده چاپ A4 / PDF)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="h-9 px-3.5 rounded-xl bg-[#0F172A] dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>چاپ / PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="h-9 px-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>ذخیره فایل</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن قبض پذیرش"
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Editable & Printable Receipt */}
        <div className="overflow-y-auto p-5 sm:p-6 bg-white dark:bg-slate-950/60 space-y-4">
          {/* Quick Pre-Print Checklist (hidden on print) */}
          <div className="no-print rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 p-4 space-y-3">
            <div className="text-xs font-extrabold text-[#0F172A] dark:text-white">
              تکمیل اطلاعات تکمیلی پیش از چاپ (اختیاری)
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                لوازم همراه دستگاه:
              </span>
              {ACCESSORY_ITEMS.map((item) => {
                const checked = accessories.includes(item.label);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleAccessory(item.label)}
                    className={`h-7 px-2.5 rounded-lg text-[11px] font-bold border transition-colors flex items-center gap-1 ${
                      checked
                        ? 'bg-[#2563EB] border-[#2563EB] text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-3.5 h-3.5" />
                    ) : (
                      <Square className="w-3.5 h-3.5" />
                    )}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                dir="ltr"
                value={deviceImei}
                onChange={(e) => setDeviceImei(e.target.value)}
                placeholder="IMEI / سریال دستگاه"
                className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
              <input
                type="text"
                value={physicalCondition}
                onChange={(e) => setPhysicalCondition(e.target.value)}
                placeholder="وضعیت ظاهری"
                className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
              <input
                type="text"
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                placeholder="نام تکنسین"
                className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
              />
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={prepayment}
                onChange={(e) => setPrepayment(e.target.value)}
                placeholder="بیعانه دریافتی (تومان)"
                className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-[#0F172A] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          {/* Printable Receipt Sheet */}
          <div className="print-invoice-sheet rounded-2xl border border-slate-300 p-5 sm:p-6 space-y-4 bg-white text-[#0F172A]">
            <div className="print-avoid-break flex flex-col sm:flex-row print:flex-row sm:items-center print:items-center justify-between gap-3 pb-3.5 border-b-2 border-[#0F172A]">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#0F172A] text-white flex items-center justify-center font-extrabold text-lg shrink-0">
                  {settings.storeName.trim().charAt(0) || 'س'}
                </span>
                <div>
                  <div className="text-base font-extrabold text-[#0F172A]">
                    مرکز تعمیرات تخصصی {settings.storeName}
                  </div>
                  <div className="text-[11px] text-slate-600 tabular-nums">
                    {settings.address} · {settings.phoneLandline} · {settings.phoneMobile}
                  </div>
                </div>
              </div>

              <div className="sm:text-left print:text-left shrink-0">
                <div className="text-[10px] text-slate-500">کد پیگیری (نسخه مشتری)</div>
                <div
                  dir="ltr"
                  className="text-base font-extrabold text-[#2563EB] tabular-nums"
                >
                  {ticket.trackingCode}
                </div>
                <div className="text-[10px] text-slate-500 tabular-nums">
                  {ticket.createdAt}
                </div>
              </div>
            </div>

            <div className="print-avoid-break grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-300/90 space-y-1.5">
                <div className="font-extrabold text-[#0F172A] pb-1 border-b border-slate-200">
                  مشخصات مشتری
                </div>
                <div>
                  نام و نام خانوادگی:{' '}
                  <span className="font-bold">{ticket.customerName}</span>
                </div>
                <div className="tabular-nums">
                  شماره تماس:{' '}
                  <span dir="ltr" className="font-bold">
                    {ticket.phone}
                  </span>
                </div>
                <div>
                  نحوه تحویل:{' '}
                  <span className="font-semibold">
                    {ticket.deliveryMethod === 'courier' ? 'ارسال با پیک' : 'تحویل حضوری'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-300/90 space-y-1.5">
                <div className="font-extrabold text-[#0F172A] pb-1 border-b border-slate-200">
                  مشخصات دستگاه و خدمت
                </div>
                <div>
                  مدل دستگاه:{' '}
                  <span dir="ltr" className="font-bold inline-block">
                    {ticket.deviceModel}
                  </span>{' '}
                  <span className="text-slate-500">({ticket.brandLabel})</span>
                </div>
                <div>
                  خدمت درخواستی:{' '}
                  <span className="font-bold">{ticket.serviceTitle}</span>
                </div>
                <div className="tabular-nums">
                  وضعیت فعلی:{' '}
                  <span className="font-bold text-[#2563EB]">
                    {toPersianDigits(statusInfo.step + 1)}. {statusInfo.label}
                  </span>
                </div>
              </div>
            </div>

            <div className="print-avoid-break p-3.5 rounded-xl bg-slate-50 border border-slate-300/90 space-y-1.5 text-xs leading-relaxed">
              <div className="font-extrabold text-[#0F172A] pb-1 border-b border-slate-200">
                جزئیات فنی و برآورد مالی
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-4 gap-y-1">
                <div>
                  لوازم همراه:{' '}
                  <span className="font-bold">
                    {accessories.length > 0 ? accessories.join('، ') : 'بدون لوازم همراه'}
                  </span>
                </div>
                <div className="tabular-nums">
                  IMEI / سریال:{' '}
                  <span dir="ltr" className="font-bold">
                    {deviceImei.trim() || 'ثبت نشده'}
                  </span>
                </div>
                <div>وضعیت ظاهری: {physicalCondition.trim() || '—'}</div>
                <div>تکنسین مسئول: {technicianName.trim() || '—'}</div>
              </div>
              {ticket.note && (
                <div>
                  توضیحات فنی: <span className="font-semibold">{ticket.note}</span>
                </div>
              )}
              <div className="pt-2 mt-1 border-t border-slate-300 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                <div>
                  {ticket.finalPrice ? (
                    <>
                      هزینه نهایی توافق‌شده:{' '}
                      <span className="font-extrabold text-sm text-[#0F172A]">
                        {formatToman(ticket.finalPrice)}
                      </span>
                    </>
                  ) : (
                    <>
                      بازه برآورد اولیه:{' '}
                      <span className="font-extrabold text-[#0F172A]">
                        {formatToman(ticket.estimatedMinPrice)} تا{' '}
                        {formatToman(ticket.estimatedMaxPrice)}
                      </span>
                    </>
                  )}
                </div>
                {prepaymentAmount > 0 && (
                  <div className="text-slate-700">
                    بیعانه: <span className="font-bold">{formatToman(prepaymentAmount)}</span>
                    {payableBase > 0 && (
                      <>
                        {' '}
                        · مانده:{' '}
                        <span className="font-extrabold text-[#2563EB]">
                          {formatToman(remainingAmount)}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="print-avoid-break p-3 rounded-xl border border-slate-200 bg-white flex items-start gap-2 text-[11px] text-slate-600 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <span>{settings.receiptWarrantyNote}</span>
            </div>

            <div className="print-avoid-break pt-3 flex flex-col sm:flex-row print:flex-row items-center justify-between gap-4 text-xs text-slate-600">
              <div>امضا و تحویل مشتری: ...............................</div>
              <div>مهر و امضا پذیرش {settings.storeName}: ...............................</div>
            </div>

            {/* Cut Line + Internal Workshop Tag */}
            <div className="print-avoid-break pt-4 mt-2 border-t-2 border-dashed border-slate-300 space-y-2">
              <div className="text-center text-[10px] font-semibold text-slate-400">
                خط برش — برچسب داخلی کارگاه (نسخه اتصال به دستگاه)
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-300 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="font-extrabold text-[#0F172A]">
                    پرونده:{' '}
                    <span dir="ltr" className="text-[#2563EB] tabular-nums">
                      {ticket.trackingCode}
                    </span>{' '}
                    · {ticket.customerName}
                  </div>
                  <div className="text-slate-600">
                    <span dir="ltr" className="font-bold">
                      {ticket.deviceModel}
                    </span>{' '}
                    — {ticket.serviceTitle}
                  </div>
                </div>
                <div className="sm:text-left print:text-left text-[11px] tabular-nums space-y-0.5">
                  <div dir="ltr" className="font-bold text-[#0F172A]">
                    {ticket.phone}
                  </div>
                  <div className="text-slate-600">
                    همراه:{' '}
                    {accessories.length > 0 ? accessories.join('، ') : 'ندارد'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
