import React from 'react';
import {
  Check,
  GitCompareArrows,
  Heart,
  MessageCircle,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { Product } from '../data/storeData';
import { formatToman } from '../utils/formatters';
import { buildWhatsAppUrl } from '../utils/storeSettings';
import { buildProductImagePrompt } from '../utils/imagePrompts';
import { usePointerGlow } from '../utils/usePointerGlow';
import { ProductVisual } from './ProductVisual';
import { ImageQuickActions } from './ImageQuickActions';
import { EditableText } from './InlineTextEditor';
import { EditableIcon } from './MediaImportContext';

interface UsedProductsSectionProps {
  usedProducts: Product[];
  compareIds: string[];
  wishlistIds: string[];
  customImages: Record<string, string>;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, variant: string, sourceEl?: HTMLElement | null) => void;
  onToggleCompare: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onImportImage: (key: string, label: string, maxDimension?: number) => void;
  onCopyName: (text: string) => void;
  onResetImage: (key: string, label: string) => void;
  whatsappNumber?: string;
}

export const UsedProductsSection: React.FC<UsedProductsSectionProps> = ({
  usedProducts,
  compareIds,
  wishlistIds,
  customImages,
  onQuickView,
  onAddToCart,
  onToggleCompare,
  onToggleWishlist,
  onImportImage,
  onCopyName,
  onResetImage,
  whatsappNumber,
}) => {
  const pointerGlow = usePointerGlow<HTMLElement>();

  return (
    <section id="used-products-section" className="scroll-mt-20 sm:scroll-mt-24 py-6 sm:py-12">
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6">
        <div className="rounded-2xl sm:rounded-3xl bg-[#0D0F12] border border-[#262B36] p-5 sm:p-8 text-[#F4F3EF] overflow-hidden shadow-[0_8px_30px_-20px_rgba(0,0,0,0.6)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 mb-5 sm:mb-7">
            <div>
              <h2 className="text-base sm:text-xl font-extrabold text-[#F4F3EF] tracking-tight">
                <EditableText
                  id="used.title"
                  defaultValue="محصولات کارکرده و در حد نو"
                  tone="light"
                  label="عنوان بخش کارکرده‌ها"
                />
                <span className="hidden sm:inline text-[#D4B483]"> (تست‌شده)</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                <EditableText
                  id="used.subtitle"
                  defaultValue="بررسی و تست فنی در فروشگاه پیش از تحویل"
                  tone="light"
                  multiline
                  label="توضیح بخش کارکرده‌ها"
                />
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6EE7B7] shrink-0">
              <span className="w-4 h-4 inline-flex items-center justify-center shrink-0">
                <EditableIcon iconKey="icon-used-badge" label="آیکون تایید کارکرده‌ها" compact>
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                </EditableIcon>
              </span>
              <EditableText
                id="used.badge"
                defaultValue="تاییدشده توسط کارشناسان"
                tone="light"
              />
            </span>
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-3 sm:gap-5 overflow-x-auto md:overflow-visible no-scrollbar snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-1 md:pb-0">
            {usedProducts.map((item) => {
              const defaultVariant = item.variants[0] ?? 'نسخه تست‌شده';
              const isCompared = compareIds.includes(item.id);
              const isWishlisted = wishlistIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  data-fly-card
                  onClick={() => onQuickView(item)}
                  onPointerMove={pointerGlow.onPointerMove}
                  onPointerLeave={pointerGlow.onPointerLeave}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onQuickView(item);
                    }
                  }}
                  className="group card-float-lift-dark card-spotlight card-spotlight-amber cursor-pointer w-[76vw] max-w-[260px] md:w-auto md:max-w-none shrink-0 snap-start rounded-xl sm:rounded-2xl bg-[#15181F] hover:bg-[#1B1F28] border border-[#262B36] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div data-fly-cover className="relative aspect-square w-full overflow-hidden bg-white dark:bg-[#15181F]">
                      <ProductVisual
                        kind={item.visualKind}
                        imageUrl={item.imageUrl}
                        title={item.title}
                        brand={item.brand}
                      />
                      <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-lg bg-[#1E6B52] text-white text-[11px] font-bold">
                        {item.conditionLabel}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(item);
                        }}
                        aria-pressed={isWishlisted}
                        aria-label={isWishlisted ? `حذف ${item.title} از علاقه‌مندی‌ها` : `افزودن ${item.title} به علاقه‌مندی‌ها`}
                        className={`absolute top-2 left-2 sm:top-3 sm:left-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border transition-colors ${
                          isWishlisted
                            ? 'bg-[#DC2626] border-[#DC2626] text-white'
                            : 'bg-[#0D0F12]/65 border-white/15 text-slate-200 hover:text-red-400'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted ? 'fill-current' : ''}`} strokeWidth={1.75} />
                      </button>

                      <ImageQuickActions
                        copyText={item.englishTitle || item.title}
                        promptText={buildProductImagePrompt(item)}
                        itemLabel={item.title}
                        onImport={() => onImportImage(item.id, item.title, 1000)}
                        onCopied={onCopyName}
                        hasCustomImage={Boolean(customImages[item.id])}
                        onReset={() => onResetImage(item.id, item.title)}
                        positionClass="bottom-1.5 left-1.5 sm:bottom-2 sm:left-2"
                        specKind="product"
                      />
                    </div>

                    <div className="p-3 sm:p-4 pb-2 space-y-1.5">
                      <div dir="ltr" className="text-[11px] font-medium text-[#D4B483] text-right">
                        {item.brand}
                      </div>
                      <h3 className="text-[13px] sm:text-sm font-bold text-[#F4F3EF] leading-snug line-clamp-2 min-h-[38px] sm:min-h-[42px]">
                        {item.title}
                      </h3>
                      {item.usedReport && (
                        <p className="text-[11.5px] sm:text-xs text-[#6E7785] dark:text-slate-300 line-clamp-1 pt-0.5">
                          سلامت باتری: {item.usedReport.batteryHealth}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-3 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3 flex items-center justify-between gap-2 border-t border-[#262B36]">
                    <div className="text-[13.5px] sm:text-sm font-extrabold text-[#F4F3EF] tabular-nums truncate">
                      {formatToman(item.price)}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleCompare(item);
                        }}
                        aria-pressed={isCompared}
                        aria-label={`مقایسه ${item.title}`}
                        className={`hidden sm:flex w-9.5 h-9.5 rounded-xl items-center justify-center transition-colors cursor-pointer ${
                          isCompared
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-white/8 hover:bg-white/15 text-slate-200'
                        }`}
                      >
                        {isCompared ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <GitCompareArrows className="w-4 h-4" />
                        )}
                      </button>

                      {whatsappNumber && (() => {
                        const waUsedUrl = buildWhatsAppUrl(
                          whatsappNumber,
                          `سلام، درباره موجودی و وضعیت «${item.title}» (${defaultVariant}) به قیمت ${formatToman(item.price)} سوال داشتم.`
                        );
                        return waUsedUrl ? (
                          <a
                            href={waUsedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title="استعلام در واتساپ"
                            aria-label={`استعلام سریع ${item.title} در واتساپ`}
                            className="hidden sm:flex w-9.5 h-9.5 rounded-xl bg-[#1E6B52]/25 hover:bg-[#1E6B52] text-[#6EE7B7] hover:text-white items-center justify-center transition-colors shrink-0"
                          >
                            <MessageCircle className="w-4 h-4" strokeWidth={1.8} />
                          </a>
                        ) : null;
                      })()}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddToCart(item, defaultVariant, e.currentTarget);
                        }}
                        className="h-9 sm:h-9.5 px-3.5 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>خرید</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

