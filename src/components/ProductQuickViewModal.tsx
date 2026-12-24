import React, { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Check,
  CheckCircle2,
  GitCompareArrows,
  Heart,
  HelpCircle,
  MessageCircle,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  Product,
  ProductQA,
  ProductReview,
  getComplementaryAccessories,
  getProductQAs,
  getProductRating,
  getProductReviews,
  isComparableProduct,
} from '../data/storeData';
import { formatToman, toPersianDigits } from '../utils/formatters';
import {
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
  buildWhatsAppUrl,
} from '../utils/storeSettings';
import { buildProductImagePrompt } from '../utils/imagePrompts';
import { ProductVisual } from './ProductVisual';
import { ImageQuickActions } from './ImageQuickActions';

interface ProductQuickViewModalProps {
  product: Product | null;
  isCompared?: boolean;
  isWishlisted?: boolean;
  customImages?: Record<string, string>;
  settings?: StoreSettings;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, sourceEl?: HTMLElement | null) => void;
  onToggleCompare?: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
  onImportImage?: (key: string, label: string, maxDimension?: number) => void;
  onCopyName?: (text: string) => void;
  onResetImage?: (key: string, label: string) => void;
}

type ModalTab = 'specs' | 'reviews' | 'qa';

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  isCompared = false,
  isWishlisted = false,
  customImages = {},
  settings = DEFAULT_STORE_SETTINGS,
  onClose,
  onAddToCart,
  onToggleCompare,
  onToggleWishlist,
  onImportImage,
  onCopyName,
  onResetImage,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [activeTab, setActiveTab] = useState<ModalTab>('specs');

  // Local interactive reviews & Q&A state per opened product
  const [customReviews, setCustomReviews] = useState<Record<string, ProductReview[]>>({});
  const [customQAs, setCustomQAs] = useState<Record<string, ProductQA[]>>({});

  // Review composer
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // Q&A composer
  const [qaAuthor, setQaAuthor] = useState('');
  const [qaQuestion, setQaQuestion] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] ?? 'نسخه استاندارد');
      setActiveTab('specs');
      setReviewText('');
      setQaQuestion('');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const inStock = product.inStock !== false;
  const category = CATEGORIES.find((c) => c.id === product.categoryId);
  const { rating, count } = getProductRating(product);
  const complementary = getComplementaryAccessories(product);

  const baseReviews = getProductReviews(product);
  const productReviews = [...(customReviews[product.id] ?? []), ...baseReviews];

  const baseQAs = getProductQAs(product);
  const productQAs = [...(customQAs[product.id] ?? []), ...baseQAs];

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    const newRev: ProductReview = {
      id: `user-rev-${Date.now()}`,
      author: reviewAuthor.trim() || 'مشتری موبایل سارانی (پاناتل)',
      rating: reviewRating,
      date: 'امروز',
      variantPurchased: selectedVariant,
      comment: reviewText.trim(),
      verified: true,
    };
    setCustomReviews((prev) => ({
      ...prev,
      [product.id]: [newRev, ...(prev[product.id] ?? [])],
    }));
    setReviewAuthor('');
    setReviewText('');
  };

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaQuestion.trim()) return;
    const newQA: ProductQA = {
      id: `user-qa-${Date.now()}`,
      askedBy: qaAuthor.trim() || 'مهمان',
      question: qaQuestion.trim(),
      answer:
        'پرسش شما ثبت شد؛ کارشناسان فنی موبایل سارانی (پاناتل) در ساعات کاری پاسخ دقیق سازگاری را تایید می‌کنند.',
    };
    setCustomQAs((prev) => ({
      ...prev,
      [product.id]: [newQA, ...(prev[product.id] ?? [])],
    }));
    setQaAuthor('');
    setQaQuestion('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickview-title"
    >
      <div
        className="fixed inset-0 bg-[#0D0F12]/55 dark:bg-black/75 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-4xl bg-white dark:bg-[#15181F] rounded-3xl shadow-2xl border border-[#E5E1D8] dark:border-[#262B36] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Floating Actions */}
        <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
          {onToggleWishlist && (
            <button
              type="button"
              onClick={() => onToggleWishlist(product)}
              aria-pressed={isWishlisted}
              aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors ${
                isWishlisted
                  ? 'bg-[#DC2626] border-[#DC2626] text-white'
                  : 'bg-white/95 dark:bg-[#0D0F12]/90 hover:bg-[#DC2626]/10 border-[#E5E1D8] dark:border-[#262B36] text-[#6E7785] dark:text-[#9CA3AF] hover:text-[#DC2626]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن جزئیات محصول"
            className="w-9 h-9 rounded-xl bg-white/95 dark:bg-[#0D0F12]/90 hover:bg-[#F7F6F2] dark:hover:bg-[#262B36] border border-[#E5E1D8] dark:border-[#262B36] flex items-center justify-center text-[#6E7785] dark:text-[#F4F3EF] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div data-fly-card className="overflow-y-auto grid grid-cols-1 md:grid-cols-12">
          {/* Media Side */}
          <div className="md:col-span-5 bg-[#F7F6F2] dark:bg-[#0D0F12] border-b md:border-b-0 md:border-l border-[#E5E1D8] dark:border-[#262B36] flex flex-col">
            <div
              data-fly-cover
              className={`group relative aspect-square md:aspect-auto md:flex-1 min-h-[260px] ${
                product.brand === 'Apple'
                  ? 'bg-[#EFE6D5]/60 dark:bg-[#15181F]'
                  : 'bg-white dark:bg-[#15181F]'
              }`}
            >
              <ProductVisual
                kind={product.visualKind}
                imageUrl={product.imageUrl}
                title={product.title}
                brand={product.brand}
              />
              {onImportImage && (
                <ImageQuickActions
                  copyText={product.englishTitle || product.title}
                  promptText={buildProductImagePrompt(product)}
                  itemLabel={product.title}
                  onImport={() => onImportImage(product.id, product.title, 1000)}
                  onCopied={onCopyName}
                  hasCustomImage={Boolean(customImages[product.id])}
                  onReset={
                    onResetImage
                      ? () => onResetImage(product.id, product.title)
                      : undefined
                  }
                  positionClass="bottom-3 left-3"
                  specKind="product"
                />
              )}
            </div>

            {/* Clean Delivery & Payment Clarity Strip */}
            <div className="p-4 border-t border-[#E5E1D8] dark:border-[#262B36] bg-white/90 dark:bg-[#15181F] space-y-2 text-[11px] text-[#6E7785] dark:text-[#9CA3AF]">
              <div className="flex items-center gap-2 font-semibold text-[#111318] dark:text-[#F4F3EF]">
                <Truck className="w-4 h-4 text-[#1E6B52] dark:text-[#5FB596] shrink-0" />
                <span>تحویل حضوری یا هماهنگی ارسال با فروشگاه</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#6E7785] dark:text-[#9CA3AF] pr-6">
                <span>هماهنگی زمان ارسال و پرداخت در واتساپ</span>
              </div>
              {(() => {
                const waProductUrl = buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `سلام، برای مشاوره و استعلام موجودی «${product.title}» (${selectedVariant}) پیام می‌دهم.`
                );
                return waProductUrl ? (
                  <a
                    href={waProductUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 h-9 w-full rounded-xl bg-[#1E6B52] hover:bg-[#175541] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>مشاوره خرید این کالا در واتساپ</span>
                  </a>
                ) : null;
              })()}
            </div>
          </div>

          {/* Info Side */}
          <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              {/* Unboxed Metadata + Rating + Condition */}
              <div className="flex flex-wrap items-center justify-between gap-2 pl-20">
                <div className="flex items-center gap-2 text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                  <span>{category?.shortTitle ?? product.subcategory}</span>
                  <span aria-hidden="true">·</span>
                  <span dir="ltr" className="font-bold text-[#111318] dark:text-[#F4F3EF]">
                    {product.brand}
                  </span>
                  {count > 0 && rating > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#111318] dark:text-[#F4F3EF] tabular-nums">
                        <Star className="w-3.5 h-3.5 text-[#EAB308] fill-[#EAB308]" />
                        {toPersianDigits(rating)}
                        <span className="text-[#6E7785] font-normal">
                          ({toPersianDigits(count + (customReviews[product.id]?.length ?? 0))})
                        </span>
                      </span>
                    </>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                    !inStock
                      ? 'bg-[#EFECE5] dark:bg-[#262B36] text-[#6E7785] dark:text-[#9CA3AF]'
                      : product.condition === 'used'
                      ? 'bg-[#1E6B52]/12 dark:bg-[#1E6B52]/20 text-[#1E6B52] dark:text-[#5FB596]'
                      : 'bg-[#2563EB]/10 dark:bg-[#2563EB]/15 text-[#2563EB] dark:text-blue-400'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{inStock ? product.conditionLabel : 'ناموجود موقت'}</span>
                </span>
              </div>

              <div className="space-y-1">
                <h2
                  id="quickview-title"
                  className="text-lg sm:text-xl font-extrabold text-[#111318] dark:text-[#F4F3EF] leading-snug"
                >
                  {product.title}
                </h2>
                <p dir="ltr" className="text-xs text-[#6E7785] text-right">
                  {product.englishTitle}
                </p>
              </div>

              {/* Minimal Segmented Tabs */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36]">
                <button
                  type="button"
                  onClick={() => setActiveTab('specs')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors ${
                    activeTab === 'specs'
                      ? 'bg-white dark:bg-[#15181F] text-[#111318] dark:text-[#F4F3EF] shadow-xs'
                      : 'text-[#6E7785] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F3EF]'
                  }`}
                >
                  مشخصات و سلامت
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1 ${
                    activeTab === 'reviews'
                      ? 'bg-white dark:bg-[#15181F] text-[#111318] dark:text-[#F4F3EF] shadow-xs'
                      : 'text-[#6E7785] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F3EF]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>نظرات ({toPersianDigits(productReviews.length)})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('qa')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1 ${
                    activeTab === 'qa'
                      ? 'bg-white dark:bg-[#15181F] text-[#111318] dark:text-[#F4F3EF] shadow-xs'
                      : 'text-[#6E7785] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F3EF]'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>پرسش سازگاری ({toPersianDigits(productQAs.length)})</span>
                </button>
              </div>

              {/* TAB 1: SPECS, USED INSPECTION REPORT, VARIANTS & CROSS-SELL */}
              {activeTab === 'specs' && (
                <div className="space-y-4">
                  <p className="text-sm text-[#6E7785] dark:text-[#9CA3AF] leading-relaxed">
                    {product.description}
                  </p>

                  {/* Detailed Pre-Owned Inspection Report */}
                  {product.usedReport ? (
                    <div className="p-3.5 rounded-2xl bg-[#EFE6D5]/65 dark:bg-[#D4B483]/10 border border-[#D4B483]/50 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-extrabold text-[#111318] dark:text-[#D4B483]">
                        <span className="flex items-center gap-1.5">
                          <BatteryCharging className="w-4 h-4 text-[#1E6B52] dark:text-[#5FB596]" />
                          گزارش تست فنی فروشگاه
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div className="p-2 rounded-xl bg-white/90 dark:bg-[#0D0F12]/80 border border-[#D4B483]/35">
                          <div className="text-[#6E7785]">سلامت باتری</div>
                          <div className="font-bold text-[#111318] dark:text-[#F4F3EF] mt-0.5">
                            {product.usedReport.batteryHealth}
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-white/90 dark:bg-[#0D0F12]/80 border border-[#D4B483]/35">
                          <div className="text-[#6E7785]">وضعیت ظاهری</div>
                          <div className="font-bold text-[#111318] dark:text-[#F4F3EF] mt-0.5">
                            {product.usedReport.cosmeticGrade}
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-white/90 dark:bg-[#0D0F12]/80 border border-[#D4B483]/35">
                          <div className="text-[#6E7785]">رجیستری و مالکیت</div>
                          <div className="font-bold text-[#111318] dark:text-[#F4F3EF] mt-0.5">
                            {product.usedReport.registryStatus}
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-white/90 dark:bg-[#0D0F12]/80 border border-[#D4B483]/35">
                          <div className="text-[#6E7785]">پارت‌نامبر / مبدا</div>
                          <div className="font-bold text-[#111318] dark:text-[#F4F3EF] mt-0.5">
                            {product.usedReport.origin}
                          </div>
                        </div>
                      </div>
                      <div className="text-[11px] text-[#111318]/85 dark:text-[#D4B483]">
                        <span className="font-bold">گزارش تست: </span>
                        {product.usedReport.testHours}
                      </div>
                    </div>
                  ) : product.conditionNote ? (
                    <div className="p-3 rounded-xl bg-[#EFE6D5]/65 dark:bg-[#D4B483]/10 border border-[#D4B483]/50 text-xs text-[#111318] dark:text-[#D4B483] leading-relaxed">
                      <span className="font-bold">وضعیت تست فنی: </span>
                      {product.conditionNote}
                    </div>
                  ) : null}

                  {/* Variants Selector */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF]">
                      انتخاب مدل / رنگ:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.variants.map((variant) => {
                        const active = selectedVariant === variant;
                        return (
                          <button
                            key={variant}
                            type="button"
                            onClick={() => setSelectedVariant(variant)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 ${
                              active
                                ? 'bg-[#EAB308] border-[#EAB308] text-[#111318]'
                                : 'bg-[#F7F6F2] dark:bg-[#0D0F12] border-[#E5E1D8] dark:border-[#262B36] text-[#111318] dark:text-[#F4F3EF] hover:border-[#B07D4F]'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                            <span>{variant}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Key Specs */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF]">
                      ویژگی‌های شاخص:
                    </div>
                    <ul className="space-y-1 text-xs text-[#6E7785] dark:text-[#9CA3AF]">
                      {product.specs.map((spec) => (
                        <li key={spec} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B07D4F] dark:bg-[#D4B483] shrink-0" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Smart Complementary Accessories (Cross-Sell) */}
                  {complementary.length > 0 && (
                    <div className="pt-3 border-t border-[#EFECE5] dark:border-[#262B36] space-y-2">
                      <div className="text-xs font-extrabold text-[#111318] dark:text-[#F4F3EF]">
                        لوازم جانبی مکمل پیشنهادی
                      </div>
                      <div className="space-y-1.5">
                        {complementary.map((acc) => (
                          <div
                            key={acc.id}
                            data-fly-card
                            className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36]"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div data-fly-cover className="w-10 h-10 rounded-lg overflow-hidden border border-[#E5E1D8] dark:border-[#262B36] shrink-0">
                                <ProductVisual
                                  kind={acc.visualKind}
                                  imageUrl={customImages[acc.id] ?? acc.imageUrl}
                                  title={acc.title}
                                  brand={acc.brand}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF] truncate">
                                  {acc.title}
                                </div>
                                <div className="text-[11px] font-semibold text-[#6E7785] dark:text-[#9CA3AF] tabular-nums">
                                  {formatToman(acc.price)}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) =>
                                onAddToCart(
                                  acc,
                                  acc.variants[0] ?? 'نسخه استاندارد',
                                  e.currentTarget
                                )
                              }
                              className="h-7 px-2.5 rounded-lg bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-[11px] font-extrabold transition-colors flex items-center gap-1 shrink-0"
                            >
                              <Plus className="w-3 h-3" />
                              <span>افزودن</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: BUYER REVIEWS */}
              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    {productReviews.length === 0 && (
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
                        هنوز دیدگاهی برای این محصول ثبت نشده است.
                      </div>
                    )}
                    {productReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/80 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-bold text-[#0F172A] dark:text-white">{rev.author}</span>
                            {rev.verified && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#1E6B52] dark:text-[#5FB596] bg-[#1E6B52]/10 dark:bg-[#1E6B52]/20 px-1.5 py-0.5 rounded-md">
                                <CheckCircle2 className="w-3 h-3" />
                                خریدار تاییدشده
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-[11px] text-[#6E7785] tabular-nums">
                            <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                            <span className="font-bold text-[#111318] dark:text-[#F4F3EF]">
                              {toPersianDigits(rev.rating)}
                            </span>
                            <span>·</span>
                            <span>{rev.date}</span>
                          </div>
                        </div>
                        <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF] leading-relaxed">
                          {rev.comment}
                        </p>
                        <div className="text-[10px] text-[#6E7785]">
                          مدل انتخابی: {rev.variantPurchased}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Compact Review Form */}
                  <form
                    onSubmit={handleSubmitReview}
                    className="p-3.5 rounded-2xl border border-[#E5E1D8] dark:border-[#262B36] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF]">
                        ثبت دیدگاه جدید
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            aria-label={`امتیاز ${toPersianDigits(star)}`}
                            className="p-0.5"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                star <= reviewRating
                                  ? 'text-[#EAB308] fill-[#EAB308]'
                                  : 'text-[#E5E1D8] dark:text-[#262B36]'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      type="text"
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      placeholder="نام شما (اختیاری)"
                      className="w-full h-8 px-3 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] text-xs text-[#111318] dark:text-[#F4F3EF] placeholder:text-[#6E7785] focus:outline-none focus:border-[#B07D4F]"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="تجربه خرید یا کیفیت محصول را بنویسید..."
                        className="flex-1 h-9 px-3 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] text-xs text-[#111318] dark:text-[#F4F3EF] placeholder:text-[#6E7785] focus:outline-none focus:border-[#B07D4F]"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3.5 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors flex items-center gap-1 shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>ثبت</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 3: COMPATIBILITY Q&A */}
              {activeTab === 'qa' && (
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    {productQAs.length === 0 && (
                      <div className="p-4 rounded-2xl bg-[#F7F6F2] dark:bg-[#0D0F12]/50 border border-dashed border-[#E5E1D8] dark:border-[#262B36] text-center text-xs text-[#6E7785]">
                        هنوز پرسشی برای این محصول ثبت نشده است.
                      </div>
                    )}
                    {productQAs.map((qa) => (
                      <div
                        key={qa.id}
                        className="p-3.5 rounded-2xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] space-y-2 text-xs"
                      >
                        <div className="flex items-start gap-2 font-bold text-[#111318] dark:text-[#F4F3EF]">
                          <span className="px-1.5 py-0.5 rounded bg-[#2563EB]/12 text-[#2563EB] dark:text-blue-400 text-[10px] shrink-0">
                            پرسش
                          </span>
                          <span className="leading-relaxed">{qa.question}</span>
                        </div>
                        <div className="flex items-start gap-2 text-[#6E7785] dark:text-[#9CA3AF] pr-1">
                          <span className="px-1.5 py-0.5 rounded bg-[#1E6B52]/12 text-[#1E6B52] dark:text-[#5FB596] text-[10px] font-bold shrink-0">
                            پاسخ
                          </span>
                          <span className="leading-relaxed">{qa.answer}</span>
                        </div>
                        <div className="text-[10px] text-[#6E7785]">
                          پرسیده شده توسط {qa.askedBy}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Compact Q&A Form */}
                  <form
                    onSubmit={handleSubmitQuestion}
                    className="p-3.5 rounded-2xl border border-[#E5E1D8] dark:border-[#262B36] space-y-2.5"
                  >
                    <div className="text-xs font-bold text-[#111318] dark:text-[#F4F3EF]">
                      سوال درباره سازگاری با مدل گوشی یا جزئیات فنی دارید؟
                    </div>
                    <input
                      type="text"
                      value={qaAuthor}
                      onChange={(e) => setQaAuthor(e.target.value)}
                      placeholder="نام شما (اختیاری)"
                      className="w-full h-8 px-3 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] text-xs text-[#111318] dark:text-[#F4F3EF] placeholder:text-[#6E7785] focus:outline-none focus:border-[#B07D4F]"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={qaQuestion}
                        onChange={(e) => setQaQuestion(e.target.value)}
                        placeholder="مثلاً: آیا با آیفون ۱۶ پرو مکس سازگار است؟"
                        className="flex-1 h-9 px-3 rounded-xl bg-[#F7F6F2] dark:bg-[#0D0F12] border border-[#E5E1D8] dark:border-[#262B36] text-xs text-[#111318] dark:text-[#F4F3EF] placeholder:text-[#6E7785] focus:outline-none focus:border-[#B07D4F]"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3.5 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs font-extrabold transition-colors flex items-center gap-1 shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>ارسال</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Purchase Module Footer */}
            <div className="pt-4 border-t border-[#E5E1D8] dark:border-[#262B36] flex flex-wrap items-center justify-between gap-4">
              <div>
                {product.originalPrice && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#6E7785] line-through tabular-nums">
                      {formatToman(product.originalPrice)}
                    </span>
                    {product.discountPercent && (
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          product.discountPercent >= 15
                            ? 'text-[#DC2626]'
                            : 'text-[#1E6B52] dark:text-[#5FB596]'
                        }`}
                      >
                        {toPersianDigits(product.discountPercent)}٪ تخفیف
                      </span>
                    )}
                  </div>
                )}
                <div className="text-lg font-extrabold text-[#111318] dark:text-[#F4F3EF] tabular-nums">
                  {formatToman(product.price)}
                </div>
                <div className={`text-[11px] font-semibold ${inStock ? 'text-[#2563EB] dark:text-blue-400' : 'text-[#6E7785]'}`}>
                  {inStock ? 'موجود در انبار' : 'ناموجود موقت'}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
                {isComparableProduct(product) && onToggleCompare && (
                  <button
                    type="button"
                    onClick={() => onToggleCompare(product)}
                    className={`px-4 py-3 rounded-xl border text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      isCompared
                        ? 'bg-[#2563EB]/12 border-[#2563EB] text-[#2563EB] dark:text-blue-400'
                        : 'bg-white dark:bg-[#0D0F12] border-[#E5E1D8] dark:border-[#262B36] hover:border-[#2563EB] text-[#111318] dark:text-[#F4F3EF]'
                    }`}
                  >
                    {isCompared ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <GitCompareArrows className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                    )}
                    <span>{isCompared ? 'در لیست مقایسه' : 'مقایسه مشخصات'}</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={!inStock}
                  onClick={(e) => {
                    if (!inStock) return;
                    onAddToCart(product, selectedVariant, e.currentTarget);
                    onClose();
                  }}
                  className={`flex-1 sm:flex-initial px-6 py-3 rounded-xl text-sm font-extrabold transition-colors flex items-center justify-center gap-2 shadow-sm whitespace-nowrap ${
                    inStock
                      ? 'bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318]'
                      : 'bg-[#EFECE5] dark:bg-[#262B36] text-[#6E7785] cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{inStock ? 'افزودن به سبد خرید' : 'فعلاً ناموجود است'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

