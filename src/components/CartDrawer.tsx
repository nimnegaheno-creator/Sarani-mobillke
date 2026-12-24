import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  FileText,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  PAYMENT_OPTIONS,
  PaymentOption,
  Product,
  SHIPPING_OPTIONS,
  ShippingOption,
  getCartComplementaryAccessories,
} from '../data/storeData';
import { formatToman, toPersianDigits } from '../utils/formatters';
import { buildWhatsAppUrl } from '../utils/storeSettings';
import { ProductVisual } from './ProductVisual';

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  selectedShippingId: ShippingOption['id'];
  selectedPaymentId: PaymentOption['id'];
  onShippingChange: (id: ShippingOption['id']) => void;
  onPaymentChange: (id: PaymentOption['id']) => void;
  onClose: () => void;
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onAddToCart: (product: Product, variant: string) => void;
  onIssueProforma: () => void;
  onCheckout?: () => void;
  whatsappNumber?: string;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  selectedShippingId,
  selectedPaymentId,
  onShippingChange,
  onPaymentChange,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onAddToCart,
  onIssueProforma,
  whatsappNumber,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerCity, setCustomerCity] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotalAmount = items.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const selectedShipping =
    SHIPPING_OPTIONS.find((opt) => opt.id === selectedShippingId) ??
    SHIPPING_OPTIONS[0];
  const selectedPayment =
    PAYMENT_OPTIONS.find((opt) => opt.id === selectedPaymentId) ??
    PAYMENT_OPTIONS[0];
  const isFreeShipping =
    selectedShipping.fee === 0 ||
    (selectedShipping.freeThreshold !== undefined &&
      subtotalAmount >= selectedShipping.freeThreshold);
  const shippingFee = items.length === 0 || isFreeShipping ? 0 : selectedShipping.fee;
  const finalAmount = subtotalAmount + shippingFee;

  const whatsappOrderMessage =
    items.length > 0
      ? [
          'سلام، می‌خواهم این سبد خرید را از موبایل سارانی (پاناتل) ثبت کنم:',
          '',
          ...items.map((item, idx) => {
            const lineTotal = item.product.price * item.quantity;
            return `${toPersianDigits(idx + 1)}. ${item.product.title}\n   مدل/رنگ: ${item.variant}\n   تعداد: ${toPersianDigits(item.quantity)} × ${formatToman(item.product.price)} = ${formatToman(lineTotal)}`;
          }),
          '',
          `روش ارسال: ${selectedShipping.label}`,
          `روش پرداخت: ${selectedPayment.label}`,
          ...(customerName.trim() ? [`نام مشتری: ${customerName.trim()}`] : []),
          ...(customerPhone.trim() ? [`شماره تماس: ${customerPhone.trim()}`] : []),
          ...(customerCity.trim() ? [`شهر / نشانی: ${customerCity.trim()}`] : []),
          `جمع کل اقلام (${toPersianDigits(totalCount)} کالا): ${formatToman(finalAmount)}`,
          '',
          'لطفاً موجودی و هزینه نهایی ارسال را اعلام کنید.',
        ].join('\n')
      : '';
  const whatsappCheckoutUrl =
    items.length > 0 && whatsappNumber
      ? buildWhatsAppUrl(whatsappNumber, whatsappOrderMessage)
      : null;

  const crossSellItems =
    items.length > 0
      ? getCartComplementaryAccessories(items.map((item) => item.product.id))
      : [];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end no-print"
      role="dialog"
      aria-modal="true"
      aria-label="سبد خرید"
    >
      <div
        className="fixed inset-0 bg-[#0D0F12]/55 dark:bg-black/75 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <aside className="relative z-10 w-full max-w-md bg-white dark:bg-[#15181F] h-full shadow-2xl border-r border-[#E5E1D8] dark:border-[#262B36] flex flex-col">
        {/* Drawer Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E1D8] dark:border-[#262B36] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#EFE6D5] dark:bg-[#0D0F12] border border-[#D4B483]/45 dark:border-[#262B36] text-[#111318] dark:text-[#EAB308] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4.5 h-4.5" strokeWidth={1.9} />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[#111318] dark:text-[#F4F3EF] leading-tight">
                سبد خرید
              </h2>
              <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF] tabular-nums">
                {toPersianDigits(totalCount)} کالا انتخاب شده
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن سبد خرید"
            className="w-11 h-11 rounded-xl text-[#6E7785] hover:bg-[#F7F6F2] dark:hover:bg-[#0D0F12] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items + Cross-Sell + Delivery/Payment Selectors */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-[#EFE6D5]/70 dark:bg-[#0D0F12] text-[#B07D4F] dark:text-[#D4B483] flex items-center justify-center">
                <ShoppingBag className="w-8 h-8" strokeWidth={1.6} />
              </div>
              <p className="text-sm font-extrabold text-[#111318] dark:text-[#F4F3EF]">
                سبد خرید شما در حال حاضر خالی است
              </p>
              <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF] max-w-xs leading-relaxed">
                از کاتالوگ محصولات یا بخش کالاهای کارکرده تست‌شده، کالاهای مورد نظر خود را به سبد خرید اضافه کنید.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 h-11 px-6 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors"
              >
                بازگشت به فروشگاه
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.variant}`}
                    className="p-3 rounded-2xl border border-[#E5E1D8] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0D0F12]/70 flex gap-3"
                  >
                    <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#E5E1D8] dark:border-[#262B36] bg-white dark:bg-[#15181F] shrink-0">
                      <ProductVisual
                        kind={item.product.visualKind}
                        imageUrl={item.product.imageUrl}
                        title={item.product.title}
                        brand={item.product.brand}
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs sm:text-sm font-bold text-[#111318] dark:text-[#F4F3EF] leading-snug line-clamp-2">
                            {item.product.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.product.id, item.variant)}
                            aria-label={`حذف ${item.product.title}`}
                            className="w-9 h-9 -mt-1 -ml-1 rounded-lg text-[#6E7785] hover:text-[#DC2626] hover:bg-[#DC2626]/10 flex items-center justify-center transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF] mt-0.5 truncate">
                          {item.variant}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        {/* Quantity Stepper */}
                        <div className="flex items-center gap-0.5 bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] rounded-xl p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, item.variant, 1)}
                            aria-label="افزایش تعداد"
                            className="w-9 h-9 rounded-lg hover:bg-[#F7F6F2] dark:hover:bg-[#0D0F12] flex items-center justify-center text-[#111318] dark:text-[#F4F3EF] transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <span className="w-7 text-center text-xs font-extrabold tabular-nums text-[#111318] dark:text-[#F4F3EF]">
                            {toPersianDigits(item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, item.variant, -1)}
                            aria-label="کاهش تعداد"
                            className="w-9 h-9 rounded-lg hover:bg-[#F7F6F2] dark:hover:bg-[#0D0F12] flex items-center justify-center text-[#111318] dark:text-[#F4F3EF] transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="text-xs sm:text-sm font-extrabold text-[#111318] dark:text-[#F4F3EF] tabular-nums whitespace-nowrap">
                          {formatToman(item.product.price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Cross-Sell Complementary Suggestions */}
              {crossSellItems.length > 0 && (
                <div className="pt-3 border-t border-[#EFECE5] dark:border-[#262B36] space-y-2.5">
                  <div className="text-xs font-extrabold text-[#111318] dark:text-[#F4F3EF]">
                    پیشنهاد تکمیل خرید
                  </div>
                  <div className="space-y-2">
                    {crossSellItems.map((acc) => (
                      <div
                        key={acc.id}
                        className="p-2.5 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12]/70 border border-[#E5E1D8] dark:border-[#262B36] flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#E5E1D8] dark:border-[#262B36] bg-white dark:bg-[#15181F] shrink-0">
                            <ProductVisual
                              kind={acc.visualKind}
                              imageUrl={acc.imageUrl}
                              title={acc.title}
                              brand={acc.brand}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF] truncate">
                              {acc.title}
                            </div>
                            <div className="text-xs font-semibold text-[#6E7785] dark:text-[#9CA3AF] tabular-nums mt-0.5">
                              {formatToman(acc.price)}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onAddToCart(acc, acc.variants[0] ?? 'نسخه استاندارد')
                          }
                          className="h-9 px-3 rounded-lg bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors flex items-center gap-1 shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>افزودن</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Delivery & Payment Selectors */}
              <div className="pt-3 space-y-4 border-t border-[#EFECE5] dark:border-[#262B36]">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#111318] dark:text-[#F4F3EF]">
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-[#1E6B52] dark:text-[#5FB596]" />
                      نحوه ارسال
                    </span>
                    <span className="text-xs font-medium text-[#6E7785] dark:text-[#9CA3AF]">
                      هماهنگی با فروشگاه
                    </span>
                  </div>
                  <div className="space-y-2">
                    {SHIPPING_OPTIONS.map((opt) => {
                      const active = selectedShippingId === opt.id;
                      const free =
                        opt.fee === 0 ||
                        (opt.freeThreshold !== undefined &&
                          subtotalAmount >= opt.freeThreshold);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onShippingChange(opt.id)}
                          className={`w-full min-h-[48px] p-3 rounded-xl border text-right transition-colors flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-[#EFE6D5]/70 dark:bg-[#D4B483]/12 border-[#B07D4F] dark:border-[#D4B483]'
                              : 'bg-white dark:bg-[#0D0F12]/60 border-[#E5E1D8] dark:border-[#262B36] hover:border-[#D4B483]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF]">
                              {opt.label}
                            </div>
                            <div className="text-xs text-[#6E7785] dark:text-[#9CA3AF] mt-0.5">{opt.eta}</div>
                          </div>
                          <span className={`text-xs font-semibold tabular-nums shrink-0 ${free ? 'text-[#1E6B52] dark:text-[#5FB596]' : 'text-[#111318] dark:text-[#F4F3EF]'}`}>
                            {free ? 'هماهنگی' : formatToman(opt.fee)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#111318] dark:text-[#F4F3EF]">
                    <CreditCard className="w-4 h-4 text-[#B07D4F] dark:text-[#D4B483]" />
                    <span>روش پرداخت</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const active = selectedPaymentId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onPaymentChange(opt.id)}
                          className={`w-full min-h-[48px] p-3 rounded-xl border text-right transition-colors ${
                            active
                              ? 'bg-[#EFE6D5]/70 dark:bg-[#D4B483]/12 border-[#B07D4F] dark:border-[#D4B483]'
                              : 'bg-white dark:bg-[#0D0F12]/60 border-[#E5E1D8] dark:border-[#262B36] hover:border-[#D4B483]'
                          }`}
                        >
                          <div className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF]">
                            {opt.label}
                          </div>
                          <div className="text-xs text-[#6E7785] dark:text-[#9CA3AF] mt-0.5">{opt.hint}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Short Customer Info Form */}
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF]">
                    مشخصات کوتاه ثبت سفارش
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="نام و نام خانوادگی"
                      aria-label="نام و نام خانوادگی"
                      className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D0F12]/70 border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs text-[#111318] dark:text-[#F4F3EF] focus:outline-none"
                    />
                    <input
                      type="tel"
                      dir="ltr"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="09123456789"
                      aria-label="شماره تماس"
                      className="h-10 px-3 rounded-xl bg-white dark:bg-[#0D0F12]/70 border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs tabular-nums text-[#111318] dark:text-[#F4F3EF] focus:outline-none text-right"
                    />
                  </div>
                  <input
                    type="text"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    placeholder="شهر و نشانی کوتاه تحویل (اختیاری)"
                    aria-label="شهر و نشانی کوتاه"
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#0D0F12]/70 border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs text-[#111318] dark:text-[#F4F3EF] focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer: WhatsApp-only checkout + Invoice Preview */}
        {items.length > 0 && (
          <div className="px-4 sm:px-5 pt-4 pb-[calc(16px+env(safe-area-inset-bottom))] border-t border-[#E5E1D8] dark:border-[#262B36] bg-white dark:bg-[#15181F] space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                <span>هزینه ارسال</span>
                <span className="font-semibold tabular-nums text-[#111318] dark:text-[#F4F3EF]">
                  {shippingFee === 0 ? 'هماهنگی با فروشگاه' : formatToman(shippingFee)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#111318] dark:text-[#F4F3EF]">
                  جمع اقلام
                </span>
                <span className="text-lg font-extrabold text-[#111318] dark:text-[#F4F3EF] tabular-nums">
                  {formatToman(finalAmount)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {whatsappCheckoutUrl ? (
                <a
                  href={whatsappCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 px-5 rounded-xl bg-[#1E6B52] hover:bg-[#175541] text-white text-sm font-extrabold transition-colors shadow-xs flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4.5 h-4.5 shrink-0" />
                  <span>تکمیل و ارسال سبد خرید در واتساپ</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onIssueProforma}
                  className="w-full h-12 px-5 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-sm font-extrabold transition-colors flex items-center justify-center gap-2"
                >
                  <FileText className="w-4.5 h-4.5 shrink-0" />
                  <span>مشاهده و ثبت فاکتور</span>
                </button>
              )}

              <button
                type="button"
                onClick={onIssueProforma}
                className="w-full h-11 px-5 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] hover:bg-[#EFE6D5] dark:hover:bg-[#1E222B] text-[#111318] dark:text-[#F4F3EF] border border-[#E5E1D8] dark:border-[#262B36] text-xs font-bold transition-colors flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4 text-[#B07D4F] dark:text-[#D4B483] shrink-0" />
                <span>پیش‌نمایش فاکتور (چاپ و ذخیره)</span>
              </button>

              {whatsappCheckoutUrl && (
                <p className="text-center text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                  پیام سفارش با جزئیات کامل در واتساپ آماده ارسال می‌شود.
                </p>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

