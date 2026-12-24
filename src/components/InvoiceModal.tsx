import React, { useEffect, useState } from 'react';
import { Download, FileCheck2, FileText, Printer, ShieldCheck, X } from 'lucide-react';
import { CartItem } from './CartDrawer';
import { formatToman, toPersianDigits } from '../utils/formatters';
import { DEFAULT_STORE_SETTINGS, StoreSettings } from '../utils/storeSettings';

export type InvoiceType = 'proforma' | 'official';

export interface InvoiceData {
  type: InvoiceType;
  invoiceNumber: string;
  issuedAt: string;
  items: CartItem[];
  shippingLabel?: string;
  shippingFee?: number;
  paymentLabel?: string;
}

interface InvoiceModalProps {
  invoice: InvoiceData | null;
  settings?: StoreSettings;
  onClose: () => void;
  onDownloadSuccess: (type: InvoiceType) => void;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  invoice,
  settings = DEFAULT_STORE_SETTINGS,
  onClose,
  onDownloadSuccess,
}) => {
  const [buyerName, setBuyerName] = useState('مشتری گرامی');
  const [buyerPhone, setBuyerPhone] = useState('۰۹۱۲-۰۰۰-۰۰۰۰');
  const [buyerNationalId, setBuyerNationalId] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('تحویل حضوری / ارسال پیک');

  useEffect(() => {
    if (!invoice) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [invoice, onClose]);

  if (!invoice) return null;

  const isOfficial = invoice.type === 'official';
  const docTitle = isOfficial
    ? 'فاکتور رسمی فروش کالا و خدمات'
    : 'پیش‌فاکتور رسمی فروش کالا و خدمات';

  const totalItemsQty = invoice.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalBeforeDiscount = invoice.items.reduce(
    (sum, item) => sum + (item.product.originalPrice ?? item.product.price) * item.quantity,
    0
  );
  const itemsPayable = invoice.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalDiscount = Math.max(0, subtotalBeforeDiscount - itemsPayable);
  const shippingFee = invoice.shippingFee ?? 0;
  const totalPayable = itemsPayable + shippingFee;
  const shippingText =
    shippingFee === 0 ? 'رایگان / تحویل حضوری' : formatToman(shippingFee);
  const shippingMethodLabel =
    invoice.shippingLabel ?? 'هماهنگی ارسال با فروشگاه';
  const paymentMethodLabel =
    invoice.paymentLabel ?? 'هماهنگی پرداخت با فروشگاه';

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    const safeBuyerName = escapeHtml(buyerName.trim() || 'مشتری گرامی');
    const safeBuyerPhone = escapeHtml(buyerPhone.trim() || '—');
    const safeBuyerNationalId = escapeHtml(
      buyerNationalId.trim() ? toPersianDigits(buyerNationalId.trim()) : ''
    );
    const safeBuyerAddress = escapeHtml(buyerAddress.trim() || '—');

    const rowsHtml = invoice.items
      .map((item, idx) => {
        const unitOriginal = item.product.originalPrice ?? item.product.price;
        const unitDiscount = Math.max(0, unitOriginal - item.product.price);
        const lineTotal = item.product.price * item.quantity;
        return `
          <tr>
            <td class="c-center num">${toPersianDigits(idx + 1)}</td>
            <td>
              <div class="item-title">${escapeHtml(item.product.title)}</div>
              <div class="item-meta">مدل / رنگ: ${escapeHtml(item.variant)} · برند: <span dir="ltr">${escapeHtml(item.product.brand)}</span></div>
            </td>
            <td class="c-center num" style="font-weight:700;">${toPersianDigits(item.quantity)}</td>
            <td class="c-left num">${formatToman(unitOriginal)}</td>
            <td class="c-left num discount-cell">${unitDiscount > 0 ? formatToman(unitDiscount * item.quantity) : '۰ تومان'}</td>
            <td class="c-left num" style="font-weight:800;color:#0f172a;">${formatToman(lineTotal)}</td>
          </tr>
        `;
      })
      .join('');

    const htmlDoc = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${docTitle} - ${escapeHtml(invoice.invoiceNumber)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 10mm 12mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Vazirmatn', Tahoma, Arial, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      margin: 0;
      padding: 20px;
      direction: rtl;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .num { font-variant-numeric: tabular-nums; }
    .toolbar {
      max-width: 860px;
      margin: 0 auto 12px;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    .print-btn {
      font-family: inherit;
      background: #0f172a;
      color: #fff;
      border: none;
      border-radius: 10px;
      padding: 9px 16px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .sheet {
      max-width: 860px;
      margin: 0 auto;
      background: #ffffff;
      border: 1.5px solid #94a3b8;
      border-radius: 12px;
      padding: 22px 24px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 14px;
      margin-bottom: 16px;
    }
    .brand-wrap { display: flex; align-items: center; gap: 10px; }
    .logo {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: #0f172a;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 19px;
      font-weight: 800;
      flex-shrink: 0;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 16px;
    }
    .box {
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 12px 14px;
      background: #f8fafc;
      font-size: 12px;
      line-height: 1.85;
      break-inside: avoid;
    }
    .box-title {
      font-size: 13px;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 4px;
      padding-bottom: 4px;
      border-bottom: 1px solid #e2e8f0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-bottom: 16px;
    }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      vertical-align: middle;
    }
    th {
      background: #0f172a;
      color: #ffffff;
      font-weight: 700;
      font-size: 11.5px;
    }
    tbody tr:nth-child(even) { background: #f8fafc; }
    tfoot td {
      background: #f1f5f9;
      font-weight: 800;
      border-top: 1.5px solid #0f172a;
    }
    .item-title { font-weight: 700; color: #0f172a; }
    .item-meta { font-size: 10.5px; color: #475569; margin-top: 2px; }
    .c-center { text-align: center; }
    .c-left { text-align: left; white-space: nowrap; }
    .discount-cell { color: #c2410c; }
    .summary {
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 16px;
      align-items: start;
      break-inside: avoid;
    }
    .notes {
      font-size: 11px;
      color: #475569;
      line-height: 1.9;
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      background: #ffffff;
    }
    .totals {
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 12px 14px;
      background: #f8fafc;
      font-size: 12px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 4px 0;
    }
    .totals-final {
      border-top: 1.5px solid #0f172a;
      margin-top: 6px;
      padding-top: 8px;
      font-size: 14px;
      font-weight: 800;
    }
    .footer-sign {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 18px;
      padding-top: 14px;
      border-top: 1px solid #cbd5e1;
      break-inside: avoid;
    }
    .stamp {
      border: 1.5px dashed #2563eb;
      border-radius: 10px;
      padding: 10px 20px;
      text-align: center;
      color: #1e40af;
      background: #eff6ff;
      font-size: 12px;
      font-weight: 700;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .no-print { display: none !important; }
      .sheet { max-width: 100%; border: 1.5px solid #94a3b8; padding: 16px 18px; }
    }
  </style>
</head>
<body>
  <div class="toolbar no-print">
    <button class="print-btn" onclick="window.print()">چاپ / ذخیره به صورت PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div class="brand-wrap">
        <div class="logo">${escapeHtml(settings.storeName.trim().charAt(0) || 'س')}</div>
        <div>
          <div style="font-size:17px;font-weight:800;">فروشگاه ${escapeHtml(settings.storeName)}</div>
          <div style="font-size:11px;color:#475569;">${escapeHtml(settings.tagline)}</div>
        </div>
      </div>
      <div style="text-align:center;">
        <div style="font-size:15px;font-weight:800;">${docTitle}</div>
        <div style="font-size:11px;font-weight:600;color:${isOfficial ? '#047857' : '#1d4ed8'};margin-top:3px;">
          ${isOfficial ? 'ثبت نهایی و تاییدشده' : 'پیش‌فاکتور استعلامی'}
        </div>
      </div>
      <div class="num" style="font-size:11.5px;line-height:1.9;text-align:left;">
        <div>شماره سند: <strong dir="ltr">${escapeHtml(invoice.invoiceNumber)}</strong></div>
        <div>تاریخ صدور: <strong>${escapeHtml(invoice.issuedAt)}</strong></div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <div class="box-title">مشخصات فروشنده</div>
        <div>نام واحد صنفی: فروشگاه تخصصی ${escapeHtml(settings.storeName)}</div>
        <div class="num">تلفن پشتیبانی: ${escapeHtml(settings.phoneLandline)} · ${escapeHtml(settings.phoneMobile)}</div>
        <div>نشانی: ${escapeHtml(settings.address)}</div>
      </div>
      <div class="box">
        <div class="box-title">مشخصات خریدار</div>
        <div>نام خریدار: ${safeBuyerName}</div>
        <div class="num">شماره تماس: ${safeBuyerPhone}</div>
        ${safeBuyerNationalId ? `<div class="num">کد ملی / شناسه: ${safeBuyerNationalId}</div>` : ''}
        <div>نشانی تحویل: ${safeBuyerAddress}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:42px;">ردیف</th>
          <th style="text-align:right;">شرح کالا و مشخصات</th>
          <th style="width:58px;">تعداد</th>
          <th style="width:125px;text-align:left;">مبلغ واحد</th>
          <th style="width:105px;text-align:left;">تخفیف</th>
          <th style="width:130px;text-align:left;">مبلغ کل</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="2" style="text-align:right;">جمع اقلام فاکتور</td>
          <td class="c-center num">${toPersianDigits(totalItemsQty)}</td>
          <td colspan="2" style="text-align:left;color:#475569;">مبلغ قابل پرداخت نهایی</td>
          <td class="c-left num" style="font-size:13px;">${formatToman(totalPayable)}</td>
        </tr>
      </tfoot>
    </table>

    <div class="summary">
      <div class="notes">
        <div style="font-weight:800;color:#0f172a;margin-bottom:4px;">شرایط ارسال و پرداخت</div>
        <div>• روش ارسال انتخابی: <strong>${escapeHtml(shippingMethodLabel)}</strong></div>
        <div>• روش پرداخت انتخابی: <strong>${escapeHtml(paymentMethodLabel)}</strong></div>
        <div>• کالاهای کارکرده پیش از تحویل توسط فروشگاه بررسی فنی می‌شوند.</div>
        ${settings.showDemoNotice ? '<div>• لطفاً موجودی و قیمت نهایی را با فروشگاه هماهنگ کنید.</div>' : ''}
      </div>
      <div class="totals">
        <div class="totals-row"><span>جمع کل قبل از تخفیف:</span><span class="num" style="font-weight:600;">${formatToman(subtotalBeforeDiscount)}</span></div>
        <div class="totals-row discount-cell"><span>مجموع تخفیف کالاها:</span><span class="num" style="font-weight:600;">${formatToman(totalDiscount)}</span></div>
        <div class="totals-row"><span>هزینه ارسال:</span><span class="num" style="color:${shippingFee === 0 ? '#047857' : '#0f172a'};font-weight:600;">${escapeHtml(shippingText)}</span></div>
        <div class="totals-row totals-final"><span>مبلغ قابل پرداخت:</span><span class="num">${formatToman(totalPayable)}</span></div>
      </div>
    </div>

    <div class="footer-sign">
      <div class="stamp">مهر و تایید رسمی موبایل سارانی (پاناتل)<br/><span dir="ltr" class="num" style="font-size:10px;font-weight:500;color:#475569;">${escapeHtml(invoice.invoiceNumber)}</span></div>
      <div style="font-size:12px;color:#475569;">امضا و تایید خریدار: .................................</div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${isOfficial ? 'sarani-invoice' : 'sarani-proforma'}-${invoice.invoiceNumber}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onDownloadSuccess(invoice.type);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 print-modal-shell"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/55 dark:bg-black/75 backdrop-blur-xs no-print"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[92vh] flex flex-col print-modal-card">
        {/* Top Action Toolbar (Hidden when printing) */}
        <div className="no-print px-5 py-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isOfficial
                  ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400'
                  : 'bg-blue-100 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-400'
              }`}
            >
              {isOfficial ? (
                <FileCheck2 className="w-5 h-5" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
            </span>
            <div>
              <h2
                id="invoice-modal-title"
                className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-white"
              >
                {docTitle}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                چاپ استاندارد A4 و خروجی PDF با فونت فارسی Vazirmatn و تراز دقیق جدول
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="h-9 px-3.5 rounded-xl bg-[#0F172A] dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap border border-transparent dark:border-slate-700"
            >
              <Printer className="w-4 h-4" />
              <span>چاپ / ذخیره PDF</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="h-9 px-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>ذخیره فایل فاکتور</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="بستن فاکتور"
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Official Invoice Sheet */}
        <div className="overflow-y-auto p-5 sm:p-7 bg-white dark:bg-slate-950/60 text-[#0F172A]">
          <div className="print-invoice-sheet rounded-2xl border border-slate-300 p-5 sm:p-6 space-y-5 bg-white text-[#0F172A]">
            {/* Official Header */}
            <div className="print-avoid-break flex flex-col sm:flex-row print:flex-row sm:items-center print:items-center justify-between gap-4 pb-4 border-b-2 border-[#0F172A]">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl bg-[#0F172A] text-white flex items-center justify-center font-extrabold text-xl shrink-0">
                  {settings.storeName.trim().charAt(0) || 'س'}
                </span>
                <div>
                  <div className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                    فروشگاه {settings.storeName}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    {settings.tagline}
                  </div>
                </div>
              </div>

              <div className="sm:text-center print:text-center">
                <div className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                  {docTitle}
                </div>
                <div
                  className={`text-xs font-semibold mt-0.5 ${
                    isOfficial ? 'text-emerald-700' : 'text-[#2563EB]'
                  }`}
                >
                  {isOfficial
                    ? 'وضعیت: ثبت نهایی و تاییدشده'
                    : 'پیش‌فاکتور استعلامی'}
                </div>
              </div>

              <div className="text-xs space-y-1 sm:text-left print:text-left tabular-nums text-slate-700 shrink-0">
                <div>
                  شماره سند:{' '}
                  <span dir="ltr" className="font-extrabold text-[#0F172A]">
                    {invoice.invoiceNumber}
                  </span>
                </div>
                <div>
                  تاریخ صدور:{' '}
                  <span className="font-bold text-[#0F172A]">{invoice.issuedAt}</span>
                </div>
              </div>
            </div>

            {/* Seller & Buyer Info */}
            <div className="print-avoid-break grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-300/90 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                <div className="font-extrabold text-[13px] text-[#0F172A] pb-1.5 border-b border-slate-200">
                  مشخصات فروشنده
                </div>
                <div>نام واحد صنفی: فروشگاه تخصصی {settings.storeName}</div>
                <div className="tabular-nums">
                  تلفن پشتیبانی: {settings.phoneLandline} · {settings.phoneMobile}
                </div>
                <div>نشانی: {settings.address}</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-300/90 space-y-2 text-xs text-slate-700 leading-relaxed">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                  <span className="font-extrabold text-[13px] text-[#0F172A]">
                    مشخصات خریدار
                  </span>
                  <span className="no-print text-[11px] text-[#2563EB] font-medium">
                    قابل ویرایش پیش از چاپ
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 no-print">
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="نام و نام خانوادگی"
                    className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                  <input
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="شماره تماس"
                    className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-xs tabular-nums focus:outline-none focus:border-[#2563EB]"
                  />
                  <input
                    type="text"
                    value={buyerNationalId}
                    onChange={(e) => setBuyerNationalId(e.target.value)}
                    placeholder="کد ملی / شناسه (اختیاری)"
                    className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-xs tabular-nums focus:outline-none focus:border-[#2563EB]"
                  />
                  <input
                    type="text"
                    value={buyerAddress}
                    onChange={(e) => setBuyerAddress(e.target.value)}
                    placeholder="نشانی تحویل"
                    className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                {/* Print-only clean buyer summary */}
                <div className="hidden print:block space-y-1">
                  <div>نام خریدار: {buyerName.trim() || 'مشتری گرامی'}</div>
                  <div className="tabular-nums">شماره تماس: {buyerPhone.trim() || '—'}</div>
                  {buyerNationalId.trim() && (
                    <div className="tabular-nums">
                      کد ملی / شناسه: {toPersianDigits(buyerNationalId.trim())}
                    </div>
                  )}
                  <div>نشانی تحویل: {buyerAddress.trim() || '—'}</div>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto print:overflow-visible rounded-xl border border-slate-300">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0F172A] text-white">
                    <th className="py-2.5 px-2.5 text-center font-bold border-l border-slate-700 w-11">
                      ردیف
                    </th>
                    <th className="py-2.5 px-3 text-right font-bold border-l border-slate-700">
                      شرح کالا و مشخصات
                    </th>
                    <th className="py-2.5 px-2.5 text-center font-bold border-l border-slate-700 w-14">
                      تعداد
                    </th>
                    <th className="py-2.5 px-3 text-left font-bold border-l border-slate-700 whitespace-nowrap">
                      مبلغ واحد
                    </th>
                    <th className="py-2.5 px-3 text-left font-bold border-l border-slate-700 whitespace-nowrap">
                      تخفیف
                    </th>
                    <th className="py-2.5 px-3 text-left font-bold whitespace-nowrap">
                      مبلغ کل
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, idx) => {
                    const unitOriginal =
                      item.product.originalPrice ?? item.product.price;
                    const unitDiscount = Math.max(
                      0,
                      unitOriginal - item.product.price
                    );
                    const lineTotal = item.product.price * item.quantity;

                    return (
                      <tr
                        key={`${item.product.id}-${item.variant}`}
                        className="border-t border-slate-300 even:bg-slate-50/70"
                      >
                        <td className="py-2.5 px-2.5 text-center font-semibold tabular-nums text-slate-600 border-l border-slate-200">
                          {toPersianDigits(idx + 1)}
                        </td>
                        <td className="py-2.5 px-3 border-l border-slate-200">
                          <div className="font-bold text-[#0F172A] leading-snug">
                            {item.product.title}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            مدل/رنگ: {item.variant} · برند:{' '}
                            <span dir="ltr">{item.product.brand}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 text-center font-bold tabular-nums border-l border-slate-200">
                          {toPersianDigits(item.quantity)}
                        </td>
                        <td className="py-2.5 px-3 text-left tabular-nums text-slate-700 border-l border-slate-200 whitespace-nowrap">
                          {formatToman(unitOriginal)}
                        </td>
                        <td className="py-2.5 px-3 text-left tabular-nums text-[#C2410C] border-l border-slate-200 whitespace-nowrap">
                          {unitDiscount > 0
                            ? formatToman(unitDiscount * item.quantity)
                            : '۰ تومان'}
                        </td>
                        <td className="py-2.5 px-3 text-left font-extrabold tabular-nums text-[#0F172A] whitespace-nowrap">
                          {formatToman(lineTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100 border-t-2 border-[#0F172A] font-extrabold text-[#0F172A]">
                    <td colSpan={2} className="py-2.5 px-3 text-right border-l border-slate-300">
                      جمع اقلام فاکتور
                    </td>
                    <td className="py-2.5 px-2.5 text-center tabular-nums border-l border-slate-300">
                      {toPersianDigits(totalItemsQty)}
                    </td>
                    <td colSpan={2} className="py-2.5 px-3 text-left text-slate-600 font-semibold border-l border-slate-300">
                      مبلغ نهایی قابل پرداخت
                    </td>
                    <td className="py-2.5 px-3 text-left tabular-nums whitespace-nowrap text-[13px]">
                      {formatToman(totalPayable)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Totals & Notes */}
            <div className="print-avoid-break grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-7 print:col-span-7 p-3.5 rounded-xl border border-slate-200 bg-white space-y-1.5 text-[11px] text-slate-600 leading-relaxed">
                <div className="flex items-center gap-1.5 font-bold text-xs text-[#0F172A]">
                  <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                  <span>شرایط ارسال و پرداخت فاکتور</span>
                </div>
                <ul className="space-y-1 pr-4 list-disc">
                  <li>
                    روش ارسال انتخابی: <span className="font-bold text-[#0F172A]">{shippingMethodLabel}</span>
                  </li>
                  <li>
                    روش پرداخت: <span className="font-bold text-[#0F172A]">{paymentMethodLabel}</span>
                  </li>
                  <li>
                    کالاهای کارکرده پیش از تحویل در فروشگاه بررسی فنی می‌شوند؛ جهت هماهنگی نهایی با فروشگاه تماس بگیرید.
                  </li>
                </ul>
              </div>

              <div className="md:col-span-5 print:col-span-5 p-3.5 rounded-xl bg-slate-50 border border-slate-300/90 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>جمع کل قبل از تخفیف</span>
                  <span className="tabular-nums font-semibold">
                    {formatToman(subtotalBeforeDiscount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#C2410C]">
                  <span>مجموع تخفیف کالاها</span>
                  <span className="tabular-nums font-semibold">
                    {formatToman(totalDiscount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>هزینه ارسال</span>
                  <span
                    className={`font-semibold tabular-nums ${
                      shippingFee === 0 ? 'text-emerald-700' : 'text-[#0F172A]'
                    }`}
                  >
                    {shippingText}
                  </span>
                </div>
                <div className="pt-2 border-t-2 border-[#0F172A] flex items-center justify-between">
                  <span className="font-extrabold text-[#0F172A]">
                    مبلغ قابل پرداخت
                  </span>
                  <span className="text-sm sm:text-base font-extrabold text-[#0F172A] tabular-nums">
                    {formatToman(totalPayable)}
                  </span>
                </div>
              </div>
            </div>

            {/* Official Stamp & Signature Row */}
            <div className="print-avoid-break pt-4 border-t border-slate-300 flex flex-col sm:flex-row print:flex-row items-center justify-between gap-4">
              <div className="px-5 py-2.5 rounded-xl border-2 border-dashed border-[#2563EB]/60 bg-blue-50/50 text-center">
                <div className="text-xs font-extrabold text-[#1E40AF]">
                  مهر و تایید رسمی موبایل سارانی (پاناتل)
                </div>
                <div
                  dir="ltr"
                  className="text-[11px] text-slate-600 mt-0.5 tabular-nums"
                >
                  {invoice.invoiceNumber}
                </div>
              </div>

              <div className="text-xs text-slate-600">
                امضا و تایید خریدار: ...........................................
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
