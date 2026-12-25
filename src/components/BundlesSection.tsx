import React from 'react';
import { Check, Package, ShoppingBag } from 'lucide-react';
import { Product } from '../data/storeData';
import { BUNDLED_IMAGES } from '../utils/bundledAssets';
import { formatToman, toPersianDigits } from '../utils/formatters';
import { EditableText } from './InlineTextEditor';
import { ImageQuickActions } from './ImageQuickActions';
import { buildBannerImagePrompt } from '../utils/imagePrompts';

interface BundleDefinition {
  id: string;
  kicker: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  productIds: string[];
  includedSummary: string[];
  discountPercent: number;
  accentBg: string;
}

const BUNDLE_DEFINITIONS: BundleDefinition[] = [
  {
    id: 'bundle-vlogger',
    kicker: 'پیشنهاد تولید محتوا',
    title: 'پک ولاگری و بلاگری',
    description: 'همه‌چیز برای ضبط ویدیوی حرفه‌ای با نور ثابت و تصویر بدون لرزش.',
    image: BUNDLED_IMAGES.contentCreator,
    imageAlt: 'پک ولاگری و تولید محتوا شامل رینگ‌لایت، سه‌پایه و هولدر',
    productIds: ['ring-light-tripod-arm', 'mobile-gimbal-car-holder', 'yesido-mcdodo-aux-otg'],
    includedSummary: [
      'رینگ‌لایت و سه‌پایه بازویی',
      'گیمبال / هولدر نگه‌دارنده موبایل',
      'کابل صدا / تبدیل OTG اتصال میکروفون',
    ],
    discountPercent: 10,
    accentBg: 'bg-[#EFE6D5] dark:bg-[#D4B483]/15 text-[#111318] dark:text-[#EFE6D5]',
  },
  {
    id: 'bundle-party',
    kicker: 'پیشنهاد صوتی و سفر',
    title: 'پک دورهمی و سفر',
    description: 'ترکیب صدای پرقدرت برای مهمانی و اسپیکر جمع‌وجور همراه سفر.',
    image: BUNDLED_IMAGES.partyboxSpeaker,
    imageAlt: 'پک دورهمی شامل اسپیکر پارتی‌باکس و اسپیکر پرتابل',
    productIds: ['ndr-partybox-speaker', 'white-leather-cylinder-speaker', 'yesido-mcdodo-aux-otg'],
    includedSummary: [
      'اسپیکر ایستاده پارتی‌باکس با میکروفون',
      'اسپیکر بلوتوثی پرتابل همراه',
      'کابل اتصال AUX باکیفیت',
    ],
    discountPercent: 8,
    accentBg: 'bg-[#1D4ED8]/10 dark:bg-[#1D4ED8]/20 text-[#1D4ED8] dark:text-[#60A5FA]',
  },
  {
    id: 'bundle-protection',
    kicker: 'محافظت روزانه',
    title: 'پک محافظ کامل گوشی',
    description: 'مراقبت همه‌جانبه از بدنه، دوربین و شارژ ایمن گوشی در یک خرید.',
    image: BUNDLED_IMAGES.casesChargers,
    imageAlt: 'پک محافظ کامل گوشی شامل قاب سیلیکونی مگ‌سیف، محافظ لنز و شارژر',
    productIds: ['iphone-magsafe-case', 'iphone-lens-protector', 'wall-charger-kingstar-oxygen-apple'],
    includedSummary: [
      'قاب سیلیکونی / مگ‌سیف داخل مخمل',
      'محافظ لنز دوربین دقیق و شفاف',
      'آداپتور دیواری فست شارژ اورجینال',
    ],
    discountPercent: 12,
    accentBg: 'bg-[#B07D4F]/12 dark:bg-[#B07D4F]/22 text-[#B07D4F] dark:text-[#D4B483]',
  },
];

interface BundlesSectionProps {
  products: Product[];
  customImages?: Record<string, string>;
  onAddBundleToCart: (items: Product[], bundleTitle: string) => void;
  onQuickView: (product: Product) => void;
  onImportImage?: (key: string, label: string, maxDimension?: number) => void;
  onCopyName?: (text: string) => void;
  onResetImage?: (key: string, label: string) => void;
}

export const BundlesSection: React.FC<BundlesSectionProps> = ({
  products,
  customImages = {},
  onAddBundleToCart,
  onImportImage,
  onCopyName,
  onResetImage,
}) => {
  const productMap = new Map(products.map((p) => [p.id, p]));

  return (
    <section
      id="bundles-section"
      aria-label="پکیج‌های آماده و پیشنهادی"
      className="py-8 sm:py-12"
    >
      <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6 space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#B07D4F] dark:text-[#D4B483]">
              <Package className="w-4 h-4" strokeWidth={1.85} />
              <span>باندل‌های اقتصادی فروشگاه</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-[#111318] dark:text-[#F4F3EF] tracking-tight">
              <EditableText
                id="bundles.title"
                defaultValue="پکیج‌های آماده و پیشنهادی"
                label="عنوان بخش پکیج‌ها"
              />
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#6E7785] dark:text-[#9CA3AF]">
            با خرید ترکیبی، لوازم هماهنگ را با تخفیف ویژه یکجا تهیه کنید.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {BUNDLE_DEFINITIONS.map((bundle) => {
            const matchedProducts = bundle.productIds
              .map((id) => productMap.get(id))
              .filter((p): p is Product => Boolean(p));

            const totalOriginal = matchedProducts.reduce(
              (sum, p) => sum + p.price,
              0
            );
            const finalBundlePrice = Math.round(
              (totalOriginal * (100 - bundle.discountPercent)) / 100 / 1000
            ) * 1000;

            return (
              <article
                key={bundle.id}
                className="group rounded-2xl bg-white dark:bg-[#15181F] border border-[#E5E1D8] dark:border-[#262B36] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B07D4F]/60 hover:shadow-[0_12px_28px_-16px_rgba(17,19,24,0.16)]"
              >
                <div className="relative aspect-[4/3] bg-[#F7F6F2] dark:bg-[#0D0F12] overflow-hidden">
                  <img
                    src={customImages[bundle.id] ?? bundle.image}
                    alt={bundle.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#1E6B52] text-white text-[11px] font-extrabold tabular-nums">
                    {toPersianDigits(bundle.discountPercent)}٪ صرفه‌جویی
                  </div>
                  {onImportImage && (
                    <ImageQuickActions
                      copyText={`PANATEL Bundle ${bundle.title}`}
                      promptText={buildBannerImagePrompt({
                        key: bundle.id,
                        title: bundle.title,
                        englishName: bundle.title,
                        specKind: 'showroom',
                      })}
                      itemLabel={`پکیج «${bundle.title}»`}
                      onImport={() => onImportImage(bundle.id, `پکیج «${bundle.title}»`, 1200)}
                      onCopied={onCopyName}
                      hasCustomImage={Boolean(customImages[bundle.id])}
                      onReset={
                        onResetImage
                          ? () => onResetImage(bundle.id, `پکیج «${bundle.title}»`)
                          : undefined
                      }
                      positionClass="top-3 left-3"
                      compact
                      specKind="showroom"
                    />
                  )}
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div>
                      <div className={`text-[11px] font-bold inline-block px-2 py-0.5 rounded-md mb-1.5 ${bundle.accentBg}`}>
                        {bundle.kicker}
                      </div>
                      <h3 className="text-base font-extrabold text-[#111318] dark:text-[#F4F3EF]">
                        {bundle.title}
                      </h3>
                      <p className="text-xs text-[#6E7785] dark:text-[#9CA3AF] mt-1 leading-relaxed">
                        {bundle.description}
                      </p>
                    </div>

                    <ul className="space-y-1.5 pt-2 border-t border-[#EFECE5] dark:border-[#262B36]">
                      {bundle.includedSummary.map((line) => (
                        <li
                          key={line}
                          className="flex items-start gap-2 text-xs text-[#111318] dark:text-[#E5E7EB]"
                        >
                          <Check className="w-3.5 h-3.5 text-[#1E6B52] dark:text-[#5FB596] shrink-0 mt-0.5" strokeWidth={2.5} />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#EFECE5] dark:border-[#262B36]">
                    {totalOriginal > 0 && (
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-[#6E7785] line-through tabular-nums font-price">
                          {formatToman(totalOriginal)}
                        </span>
                        <span className="text-sm sm:text-base font-extrabold text-[#111318] dark:text-[#F4F3EF] tabular-nums font-price">
                          {formatToman(finalBundlePrice)}
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={matchedProducts.length === 0}
                      onClick={() => onAddBundleToCart(matchedProducts, bundle.title)}
                      className="w-full h-11 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] disabled:opacity-50 text-[#111318] text-xs font-extrabold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={2} />
                      <span>افزودن پکیج به سبد خرید</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
