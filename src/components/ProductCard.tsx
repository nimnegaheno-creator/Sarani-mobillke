import React from 'react';
import {
  Check,
  GitCompareArrows,
  Heart,
  MessageCircle,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { Product, getProductRating, isComparableProduct } from '../data/storeData';
import { formatToman, toPersianDigits } from '../utils/formatters';
import { buildWhatsAppUrl } from '../utils/storeSettings';
import { buildProductImagePrompt } from '../utils/imagePrompts';
import { usePointerGlow } from '../utils/usePointerGlow';
import { ProductVisual } from './ProductVisual';
import { ImageQuickActions } from './ImageQuickActions';

interface ProductCardProps {
  product: Product;
  isCompared?: boolean;
  isWishlisted?: boolean;
  hasCustomImage?: boolean;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, variant: string, sourceEl?: HTMLElement | null) => void;
  onToggleCompare?: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
  onImportImage?: (key: string, label: string, maxDimension?: number) => void;
  onCopyName?: (text: string) => void;
  onResetImage?: (key: string, label: string) => void;
  whatsappNumber?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isCompared = false,
  isWishlisted = false,
  hasCustomImage = false,
  onQuickView,
  onAddToCart,
  onToggleCompare,
  onToggleWishlist,
  onImportImage,
  onCopyName,
  onResetImage,
  whatsappNumber,
}) => {
  const defaultVariant = product.variants[0] ?? 'نسخه استاندارد';
  const comparable = isComparableProduct(product) && Boolean(onToggleCompare);
  const inStock = product.inStock !== false;
  const { rating, count } = getProductRating(product);
  const waUrl = whatsappNumber
    ? buildWhatsAppUrl(
        whatsappNumber,
        inStock
          ? `سلام، برای سفارش یا استعلام «${product.title}» (${defaultVariant}) به قیمت ${formatToman(product.price)} پیام می‌دهم.`
          : `سلام، می‌خواستم بپرسم «${product.title}» چه زمانی دوباره موجود می‌شود؟`
      )
    : null;

  // Surface up to 3 concise key technical specs cleanly inside the card
  const keySpecs = [
    ...(product.usedReport?.batteryHealth ? [`سلامت باتری: ${product.usedReport.batteryHealth}`] : []),
    ...product.specs.map((s) => s.trim()).filter(Boolean),
  ].slice(0, 3);

  const hasDiscount =
    inStock &&
    Boolean(product.discountPercent && product.discountPercent > 0) &&
    Boolean(product.originalPrice && product.originalPrice > product.price);

  const pointerGlow = usePointerGlow<HTMLElement>();

  const isAppleFlagship =
    product.brand.toLowerCase() === 'apple' && product.categoryId === 'phones-tablets';
  const isUrgentDiscount = Boolean(product.discountPercent && product.discountPercent >= 15);

  return (
    <article
      data-fly-card
      onClick={() => onQuickView(product)}
      onPointerMove={pointerGlow.onPointerMove}
      onPointerLeave={pointerGlow.onPointerLeave}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onQuickView(product);
        }
      }}
      className="group card-float-lift card-spotlight cursor-pointer h-full bg-white dark:bg-[#15181F] rounded-2xl border border-[#E5E1D8] dark:border-[#262B36] shadow-[0_1px_3px_rgba(17,19,24,0.04)] overflow-hidden flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
    >
      <div className="flex flex-col flex-1">
        {/* Square Product Visual Canvas (champagne tint for Apple/flagship) */}
        <div
          data-fly-cover
          className={`relative aspect-square w-full overflow-hidden ${
            isAppleFlagship
              ? 'bg-[#EFE6D5]/55 dark:bg-[#1B1E26]'
              : 'bg-white dark:bg-[#15181F]'
          }`}
        >
          <div className={!inStock ? 'opacity-60 grayscale-[35%] h-full w-full' : 'h-full w-full'}>
            <ProductVisual
              kind={product.visualKind}
              imageUrl={product.imageUrl}
              title={product.title}
              brand={product.brand}
            />
          </div>

          {/* Minimal high-signal badge (urgent red >=15% only, matte jade for standard discounts) */}
          {!inStock ? (
            <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-lg bg-[#111318]/85 text-[#F4F3EF] text-[11px] font-bold">
              ناموجود
            </span>
          ) : product.condition === 'used' ? (
            <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-lg bg-[#1E6B52] text-white text-[11px] font-bold">
              کارکرده
            </span>
          ) : product.discountPercent ? (
            <span
              className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-lg text-white text-[11px] font-extrabold tabular-nums ${
                isUrgentDiscount ? 'bg-[#DC2626]' : 'bg-[#1E6B52]'
              }`}
            >
              {toPersianDigits(product.discountPercent)}٪ تخفیف
            </span>
          ) : null}

          {/* Top-left Wishlist Heart */}
          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(product);
              }}
              aria-pressed={isWishlisted}
              aria-label={isWishlisted ? `حذف ${product.title} از علاقه‌مندی‌ها` : `افزودن ${product.title} به علاقه‌مندی‌ها`}
              className={`absolute top-2.5 left-2.5 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-all duration-200 active:scale-95 cursor-pointer ${
                isWishlisted
                  ? 'bg-[#DC2626] border-[#DC2626] text-white'
                  : 'bg-white/92 dark:bg-[#0D0F12]/85 backdrop-blur-xs border-[#E5E1D8] dark:border-[#262B36] text-[#6E7785] hover:text-[#DC2626] dark:hover:text-red-400'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} strokeWidth={1.75} />
            </button>
          )}

          {/* Minimal 2-Button Edit Overlay: کپی پرامپت + ایمپورت */}
          {onImportImage && (
            <ImageQuickActions
              copyText={product.englishTitle || product.title}
              promptText={buildProductImagePrompt(product)}
              itemLabel={product.title}
              onImport={() => onImportImage(product.id, product.title, 1000)}
              onCopied={onCopyName}
              hasCustomImage={hasCustomImage}
              onReset={onResetImage ? () => onResetImage(product.id, product.title) : undefined}
              positionClass="bottom-2 left-2"
              specKind="product"
            />
          )}
        </div>

        {/* Airy Product Info & Key Technical Specs */}
        <div className="px-3 pt-3 pb-2.5 sm:px-4 sm:pt-3.5 sm:pb-3 flex flex-col flex-1 gap-2 border-t border-[#EFECE5] dark:border-[#262B36]">
          <div className="flex items-center justify-between gap-1.5">
            <div dir="ltr" className="text-[11px] font-medium text-[#6E7785] dark:text-slate-400 truncate">
              {product.brand}
            </div>
            {count > 0 && rating > 0 && (
              <div className="flex items-center gap-0.5 text-[11px] font-semibold text-[#111318] dark:text-slate-200 tabular-nums shrink-0">
                <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                <span>{toPersianDigits(rating)}</span>
              </div>
            )}
          </div>

          <h3 className="text-[13px] sm:text-sm font-bold text-[#111318] dark:text-[#F4F3EF] leading-relaxed line-clamp-2 min-h-[40px] sm:min-h-[44px] transition-colors">
            {product.title}
          </h3>

          {/* Clean Borderless Key Technical Specs */}
          {keySpecs.length > 0 && (
            <ul
              aria-label="ویژگی‌های فنی کلیدی"
              className="mt-auto pt-1 space-y-1.5"
            >
              {keySpecs.map((spec, idx) => (
                <li
                  key={`${product.id}-spec-${idx}`}
                  className={`flex items-center gap-2 text-[11.5px] sm:text-xs text-[#6E7785] dark:text-slate-300 leading-snug ${
                    idx === 2 ? 'hidden sm:flex' : 'flex'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-1 h-1 rounded-full bg-[#B07D4F] dark:bg-[#D4B483] shrink-0"
                  />
                  <span className="line-clamp-1">{spec}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Price + Flat PANATEL Gold Buy CTA (#EAB308 + #111318 text) */}
      <div className="px-3 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3 border-t border-[#EFECE5] dark:border-[#262B36] space-y-2.5">
        <div className="flex items-baseline justify-between gap-1.5 min-h-[24px]">
          {inStock ? (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
              <span className="text-[13.5px] sm:text-[15px] font-extrabold text-[#111318] dark:text-[#F4F3EF] tabular-nums leading-tight whitespace-nowrap">
                {formatToman(product.price)}
              </span>
              {hasDiscount && product.originalPrice && (
                <span className="text-[11px] sm:text-xs text-[#6E7785] dark:text-slate-400 line-through tabular-nums leading-tight whitespace-nowrap">
                  {formatToman(product.originalPrice)}
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs font-semibold text-[#6E7785] dark:text-slate-400">
              ناموجود
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!inStock}
            onClick={(e) => {
              e.stopPropagation();
              if (inStock) {
                onAddToCart(product, defaultVariant, e.currentTarget);
              }
            }}
            aria-label={inStock ? `افزودن ${product.title} به سبد خرید` : `${product.title} ناموجود است`}
            className={`relative z-10 flex-1 h-9.5 sm:h-10 px-3 rounded-xl text-xs font-extrabold transition-colors duration-200 active:scale-[0.98] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
              inStock
                ? 'bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318]'
                : 'bg-[#EFECE5] dark:bg-[#1E222B] text-[#6E7785] dark:text-slate-500 cursor-not-allowed'
            }`}
          >
            {inStock && <ShoppingBag className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />}
            <span>{inStock ? 'افزودن به سبد' : 'ناموجود'}</span>
          </button>

          {comparable && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare?.(product);
              }}
              aria-pressed={isCompared}
              title={isCompared ? 'حذف از مقایسه' : 'مقایسه مشخصات'}
              aria-label={isCompared ? `حذف ${product.title} از مقایسه` : `مقایسه ${product.title}`}
              className={`hidden sm:flex w-10 h-10 rounded-xl border items-center justify-center transition-colors shrink-0 cursor-pointer ${
                isCompared
                  ? 'bg-[#2563EB] border-[#2563EB] text-white'
                  : 'bg-white dark:bg-[#0D0F12] border-[#E5E1D8] dark:border-[#262B36] text-[#6E7785] dark:text-slate-300 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-blue-400'
              }`}
            >
              {isCompared ? (
                <Check className="w-4 h-4" />
              ) : (
                <GitCompareArrows className="w-4 h-4" />
              )}
            </button>
          )}

          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title="استعلام در واتساپ"
              aria-label={`استعلام سریع ${product.title} در واتساپ`}
              className="hidden sm:flex w-10 h-10 rounded-xl border bg-white dark:bg-[#0D0F12] border-[#E5E1D8] dark:border-[#262B36] text-[#1E6B52] dark:text-[#6EE7B7] hover:bg-[#1E6B52] hover:border-[#1E6B52] hover:text-white items-center justify-center transition-colors shrink-0"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.85} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
};
