import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  PackageCheck,
  Search,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { CartItem } from './CartDrawer';
import { formatToman, toPersianDigits } from '../utils/formatters';

export interface SavedOrderRecord {
  orderNumber: string;
  issuedAt: string;
  items: CartItem[];
  totalAmount: number;
  shippingLabel: string;
  paymentLabel: string;
  statusStep: 1 | 2 | 3 | 4;
}

interface OrderTrackingModalProps {
  isOpen: boolean;
  orders: SavedOrderRecord[];
  onClose: () => void;
}

const TRACKING_STEPS = [
  { step: 1, title: 'ثبت سفارش', desc: 'دریافت مشخصات و صدور فاکتور', icon: ClipboardList },
  { step: 2, title: 'بررسی کالا', desc: 'تست سلامت و بسته‌بندی ایمن', icon: ShieldCheck },
  { step: 3, title: 'آماده ارسال', desc: 'تحویل به پیک یا پست', icon: Truck },
  { step: 4, title: 'تحویل نهایی', desc: 'تایید دریافت توسط خریدار', icon: PackageCheck },
] as const;

function normalizeTrackingDigits(str: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return str
    .trim()
    .toUpperCase()
    .replace(/[۰-۹]/g, (d) => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)));
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  isOpen,
  orders,
  onClose,
}) => {
  const [trackingInput, setTrackingInput] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<SavedOrderRecord | null>(null);
  const [notFoundMessage, setNotFoundMessage] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNotFoundMessage(false);
      if (orders.length > 0) {
        setSelectedOrder(orders[0]);
      } else {
        setSelectedOrder(null);
      }
    }
  }, [isOpen, orders]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const normQuery = normalizeTrackingDigits(trackingInput);
    if (!normQuery) return;

    const match = orders.find((order) => {
      const normCode = normalizeTrackingDigits(order.orderNumber);
      return normCode === normQuery || normCode.endsWith(normQuery);
    });

    if (match) {
      setSelectedOrder(match);
      setNotFoundMessage(false);
    } else {
      setSelectedOrder(null);
      setNotFoundMessage(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#0D0F12]/55 dark:bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl bg-white dark:bg-[#15181F] rounded-3xl shadow-2xl border border-[#E5E1D8] dark:border-[#262B36] overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 border-b border-[#E5E1D8] dark:border-[#262B36] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Truck className="w-5 h-5 text-[#1E6B52] dark:text-[#5FB596]" />
            <h2
              id="tracking-modal-title"
              className="text-base font-extrabold text-[#111318] dark:text-[#F4F3EF]"
            >
              پیگیری وضعیت سفارش
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پیگیری سفارش"
            className="w-10 h-10 rounded-xl text-[#6E7785] hover:bg-[#F7F6F2] dark:hover:bg-[#0D0F12] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Tracking Search Input */}
          <form onSubmit={handleTrackSearch} className="space-y-2.5">
            <label
              htmlFor="tracking-code-input"
              className="block text-xs font-bold text-[#111318] dark:text-[#F4F3EF]"
            >
              شماره سفارش یا کد فاکتور را وارد کنید:
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#6E7785] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="tracking-code-input"
                  type="text"
                  dir="ltr"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  placeholder="کد فاکتور ثبت‌شده..."
                  className="w-full h-11 pr-9 pl-3 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] focus:border-[#B07D4F] text-xs sm:text-sm text-right text-[#111318] dark:text-[#F4F3EF] placeholder:text-[#6E7785] font-semibold tabular-nums focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs sm:text-sm font-extrabold transition-colors shrink-0"
              >
                استعلام
              </button>
            </div>
            <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF]">
              پس از ثبت سفارش یا پیش‌فاکتور در این مرورگر، کد پیگیری شما در این بخش قابل مشاهده است.
            </p>
          </form>

          {/* Saved Orders Pills */}
          {orders.length > 0 ? (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#6E7785] dark:text-[#9CA3AF]">
                سفارش‌های اخیر ثبت‌شده در این مرورگر:
              </div>
              <div className="flex flex-wrap gap-2">
                {orders.map((ord) => {
                  const active = selectedOrder?.orderNumber === ord.orderNumber;
                  return (
                    <button
                      key={ord.orderNumber}
                      type="button"
                      onClick={() => {
                        setSelectedOrder(ord);
                        setNotFoundMessage(false);
                      }}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border tabular-nums transition-colors ${
                        active
                          ? 'bg-[#EAB308] border-[#EAB308] text-[#111318]'
                          : 'bg-[#F7F6F2] dark:bg-[#0D0F12] border-[#E5E1D8] dark:border-[#262B36] text-[#111318] dark:text-[#F4F3EF] hover:border-[#B07D4F]'
                      }`}
                    >
                      <span dir="ltr">{ord.orderNumber}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            !notFoundMessage && (
              <div className="rounded-2xl border border-dashed border-[#E5E1D8] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0D0F12]/50 p-6 text-center space-y-1.5">
                <p className="text-sm font-bold text-[#111318] dark:text-[#F4F3EF]">
                  هنوز سفارشی در این مرورگر ثبت نشده است
                </p>
                <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                  برای پیگیری سفارش‌های ارسالی از طریق واتساپ، شماره فاکتور خود را در بالا وارد کنید یا با فروشگاه در ارتباط باشید.
                </p>
              </div>
            )
          )}

          {notFoundMessage && (
            <div className="p-4 rounded-2xl bg-[#DC2626]/10 border border-[#DC2626]/30 text-xs font-semibold text-[#DC2626]">
              سفارشی با این کد در سوابق این مرورگر یافت نشد. لطفاً کد فاکتور واردشده را بررسی کنید.
            </div>
          )}

          {/* Selected Order Timeline */}
          {selectedOrder && (
            <div className="rounded-2xl border border-[#E5E1D8] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0D0F12] p-4 sm:p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#E5E1D8] dark:border-[#262B36]">
                <div>
                  <div className="text-[11px] text-[#6E7785]">شماره پیگیری سفارش</div>
                  <div
                    dir="ltr"
                    className="text-sm sm:text-base font-extrabold text-[#111318] dark:text-[#F4F3EF] tabular-nums mt-0.5 text-right"
                  >
                    {selectedOrder.orderNumber}
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-[11px] text-[#6E7785]">تاریخ ثبت</div>
                  <div className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF] tabular-nums mt-0.5">
                    {selectedOrder.issuedAt}
                  </div>
                </div>
              </div>

              {/* 4-Step Visual Progress */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {TRACKING_STEPS.map((item) => {
                  const Icon = item.icon;
                  const completed = selectedOrder.statusStep >= item.step;
                  const isCurrent = selectedOrder.statusStep === item.step;
                  return (
                    <div
                      key={item.step}
                      className={`p-3 rounded-2xl border transition-colors ${
                        completed
                          ? 'bg-white dark:bg-[#15181F] border-[#1E6B52]/40 shadow-xs'
                          : 'bg-[#EFECE5]/60 dark:bg-[#15181F]/40 border-[#E5E1D8] dark:border-[#262B36] opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                            isCurrent
                              ? 'bg-[#EAB308] text-[#111318]'
                              : completed
                                ? 'bg-[#1E6B52] text-white'
                                : 'bg-[#E5E1D8] dark:bg-[#262B36] text-[#6E7785]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        {completed && (
                          <CheckCircle2
                            className={`w-4 h-4 ${
                              isCurrent ? 'text-[#B07D4F] dark:text-[#EAB308]' : 'text-[#1E6B52] dark:text-[#5FB596]'
                            }`}
                          />
                        )}
                      </div>
                      <div className="text-xs font-extrabold text-[#111318] dark:text-[#F4F3EF]">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-[#6E7785] dark:text-[#9CA3AF] mt-0.5 leading-snug">
                        {item.desc}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivery, Payment & Total Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-1">
                <div className="p-2.5 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36]">
                  <div className="text-[10px] text-[#6E7785]">روش ارسال</div>
                  <div className="font-bold text-[#111318] dark:text-[#F4F3EF] mt-0.5">
                    {selectedOrder.shippingLabel}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36]">
                  <div className="text-[10px] text-[#6E7785]">روش پرداخت</div>
                  <div className="font-bold text-[#111318] dark:text-[#F4F3EF] mt-0.5">
                    {selectedOrder.paymentLabel}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36]">
                  <div className="text-[10px] text-[#6E7785]">مبلغ فاکتور</div>
                  <div className="font-extrabold text-[#111318] dark:text-[#EAB308] tabular-nums mt-0.5">
                    {formatToman(selectedOrder.totalAmount)}
                  </div>
                </div>
              </div>

              {selectedOrder.items.length > 0 && (
                <div className="text-xs text-[#6E7785] dark:text-[#9CA3AF] space-y-1 pt-1">
                  <div className="font-bold text-[#111318] dark:text-[#F4F3EF]">اقلام این سفارش:</div>
                  <ul className="space-y-1">
                    {selectedOrder.items.map((item) => (
                      <li
                        key={`${item.product.id}-${item.variant}`}
                        className="flex items-center justify-between gap-2 text-[11px]"
                      >
                        <span className="truncate">
                          {item.product.title} ({item.variant})
                        </span>
                        <span className="font-bold text-[#111318] dark:text-[#F4F3EF] tabular-nums shrink-0">
                          {toPersianDigits(item.quantity)} عدد
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
