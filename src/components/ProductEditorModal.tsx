import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ImagePlus,
  PackagePlus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORIES, CategoryId, Product, VisualKind } from '../data/storeData';
import { ProductVisual } from './ProductVisual';
import { formatToman, toPersianDigits } from '../utils/formatters';
import { optimizeImageFile } from '../utils/imageStorage';
import {
  getDefaultCostPrice,
  getDefaultStockCount,
  normalizeEnglishDigits,
} from '../utils/productOverrides';

interface ProductEditorModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  templateProduct: Product | null;
  onClose: () => void;
  onSaveProduct: (product: Product, customImageDataUrl?: string) => void;
  onDeleteProduct?: (productId: string, title: string) => void;
}

const DEFAULT_VISUAL_BY_CATEGORY: Record<CategoryId, VisualKind> = {
  'phones-tablets': 'iphone',
  'speakers-audio': 'partybox',
  'headphones-handsfree': 'tws-earbuds',
  'cases-protectors': 'magsafe-case',
  'chargers-cables': 'fast-adapter',
  'smartwatch-straps': 'smartwatch',
  'content-holders': 'gimbal-holder',
  'pc-gaming': 'keyboard-mouse',
  'cooling-gadgets': 'bunny-fan',
};

const QUICK_BRANDS = [
  'Apple',
  'Samsung',
  'Xiaomi / POCO',
  'JBL',
  'NDR',
  'Yesido',
  'Mcdodo',
  'Energizer',
  'Kingstar',
  'O2',
  'TCO',
];

export const ProductEditorModal: React.FC<ProductEditorModalProps> = ({
  isOpen,
  editingProduct,
  templateProduct,
  onClose,
  onSaveProduct,
  onDeleteProduct,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [englishTitle, setEnglishTitle] = useState('');
  const [categoryId, setCategoryId] = useState<CategoryId>('phones-tablets');
  const [subcategory, setSubcategory] = useState('گوشی هوشمند');
  const [brand, setBrand] = useState('Apple');
  const [priceInput, setPriceInput] = useState('12500000');
  const [costInput, setCostInput] = useState('10500000');
  const [originalPriceInput, setOriginalPriceInput] = useState('');
  const [stockInput, setStockInput] = useState('6');
  const [condition, setCondition] = useState<'new' | 'used'>('new');
  const [batteryHealth, setBatteryHealth] = useState('ثبت پس از بررسی فنی');
  const [cosmeticGrade, setCosmeticGrade] = useState('بررسی‌شده در فروشگاه');
  const [featured, setFeatured] = useState(true);
  const [variantsText, setVariantsText] = useState('مشکی، نقره‌ای');
  const [specsText, setSpecsText] = useState('عرضه در موبایل سارانی (پاناتل)\nهماهنگی ارسال با فروشگاه');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageError, setImageError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    const source = editingProduct ?? templateProduct;
    if (source) {
      setTitle(editingProduct ? source.title : `${source.title} (مدل جدید)`);
      setEnglishTitle(source.englishTitle);
      setCategoryId(source.categoryId);
      setSubcategory(source.subcategory);
      setBrand(source.brand);
      setPriceInput(String(source.price));
      setCostInput(String(getDefaultCostPrice(source)));
      setOriginalPriceInput(source.originalPrice ? String(source.originalPrice) : '');
      setStockInput(String(getDefaultStockCount(source)));
      setCondition(source.condition);
      setBatteryHealth(source.usedReport?.batteryHealth ?? 'ثبت پس از بررسی فنی');
      setCosmeticGrade(source.usedReport?.cosmeticGrade ?? 'بررسی‌شده در فروشگاه');
      setFeatured(Boolean(source.featured));
      setVariantsText(source.variants.join('، '));
      setSpecsText(source.specs.join('\n'));
      setDescription(source.description);
      const existingImg = source.imageUrl ?? '';
      setImagePreview(existingImg);
      setImageUrlInput(existingImg.startsWith('data:') ? '' : existingImg);
    } else {
      const firstCat = CATEGORIES[0];
      setTitle('');
      setEnglishTitle('');
      setCategoryId(firstCat.id);
      setSubcategory(firstCat.subcategories[0] ?? '');
      setBrand('Apple');
      setPriceInput('4500000');
      setCostInput('3500000');
      setOriginalPriceInput('');
      setStockInput('8');
      setCondition('new');
      setBatteryHealth('ثبت پس از بررسی فنی');
      setCosmeticGrade('بررسی‌شده در فروشگاه');
      setFeatured(true);
      setVariantsText('مشکی، سفید');
      setSpecsText('عرضه در موبایل سارانی (پاناتل)\nهماهنگی ارسال با فروشگاه');
      setDescription('');
      setImagePreview('');
      setImageUrlInput('');
    }
    setImageError('');
  }, [isOpen, editingProduct, templateProduct]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeCategoryObj =
    CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0];

  const numericPrice = Math.max(1000, Number(normalizeEnglishDigits(priceInput)) || 0);
  const numericCost = Math.max(0, Number(normalizeEnglishDigits(costInput)) || 0);
  const numericOriginal = Number(normalizeEnglishDigits(originalPriceInput)) || 0;
  const numericStock = Math.max(0, Number(normalizeEnglishDigits(stockInput)) || 0);

  const unitProfit = numericPrice - numericCost;
  const marginPercent =
    numericPrice > 0 ? Math.round((unitProfit / numericPrice) * 100) : 0;

  const handleCategoryChange = (nextCatId: CategoryId) => {
    setCategoryId(nextCatId);
    const cat = CATEGORIES.find((c) => c.id === nextCatId);
    if (cat && cat.subcategories[0]) {
      setSubcategory(cat.subcategories[0]);
    }
  };

  const handlePickImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImageError('');
    try {
      const dataUrl = await optimizeImageFile(file, 1000);
      setImagePreview(dataUrl);
      setImageUrlInput('');
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : 'خطا در آماده‌سازی تصویر انتخاب‌شده'
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const cleanPrice = Math.max(1000, numericPrice || 100000);
    const cleanCost =
      numericCost > 0 ? numericCost : Math.round((cleanPrice * 0.78) / 1000) * 1000;
    const hasDiscount = numericOriginal > cleanPrice;
    const discountPercent = hasDiscount
      ? Math.max(1, Math.round(((numericOriginal - cleanPrice) / numericOriginal) * 100))
      : undefined;

    const parsedVariants = variantsText
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedSpecs = specsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const cleanImage = imageUrlInput.trim() || imagePreview;
    const id =
      editingProduct?.id ??
      `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

    const newProduct: Product = {
      id,
      title: cleanTitle,
      englishTitle: englishTitle.trim() || cleanTitle,
      categoryId,
      subcategory: subcategory.trim() || activeCategoryObj.subcategories[0] || 'عمومی',
      brand: brand.trim() || 'موبایل سارانی (پاناتل)',
      brandFilterKey: brand.trim() || 'همه',
      price: cleanPrice,
      costPrice: cleanCost,
      originalPrice: hasDiscount ? numericOriginal : undefined,
      discountPercent,
      condition,
      conditionLabel:
        condition === 'used' ? 'کارکرده · تست‌شده' : 'آکبند · پلمپ شرکتی',
      conditionNote:
        condition === 'used'
          ? 'بررسی فنی توسط فروشگاه پیش از تحویل'
          : undefined,
      usedReport:
        condition === 'used'
          ? {
              batteryHealth: batteryHealth.trim() || 'ثبت پس از بررسی فنی',
              cosmeticGrade: cosmeticGrade.trim() || 'بررسی‌شده در فروشگاه',
              registryStatus: 'استعلام وضعیت رجیستری هنگام خرید',
              origin: 'عرضه در فروشگاه موبایل سارانی (پاناتل)',
              testHours: 'تست فنی پیش از تحویل',
            }
          : undefined,
      inStock: numericStock > 0,
      stockCount: numericStock,
      variants: parsedVariants.length > 0 ? parsedVariants : ['رنگ استاندارد'],
      specs:
        parsedSpecs.length > 0
          ? parsedSpecs
          : ['عرضه در موبایل سارانی (پاناتل)', 'هماهنگی ارسال با فروشگاه'],
      description:
        description.trim() ||
        `${cleanTitle} در فروشگاه موبایل سارانی (پاناتل)؛ برای استعلام موجودی و قیمت نهایی با فروشگاه تماس بگیرید.`,
      visualKind:
        editingProduct?.visualKind ??
        templateProduct?.visualKind ??
        DEFAULT_VISUAL_BY_CATEGORY[categoryId],
      imageUrl: cleanImage || undefined,
      featured,
      isCustomProduct: editingProduct ? editingProduct.isCustomProduct : true,
    };

    onSaveProduct(newProduct, cleanImage.startsWith('data:') ? cleanImage : undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-editor-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[92vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#2563EB]/10 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
              <PackagePlus className="w-5 h-5" />
            </span>
            <div>
              <h2
                id="product-editor-title"
                className="text-base font-extrabold text-[#0F172A] dark:text-white"
              >
                {editingProduct
                  ? 'ویرایش محصول فروشگاه'
                  : templateProduct
                    ? 'ساخت محصول جدید از روی نمونه مشابه'
                    : 'افزودن محصول جدید به فروشگاه'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                بدون نیاز به کدنویسی؛ مشخصات، عکس، قیمت خرید و فروش را وارد کنید تا کالا بلافاصله در فروشگاه منتشر شود
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن فرم محصول"
            className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Row 1: Image Upload + Basic Identity */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Image Picker & Preview */}
            <div className="md:col-span-4 space-y-2.5">
              <div className="aspect-square rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                <ProductVisual
                  kind={
                    editingProduct?.visualKind ??
                    templateProduct?.visualKind ??
                    DEFAULT_VISUAL_BY_CATEGORY[categoryId]
                  }
                  imageUrl={imageUrlInput.trim() || imagePreview || undefined}
                  title={title || 'پیش‌نمایش محصول'}
                  brand={brand}
                />
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePickImageFile}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 hover:bg-[#2563EB] text-[#2563EB] dark:text-blue-400 hover:text-white border border-blue-200/80 dark:border-blue-800/70 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>انتخاب عکس از گوشی یا کامپیوتر</span>
              </button>

              <input
                type="url"
                dir="ltr"
                value={imageUrlInput}
                onChange={(e) => {
                  setImageUrlInput(e.target.value);
                  if (e.target.value.trim()) setImagePreview(e.target.value.trim());
                }}
                placeholder="یا لینک مستقیم عکس (https://...)"
                className="w-full h-8 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[11px] text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
              />
              {imageError && (
                <div className="text-[11px] text-rose-500 font-semibold">{imageError}</div>
              )}
            </div>

            {/* Core Fields */}
            <div className="md:col-span-8 space-y-3">
              <div>
                <label className="block text-xs font-extrabold text-[#0F172A] dark:text-white mb-1">
                  نام فارسی محصول *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلاً: گوشی سامسونگ Galaxy S25 Ultra ظرفیت ۲۵۶ گیگابایت"
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs font-semibold text-[#0F172A] dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  نام انگلیسی محصول (برای جستجوی راحت‌تر)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={englishTitle}
                  onChange={(e) => setEnglishTitle(e.target.value)}
                  placeholder="e.g. Samsung Galaxy S25 Ultra 256GB"
                  className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-[#2563EB] text-xs text-[#0F172A] dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    دسته‌بندی اصلی
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => handleCategoryChange(e.target.value as CategoryId)}
                    className="w-full h-9 px-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.shortTitle}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    زیردسته
                  </label>
                  <select
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  >
                    {activeCategoryObj.subcategories.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    برند کالا
                  </label>
                  <input
                    type="text"
                    list="sarani-brand-suggestions"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Apple, JBL..."
                    className="w-full h-9 px-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
                  />
                  <datalist id="sarani-brand-suggestions">
                    {QUICK_BRANDS.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Pricing, Cost Price & Live Profit Margin */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                قیمت‌گذاری و محاسبه سود هر واحد
              </span>
              <span
                className={`text-xs font-extrabold tabular-nums ${
                  unitProfit >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                سود خالص هر عدد: {formatToman(unitProfit)} ({toPersianDigits(marginPercent)}٪)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  قیمت خرید شما (تومان)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={costInput}
                  onChange={(e) => setCostInput(normalizeEnglishDigits(e.target.value))}
                  className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#0F172A] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
                <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                  {formatToman(numericCost)}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  قیمت فروش به مشتری (تومان) *
                </label>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  dir="ltr"
                  value={priceInput}
                  onChange={(e) => setPriceInput(normalizeEnglishDigits(e.target.value))}
                  className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-[#2563EB] dark:text-blue-400 tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
                <div className="text-[10px] text-[#2563EB] dark:text-blue-400 font-semibold mt-0.5 tabular-nums">
                  {formatToman(numericPrice)}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  قیمت قبل تخفیف (اختیاری)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={originalPriceInput}
                  onChange={(e) =>
                    setOriginalPriceInput(normalizeEnglishDigits(e.target.value))
                  }
                  placeholder="خالی = بدون تخفیف"
                  className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-200 tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  تعداد موجودی انبار
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={stockInput}
                  onChange={(e) => setStockInput(normalizeEnglishDigits(e.target.value))}
                  className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-[#0F172A] dark:text-white tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {numericStock > 0 ? `${toPersianDigits(numericStock)} عدد موجود` : 'ناموجود'}
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Condition, Showcase Toggle, Variants & Specs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                  وضعیت کالا
                </span>
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                  <button
                    type="button"
                    onClick={() => setCondition('new')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                      condition === 'new'
                        ? 'bg-[#0F172A] dark:bg-[#2563EB] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    آکبند و نو
                  </button>
                  <button
                    type="button"
                    onClick={() => setCondition('used')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                      condition === 'used'
                        ? 'bg-[#F97316] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    کارکرده تست‌شده
                  </button>
                </div>
              </div>

              {condition === 'used' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={batteryHealth}
                    onChange={(e) => setBatteryHealth(e.target.value)}
                    placeholder="سلامت باتری (مثلاً ۹۶٪)"
                    className="h-9 px-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-[11px] font-semibold text-[#0F172A] dark:text-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={cosmeticGrade}
                    onChange={(e) => setCosmeticGrade(e.target.value)}
                    placeholder="گرید ظاهری"
                    className="h-9 px-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-[11px] font-semibold text-[#0F172A] dark:text-white focus:outline-none"
                  />
                </div>
              )}

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#2563EB]"
                />
                <Sparkles className="w-4 h-4 text-[#F97316] shrink-0" />
                <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100">
                  نمایش در «ویترین فروشگاه» (صفحه اول)
                </span>
              </label>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  رنگ‌ها یا مدل‌های قابل انتخاب (با ویرگول جدا کنید)
                </label>
                <input
                  type="text"
                  value={variantsText}
                  onChange={(e) => setVariantsText(e.target.value)}
                  placeholder="مشکی، آبی تیتانیوم، سفید"
                  className="w-full h-9 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  ویژگی‌های کلیدی (هر خط یک ویژگی)
                </label>
                <textarea
                  rows={3}
                  value={specsText}
                  onChange={(e) => setSpecsText(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  توضیح کوتاه برای مشتری (اختیاری)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="توضیح مختصر درباره کیفیت، گارانتی و کاربرد محصول..."
                  className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <div>
              {editingProduct?.isCustomProduct && onDeleteProduct && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteProduct(editingProduct.id, editingProduct.title);
                    onClose();
                  }}
                  className="h-10 px-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-600 hover:text-white text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>حذف این محصول</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>
                  {editingProduct ? 'ذخیره تغییرات محصول' : 'ثبت و انتشار در فروشگاه'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
