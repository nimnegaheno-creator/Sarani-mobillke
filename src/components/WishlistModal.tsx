import React, { useEffect } from 'react';
import { Heart, Plus, Trash2, X } from 'lucide-react';
import { Product } from '../data/storeData';
import { formatToman, toPersianDigits } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';

interface WishlistModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, variant: string, sourceEl?: HTMLElement | null) => void;
  onRemoveWishlist: (product: Product) => void;
}

export const WishlistModal: React.FC<WishlistModalProps> = ({
  isOpen,
  products,
  onClose,
  onQuickView,
  onAddToCart,
  onRemoveWishlist,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#0D0F12]/55 dark:bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl bg-white dark:bg-[#15181F] rounded-3xl shadow-2xl border border-[#E5E1D8] dark:border-[#262B36] overflow-hidden max-h-[88vh] flex flex-col">
        <div className="px-5 py-4 border-b border-[#E5E1D8] dark:border-[#262B36] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#DC2626] fill-[#DC2626]" />
            <h2
              id="wishlist-modal-title"
              className="text-base font-extrabold text-[#111318] dark:text-[#F4F3EF]"
            >
              لیست علاقه‌مندی‌ها ({toPersianDigits(products.length)} کالا)
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن لیست علاقه‌مندی‌ها"
            className="p-2 rounded-xl text-[#6E7785] hover:bg-[#F7F6F2] dark:hover:bg-[#0D0F12] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {products.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#DC2626]/10 text-[#DC2626] flex items-center justify-center">
                <Heart className="w-7 h-7" />
              </div>
              <p className="text-sm font-bold text-[#111318] dark:text-[#F4F3EF]">
                هنوز کالایی به علاقه‌مندی‌ها اضافه نکرده‌اید
              </p>
              <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF] max-w-xs mx-auto leading-relaxed">
                با زدن آیکون قلب روی کارت هر محصول، کالاهای مورد نظر خود را برای مقایسه یا خرید بعدی ذخیره کنید.
              </p>
            </div>
          ) : (
            products.map((product) => {
              const inStock = product.inStock !== false;
              const defaultVariant = product.variants[0] ?? 'نسخه استاندارد';

              return (
                <div
                  key={product.id}
                  data-fly-card
                  className="p-3 rounded-2xl border border-[#E5E1D8] dark:border-[#262B36] bg-[#F7F6F2] dark:bg-[#0D0F12] flex items-center justify-between gap-3"
                >
                  <div
                    onClick={() => {
                      onClose();
                      onQuickView(product);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onClose();
                        onQuickView(product);
                      }
                    }}
                    className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer text-right"
                  >
                    <div data-fly-cover className="w-16 h-16 rounded-xl overflow-hidden border border-[#E5E1D8] dark:border-[#262B36] bg-white dark:bg-[#15181F] shrink-0">
                      <ProductVisual
                        kind={product.visualKind}
                        imageUrl={product.imageUrl}
                        title={product.title}
                        brand={product.brand}
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div dir="ltr" className="text-[11px] font-semibold text-[#6E7785] text-right">
                        {product.brand}
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-[#111318] dark:text-[#F4F3EF] truncate">
                        {product.title}
                      </h3>
                      <div className="text-xs font-extrabold text-[#111318] dark:text-[#EAB308] tabular-nums">
                        {inStock ? formatToman(product.price) : 'ناموجود موقت'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={!inStock}
                      onClick={(e) => onAddToCart(product, defaultVariant, e.currentTarget)}
                      className={`h-9 px-3 rounded-xl text-xs font-extrabold transition-colors flex items-center gap-1 whitespace-nowrap ${
                        inStock
                          ? 'bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318]'
                          : 'bg-[#EFECE5] dark:bg-[#262B36] text-[#6E7785] cursor-not-allowed'
                      }`}
                    >
                      {inStock && <Plus className="w-3.5 h-3.5" />}
                      <span>{inStock ? 'خرید' : 'ناموجود'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveWishlist(product)}
                      aria-label={`حذف ${product.title} از علاقه‌مندی‌ها`}
                      className="w-9 h-9 rounded-xl border border-[#E5E1D8] dark:border-[#262B36] bg-white dark:bg-[#15181F] text-[#6E7785] hover:text-[#DC2626] hover:border-[#DC2626]/40 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
