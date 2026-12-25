import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Wrench } from 'lucide-react';
import {
  CatalogFilterCategory,
  PAYMENT_OPTIONS,
  PRODUCTS,
  PaymentOption,
  PhoneModelFilter,
  PriceRangeFilter,
  Product,
  SHIPPING_OPTIONS,
  ShippingOption,
  SortOption,
  getProductSalesScore,
  isComparableProduct,
  isShowcaseProduct,
} from './data/storeData';
import { Header } from './components/Header';
import { DynamicBannerSlider } from './components/DynamicBannerSlider';
import { QuickCategoryStrip } from './components/QuickCategoryStrip';
import { CatalogSection } from './components/CatalogSection';
import { BundlesSection } from './components/BundlesSection';
import { BrandsAndFooter } from './components/BrandsAndFooter';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { AboutContactModal } from './components/AboutContactModal';
import { InvoiceData, InvoiceModal, InvoiceType } from './components/InvoiceModal';
import { CompareModal } from './components/CompareModal';
import { CompareTray } from './components/CompareTray';
import { WishlistModal } from './components/WishlistModal';
import { OrderTrackingModal, SavedOrderRecord } from './components/OrderTrackingModal';
import { ImageManagerModal } from './components/ImageManagerModal';
import { ManagementTab, StoreManagementModal } from './components/StoreManagementModal';
import { QuickPriceStockModal } from './components/QuickPriceStockModal';
import { ProductEditorModal } from './components/ProductEditorModal';
import {
  FlyToCartEvent,
  FlyToCartOverlay,
  resolveFlyRects,
} from './components/FlyToCartOverlay';
import { formatToman, toPersianDigits } from './utils/formatters';
import {
  clearAllCustomImages,
  deleteCustomImage,
  formatFileSizeFa,
  loadCustomImages,
  optimizeImageFileWithStats,
  saveCustomImage,
} from './utils/imageStorage';
import {
  ProductOverride,
  applyProductOverrides,
  computePriceOverrideUpdate,
  loadCustomProducts,
  loadProductOverrides,
  saveCustomProducts,
  saveProductOverrides,
} from './utils/productOverrides';
import {
  StoreExpense,
  loadStoreExpenses,
  saveStoreExpenses,
} from './utils/storeAccounting';
import { MobileRepairSection } from './components/MobileRepairSection';
import {
  RepairTicket,
  loadRepairTickets,
  saveRepairTickets,
} from './data/repairData';
import {
  RepairPart,
  getTodayPersianShortDate,
  loadRepairParts,
  saveRepairParts,
} from './data/repairPartsData';
import {
  StoreSettings,
  buildWhatsAppUrl,
  loadStoreSettings,
  saveStoreSettings,
} from './utils/storeSettings';
import {
  BannerSlideTarget,
  CustomBannerSlide,
  loadBannerSlides,
  saveBannerSlides,
} from './utils/bannerSlides';
import { RepairReceiptModal } from './components/RepairReceiptModal';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import {
  InlineEditModeBar,
  SiteContentProvider,
  useSiteContent,
} from './components/InlineTextEditor';
import {
  MediaImportProvider,
} from './components/MediaImportContext';
import {
  MobileBottomNav,
  MobileNavDestination,
} from './components/MobileBottomNav';
import {
  downloadFullStoreBackup,
  restoreFullStoreBackupFromFile,
} from './utils/backupStorage';
import { BUNDLED_IMAGES } from './utils/bundledAssets';

const CART_STORAGE_KEY = 'sarani_store_cart_v1';
const WISHLIST_STORAGE_KEY = 'sarani_store_wishlist_v1';
const ORDERS_STORAGE_KEY = 'sarani_store_orders_v1';
const THEME_STORAGE_KEY = 'sarani_store_theme_v1';

interface ToastState {
  id: number;
  message: string;
}

function StoreApp() {
  const { isEditMode } = useSiteContent();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] =
    useState<CatalogFilterCategory>('showcase');
  const [activeSubcategory, setActiveSubcategory] = useState<string | null>(null);
  const [activeBrand, setActiveBrand] = useState<string>('همه');
  const [phoneModelFilter, setPhoneModelFilter] = useState<PhoneModelFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('all');
  const [activePage, setActivePage] = useState<'home' | 'repair'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#repair'
      ? 'repair'
      : 'home'
  );
  const [activeMobileNav, setActiveMobileNav] = useState<MobileNavDestination>(() =>
    typeof window !== 'undefined' && window.location.hash === '#repair'
      ? 'repair'
      : 'home'
  );
  const mobileNavLockUntilRef = useRef<number>(0);
  const [onlyInStock, setOnlyInStock] = useState(false);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<InvoiceData | null>(null);
  const [compareItems, setCompareItems] = useState<Product[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isImageManagerOpen, setIsImageManagerOpen] = useState(false);
  const [isStoreManagementOpen, setIsStoreManagementOpen] = useState(false);
  const [storeManagementTab, setStoreManagementTab] =
    useState<ManagementTab>('analytics');
  const [quickEditProductId, setQuickEditProductId] = useState<string | null>(null);
  const [customProducts, setCustomProducts] = useState<Product[]>(() =>
    loadCustomProducts()
  );
  const [expenses, setExpenses] = useState<StoreExpense[]>(() =>
    loadStoreExpenses()
  );
  const [repairTickets, setRepairTickets] = useState<RepairTicket[]>(() =>
    loadRepairTickets()
  );
  const [repairParts, setRepairParts] = useState<RepairPart[]>(() =>
    loadRepairParts()
  );
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() =>
    loadStoreSettings()
  );
  const [bannerSlides, setBannerSlides] = useState<CustomBannerSlide[]>(() =>
    loadBannerSlides(PRODUCTS)
  );
  const [activeRepairReceipt, setActiveRepairReceipt] =
    useState<RepairTicket | null>(null);
  const [productEditorState, setProductEditorState] = useState<{
    isOpen: boolean;
    editingProduct: Product | null;
    templateProduct: Product | null;
  }>({
    isOpen: false,
    editingProduct: null,
    templateProduct: null,
  });
  const [productOverrides, setProductOverrides] = useState<
    Record<string, ProductOverride>
  >(() => loadProductOverrides());
  const [customImages, setCustomImages] = useState<Record<string, string>>({});
  const [flights, setFlights] = useState<FlyToCartEvent[]>([]);
  const [cartBumpKey, setCartBumpKey] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);

  const imageFileInputRef = useRef<HTMLInputElement>(null);
  const pendingImageTargetRef = useRef<{
    key: string;
    label: string;
    maxDimension: number;
  } | null>(null);

  const [selectedShippingId, setSelectedShippingId] =
    useState<ShippingOption['id']>('tehran-express');
  const [selectedPaymentId, setSelectedPaymentId] =
    useState<PaymentOption['id']>('online');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as CartItem[];
      }
    } catch {
      // Ignore storage parse error
    }
    return [];
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as string[];
      }
    } catch {
      // Ignore storage parse error
    }
    return [];
  });

  const [savedOrders, setSavedOrders] = useState<SavedOrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as SavedOrderRecord[];
      }
    } catch {
      // Ignore storage parse error
    }
    return [];
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    let initial = false;
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        initial = savedTheme === 'dark';
      } else if (
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ) {
        initial = true;
      }
    } catch {
      // Ignore storage read error
    }
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', initial);
    }
    return initial;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage write error
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage write error
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage write error
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(savedOrders));
    } catch {
      // Ignore storage write error
    }
  }, [savedOrders]);

  useEffect(() => {
    let mounted = true;
    loadCustomImages().then((loaded) => {
      if (mounted && Object.keys(loaded).length > 0) {
        setCustomImages(loaded);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Automatically migrate any base64 slide images stored inside localStorage into IndexedDB
  // so localStorage never overflows and silently drops saved banners.
  useEffect(() => {
    const legacySlides = bannerSlides.filter(
      (s) => typeof s.imageSource === 'string' && s.imageSource.startsWith('data:image/')
    );
    if (legacySlides.length === 0) return;

    let cancelled = false;
    (async () => {
      const migrated: Record<string, string> = {};
      for (const slide of legacySlides) {
        const key = `banner-slide-${slide.id}`;
        try {
          await saveCustomImage(key, slide.imageSource);
          migrated[key] = slide.imageSource;
        } catch {
          // Leave untouched if IndexedDB write fails
        }
      }
      if (cancelled || Object.keys(migrated).length === 0) return;
      setCustomImages((prev) => ({ ...prev, ...migrated }));
      setBannerSlides((prev) => {
        const cleaned = prev.map((s) => {
          const key = `banner-slide-${s.id}`;
          return migrated[key] ? { ...s, imageSource: 'showroomGround' } : s;
        });
        saveBannerSlides(cleaned);
        return cleaned;
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [bannerSlides]);

  const showToast = (message: string) => {
    const id = Date.now();
    setToast({ id, message });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3200);
  };

  const handleTriggerImageImport = (
    key: string,
    label: string,
    maxDimension = 1000
  ) => {
    pendingImageTargetRef.current = { key, label, maxDimension };
    if (imageFileInputRef.current) {
      imageFileInputRef.current.value = '';
      imageFileInputRef.current.click();
    }
  };

  const handleImageFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    const target = pendingImageTargetRef.current;
    pendingImageTargetRef.current = null;
    e.target.value = '';
    if (!file || !target) return;

    try {
      const optimized = await optimizeImageFileWithStats(file, target.maxDimension);
      await saveCustomImage(target.key, optimized.dataUrl);
      setCustomImages((prev) => ({
        ...prev,
        [target.key]: optimized.dataUrl,
      }));
      const formatLabel = optimized.format.toUpperCase();
      const sizeNote =
        optimized.savedPercent > 0
          ? `${toPersianDigits(formatFileSizeFa(optimized.optimizedBytes))} · ${toPersianDigits(optimized.savedPercent)}٪ سبک‌تر (${formatLabel})`
          : `${toPersianDigits(formatFileSizeFa(optimized.optimizedBytes))} (${formatLabel})`;
      showToast(`تصویر «${target.label}» بهینه و ذخیره شد — ${sizeNote}`);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'خطا در بهینه‌سازی یا ذخیره تصویر انتخاب‌شده'
      );
    }
  };

  const handleSetImageUrl = async (key: string, url: string, label: string) => {
    try {
      await saveCustomImage(key, url);
      setCustomImages((prev) => ({
        ...prev,
        [key]: url,
      }));
      showToast(`لینک تصویر «${label}» ثبت و ذخیره شد`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'ثبت لینک تصویر ناموفق بود'
      );
    }
  };

  const handleResetImage = async (key: string, label: string) => {
    await deleteCustomImage(key);
    setCustomImages((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    showToast(`تصویر «${label}» به حالت پیش‌فرض بازگشت`);
  };

  const handleResetAllImages = async () => {
    await clearAllCustomImages();
    setCustomImages({});
    showToast('تمام تصاویر به حالت پیش‌فرض فروشگاه بازگشتند');
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openRepairPage = () => {
    mobileNavLockUntilRef.current = Date.now() + 750;
    setActivePage('repair');
    setActiveMobileNav('repair');
    if (typeof window !== 'undefined' && window.location.hash !== '#repair') {
      window.location.hash = 'repair';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHomeAndScroll = (sectionId?: string) => {
    const wasRepair = activePage === 'repair';
    mobileNavLockUntilRef.current = Date.now() + 750;
    setActivePage('home');
    setActiveMobileNav(
      sectionId === 'catalog-section'
        ? 'catalog'
        : sectionId === 'bundles-section'
          ? 'used'
          : 'home'
    );
    if (typeof window !== 'undefined' && window.location.hash === '#repair') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    if (sectionId) {
      if (wasRepair) {
        window.setTimeout(() => scrollToSection(sectionId), 60);
      } else {
        scrollToSection(sectionId);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#repair') {
        setActivePage('repair');
        setActiveMobileNav('repair');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        setActivePage('home');
        setActiveMobileNav('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (activePage === 'repair') return;
    let ticking = false;
    const sections: { id: string; dest: MobileNavDestination }[] = [
      { id: 'bundles-section', dest: 'used' },
      { id: 'catalog-section', dest: 'catalog' },
    ];

    const updateActiveNavFromScroll = () => {
      ticking = false;
      if (Date.now() < mobileNavLockUntilRef.current) return;
      const scrollTop = window.scrollY;
      if (scrollTop < 180) {
        setActiveMobileNav((prev) => (prev === 'home' ? prev : 'home'));
        return;
      }
      const probeY = scrollTop + window.innerHeight * 0.34;
      let next: MobileNavDestination = 'home';
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= probeY) {
          next = sec.dest;
          break;
        }
      }
      setActiveMobileNav((prev) => (prev === next ? prev : next));
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActiveNavFromScroll);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activePage]);

  const handleSelectCategory = (
    catId: CatalogFilterCategory,
    subcategory?: string
  ) => {
    setActiveCategory(catId);
    setActiveSubcategory(subcategory ?? null);
    setPhoneModelFilter('all');
    if (catId !== 'all' && catId !== 'showcase') {
      goHomeAndScroll('catalog-section');
    } else if (activePage === 'repair') {
      goHomeAndScroll();
    }
  };

  const handlePhoneModelFilterChange = (model: PhoneModelFilter) => {
    setPhoneModelFilter(model);
    if (model !== 'all') {
      setActiveCategory('cases-protectors');
      setActiveSubcategory(null);
      setActiveBrand('همه');
      const label =
        model === 'iphone' ? 'آیفون' : model === 'samsung' ? 'سامسونگ' : 'شیائومی';
      showToast(`نمایش قاب‌ها و محافظ لنزهای مناسب گوشی ${label}`);
    }
  };

  const handleBrandFilterChange = (brand: string) => {
    setActiveBrand(brand);
    if (brand !== 'همه') {
      setPhoneModelFilter('all');
      showToast(`فیلتر محصولات برند ${brand} اعمال شد`);
    }
  };

  const handleBrandShowcaseClick = (brandName: string) => {
    setSearchQuery('');
    setActiveCategory('all');
    setActiveSubcategory(null);
    setPhoneModelFilter('all');

    if (brandName === 'Xiaomi' || brandName === 'POCO') {
      setActiveBrand('Xiaomi / POCO');
    } else if (
      ['Apple', 'Samsung', 'Huawei', 'JBL', 'Yesido', 'Mcdodo', 'Energizer', 'Kingstar', 'O2', 'NDR', 'Hoosh'].includes(
        brandName
      )
    ) {
      setActiveBrand(brandName);
    } else {
      setActiveBrand('همه');
      setSearchQuery(brandName);
    }
    scrollToSection('catalog-section');
    showToast(`نمایش محصولات برند ${brandName}`);
  };

  const handleResetAll = () => {
    setSearchQuery('');
    setActiveCategory('showcase');
    setActiveSubcategory(null);
    setActiveBrand('همه');
    setPhoneModelFilter('all');
    setSortBy('default');
    setPriceRange('all');
    setOnlyInStock(false);
  };

  const handleAddToCart = (
    product: Product,
    variant: string,
    sourceEl?: HTMLElement | null
  ) => {
    if (product.inStock === false) {
      showToast('این محصول در حال حاضر ناموجود است');
      return;
    }
    if (sourceEl) {
      const { startRect, endRect } = resolveFlyRects(sourceEl);
      const flightId = Date.now() + Math.random();
      setFlights((prev) => [...prev, { id: flightId, product, startRect, endRect }]);
    } else {
      setCartBumpKey((k) => k + 1);
    }
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.variant === variant
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + 1,
        };
        return updated;
      }
      return [...prev, { product, variant, quantity: 1 }];
    });
    showToast(`«${product.title}» به سبد خرید اضافه شد`);
  };

  const handleAddBundleToCart = (bundleItems: Product[], bundleTitle: string) => {
    const available = bundleItems.filter((p) => p.inStock !== false);
    if (available.length === 0) {
      showToast('اقلام این پکیج در حال حاضر ناموجود هستند');
      return;
    }
    setCartBumpKey((k) => k + 1);
    setCart((prev) => {
      const updated = [...prev];
      for (const product of available) {
        const variant = product.variants[0] ?? 'نسخه استاندارد';
        const idx = updated.findIndex(
          (item) => item.product.id === product.id && item.variant === variant
        );
        if (idx > -1) {
          updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        } else {
          updated.push({ product, variant, quantity: 1 });
        }
      }
      return updated;
    });
    showToast(`«${bundleTitle}» (${toPersianDigits(available.length)} کالا) به سبد خرید اضافه شد`);
    setIsCartOpen(true);
  };

  const handleFlightLanded = (id: number) => {
    setFlights((prev) => prev.filter((f) => f.id !== id));
    setCartBumpKey((k) => k + 1);
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      if (exists) {
        showToast(`«${product.title}» از علاقه‌مندی‌ها حذف شد`);
        return prev.filter((id) => id !== product.id);
      }
      showToast(`«${product.title}» به علاقه‌مندی‌ها اضافه شد`);
      return [product.id, ...prev];
    });
  };

  const handleUpdateQty = (productId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.variant === variant) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.variant === variant)
      )
    );
  };

  const buildInvoiceSnapshot = (type: InvoiceType, itemsSnapshot: CartItem[]): InvoiceData => {
    const serial = Math.floor(1040 + Math.random() * 8900);
    const prefix = type === 'official' ? 'SRN-INV' : 'SRN-PRO';
    const issuedAt = new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    const itemsSubtotal = itemsSnapshot.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const shippingOpt =
      SHIPPING_OPTIONS.find((opt) => opt.id === selectedShippingId) ??
      SHIPPING_OPTIONS[0];
    const isFree =
      shippingOpt.fee === 0 ||
      (shippingOpt.freeThreshold !== undefined &&
        itemsSubtotal >= shippingOpt.freeThreshold);
    const shippingFee = isFree ? 0 : shippingOpt.fee;

    const paymentOpt =
      PAYMENT_OPTIONS.find((opt) => opt.id === selectedPaymentId) ??
      PAYMENT_OPTIONS[0];

    return {
      type,
      invoiceNumber: `${prefix}-${toPersianDigits(serial)}`,
      issuedAt,
      items: itemsSnapshot,
      shippingLabel: shippingOpt.label,
      shippingFee,
      paymentLabel: paymentOpt.label,
    };
  };

  useEffect(() => {
    saveProductOverrides(productOverrides);
  }, [productOverrides]);

  useEffect(() => {
    saveCustomProducts(customProducts);
  }, [customProducts]);

  useEffect(() => {
    saveStoreExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    saveRepairTickets(repairTickets);
  }, [repairTickets]);

  const handleCreateRepairTicket = (
    payload: Omit<RepairTicket, 'id' | 'trackingCode' | 'statusStep' | 'createdAt'>
  ): RepairTicket => {
    const codeNumber = Math.floor(3000 + Math.random() * 6900);
    const createdAt = new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .format(new Date())
      .replace(',', ' ·');

    const newTicket: RepairTicket = {
      ...payload,
      id: `rep-${Date.now().toString(36)}`,
      trackingCode: `REP-${codeNumber}`,
      statusStep: 0,
      createdAt,
    };

    setRepairTickets((prev) => [newTicket, ...prev]);
    showToast(`درخواست تعمیر ثبت شد · کد پیگیری: ${newTicket.trackingCode}`);
    return newTicket;
  };

  const handleUpdateRepairTicket = (
    ticketId: string,
    patch: Partial<Pick<RepairTicket, 'statusStep' | 'finalPrice' | 'note'>>
  ) => {
    setRepairTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, ...patch } : t))
    );
    showToast('وضعیت پرونده تعمیر به‌روزرسانی شد');
  };

  const handleDeleteRepairTicket = (ticketId: string) => {
    setRepairTickets((prev) => prev.filter((t) => t.id !== ticketId));
    showToast('پرونده تعمیر حذف شد');
  };

  useEffect(() => {
    saveRepairParts(repairParts);
  }, [repairParts]);

  const handleAddRepairPart = (
    payload: Omit<RepairPart, 'id' | 'lastRestockedAt'>
  ) => {
    const newPart: RepairPart = {
      ...payload,
      id: `part-${Date.now().toString(36)}`,
      lastRestockedAt: getTodayPersianShortDate(),
    };
    setRepairParts((prev) => [newPart, ...prev]);
    showToast(`قطعه «${newPart.name}» به انبار تعمیرگاه اضافه شد`);
  };

  const handleUpdateRepairPart = (
    partId: string,
    patch: Partial<Omit<RepairPart, 'id'>>
  ) => {
    setRepairParts((prev) =>
      prev.map((p) => (p.id === partId ? { ...p, ...patch } : p))
    );
    if ('name' in patch || 'stockQty' in patch || 'minStock' in patch) {
      showToast('اطلاعات قطعه در انبار تعمیرگاه به‌روزرسانی شد');
    }
  };

  const handleAdjustRepairPartStock = (partId: string, delta: number) => {
    const target = repairParts.find((p) => p.id === partId);
    if (!target) return;
    const nextQty = Math.max(0, target.stockQty + delta);
    const today = getTodayPersianShortDate();
    setRepairParts((prev) =>
      prev.map((p) =>
        p.id === partId
          ? {
              ...p,
              stockQty: nextQty,
              lastRestockedAt: delta > 0 ? today : p.lastRestockedAt,
            }
          : p
      )
    );
    if (delta >= 5) {
      showToast(`${toPersianDigits(delta)} عدد به موجودی «${target.name}» اضافه شد`);
    } else if (nextQty === 0) {
      showToast(`هشدار: موجودی «${target.name}» به صفر رسید`);
    } else if (delta < 0 && nextQty <= target.minStock && target.isHighDemand) {
      showToast(`هشدار کمبود قطعه پرمصرف: «${target.name}» (${toPersianDigits(nextQty)} عدد)`);
    }
  };

  const handleDeleteRepairPart = (partId: string, name: string) => {
    setRepairParts((prev) => prev.filter((p) => p.id !== partId));
    showToast(`قطعه «${name}» از انبار حذف شد`);
  };

  const combinedBaseProducts = useMemo(
    () => [...customProducts, ...PRODUCTS],
    [customProducts]
  );

  const baseProductMap = useMemo(
    () => new Map(combinedBaseProducts.map((p) => [p.id, p])),
    [combinedBaseProducts]
  );

  const productsWithCustomImages = useMemo(() => {
    const withImages = combinedBaseProducts.map((p) =>
      customImages[p.id] ? { ...p, imageUrl: customImages[p.id] } : p
    );
    return applyProductOverrides(withImages, productOverrides);
  }, [combinedBaseProducts, customImages, productOverrides]);

  const productMap = useMemo(
    () => new Map(productsWithCustomImages.map((p) => [p.id, p])),
    [productsWithCustomImages]
  );

  const overriddenIds = useMemo(
    () => Object.keys(productOverrides),
    [productOverrides]
  );

  const handleOpenStoreManagement = (tab: ManagementTab = 'analytics') => {
    setStoreManagementTab(tab);
    setIsStoreManagementOpen(true);
  };

  const handleOpenAddProduct = () => {
    setProductEditorState({
      isOpen: true,
      editingProduct: null,
      templateProduct: null,
    });
  };

  const handleOpenDuplicateProduct = (product: Product) => {
    setProductEditorState({
      isOpen: true,
      editingProduct: null,
      templateProduct: product,
    });
  };

  const handleOpenEditCustomProduct = (product: Product) => {
    setProductEditorState({
      isOpen: true,
      editingProduct: product,
      templateProduct: null,
    });
  };

  const handleSaveCustomProduct = async (
    product: Product,
    customImageDataUrl?: string
  ) => {
    if (customImageDataUrl) {
      await saveCustomImage(product.id, customImageDataUrl);
      setCustomImages((prev) => ({
        ...prev,
        [product.id]: customImageDataUrl,
      }));
    }

    const storedProduct: Product = {
      ...product,
      imageUrl: customImageDataUrl ? undefined : product.imageUrl,
      isCustomProduct: true,
    };

    const isUpdate = customProducts.some((p) => p.id === product.id);
    setCustomProducts((prev) =>
      isUpdate
        ? prev.map((p) => (p.id === product.id ? storedProduct : p))
        : [storedProduct, ...prev]
    );

    // Clear stale price/stock quick-edit overrides so editor values take effect cleanly
    setProductOverrides((prev) => {
      if (!prev[product.id]) return prev;
      const next = { ...prev };
      delete next[product.id];
      return next;
    });

    showToast(
      isUpdate
        ? `تغییرات محصول «${product.title}» ذخیره شد`
        : `محصول جدید «${product.title}» در ویترین فروشگاه ثبت شد`
    );
  };

  const handleDeleteCustomProduct = async (productId: string, title: string) => {
    setCustomProducts((prev) => prev.filter((p) => p.id !== productId));
    setProductOverrides((prev) => {
      if (!prev[productId]) return prev;
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    if (customImages[productId]) {
      await deleteCustomImage(productId);
      setCustomImages((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
    }
    showToast(`محصول «${title}» از فروشگاه حذف شد`);
  };

  const handleAddExpense = (expense: Omit<StoreExpense, 'id'>) => {
    const newExpense: StoreExpense = {
      ...expense,
      id: `exp-${Date.now().toString(36)}`,
    };
    setExpenses((prev) => [newExpense, ...prev]);
    showToast(`هزینه «${expense.title}» در دفتر حسابداری ثبت شد`);
  };

  const handleDeleteExpense = (expenseId: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
    showToast('ردیف هزینه از دفتر حسابداری حذف شد');
  };

  const handleUpdateProductOverride = (
    productId: string,
    patch: ProductOverride,
    toastMessage?: string
  ) => {
    setProductOverrides((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] ?? {}),
        ...patch,
      },
    }));
    if (toastMessage) {
      showToast(toastMessage);
    }
  };

  const handleBulkAdjustPrices = (productIds: string[], percentDelta: number) => {
    if (productIds.length === 0) return;
    setProductOverrides((prev) => {
      const next = { ...prev };
      for (const id of productIds) {
        const current = productMap.get(id);
        const base = baseProductMap.get(id);
        if (!current || !base) continue;
        const adjusted =
          Math.round((current.price * (100 + percentDelta)) / 100 / 1000) * 1000;
        const pricePatch = computePriceOverrideUpdate(
          base,
          Math.max(10_000, adjusted),
          percentDelta < 0
            ? Math.max(base.originalPrice ?? 0, current.originalPrice ?? current.price)
            : null
        );
        next[id] = {
          ...(next[id] ?? {}),
          ...pricePatch,
        };
      }
      return next;
    });
    const absPct = toPersianDigits(Math.abs(percentDelta));
    showToast(
      percentDelta < 0
        ? `تخفیف ${absPct}٪ روی ${toPersianDigits(productIds.length)} محصول اعمال شد`
        : `قیمت ${toPersianDigits(productIds.length)} محصول ${absPct}٪ افزایش یافت`
    );
  };

  const handleResetProductOverride = (productId: string, title: string) => {
    setProductOverrides((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    showToast(`قیمت و موجودی «${title}» به حالت پیش‌فرض بازگشت`);
  };

  const handleResetAllOverrides = () => {
    setProductOverrides({});
    showToast('قیمت و موجودی تمام کالاها به حالت پیش‌فرض بازگشت');
  };

  const resolvedCart = useMemo(
    () =>
      cart.map((item) => ({
        ...item,
        product: productMap.get(item.product.id) ?? item.product,
      })),
    [cart, productMap]
  );

  const resolvedCompareItems = useMemo(
    () => compareItems.map((item) => productMap.get(item.id) ?? item),
    [compareItems, productMap]
  );

  const resolvedQuickViewProduct = useMemo(
    () =>
      quickViewProduct
        ? productMap.get(quickViewProduct.id) ?? quickViewProduct
        : null,
    [quickViewProduct, productMap]
  );

  const handleIssueProforma = () => {
    if (resolvedCart.length === 0) return;
    const invoice = buildInvoiceSnapshot('proforma', [...resolvedCart]);
    setIsCartOpen(false);
    setActiveInvoice(invoice);
    showToast(`پیش‌فاکتور شماره ${invoice.invoiceNumber} صادر شد`);
  };

  const handleCheckout = () => {
    if (resolvedCart.length === 0) return;
    const itemsCopy = [...resolvedCart];
    const invoice = buildInvoiceSnapshot('official', itemsCopy);
    const itemsTotal = itemsCopy.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const newOrder: SavedOrderRecord = {
      orderNumber: invoice.invoiceNumber,
      issuedAt: invoice.issuedAt,
      items: itemsCopy,
      totalAmount: itemsTotal + (invoice.shippingFee ?? 0),
      shippingLabel: invoice.shippingLabel ?? '',
      paymentLabel: invoice.paymentLabel ?? '',
      statusStep: 2,
    };

    setSavedOrders((prev) => [newOrder, ...prev].slice(0, 10));
    setCart([]);
    setIsCartOpen(false);
    setActiveInvoice(invoice);
    showToast(`سفارش ثبت و فاکتور رسمی ${invoice.invoiceNumber} صادر شد`);
  };

  const handleToggleCompare = (product: Product) => {
    setCompareItems((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        showToast(`«${product.title}» از لیست مقایسه حذف شد`);
        return prev.filter((item) => item.id !== product.id);
      }
      if (prev.length >= 4) {
        showToast('حداکثر ۴ محصول را می‌توان به‌صورت همزمان مقایسه کرد');
        return prev;
      }
      showToast(`«${product.title}» به لیست مقایسه اضافه شد`);
      return [...prev, product];
    });
  };

  const comparableProducts = useMemo(
    () => productsWithCustomImages.filter(isComparableProduct),
    [productsWithCustomImages]
  );

  const compareIds = useMemo(
    () => resolvedCompareItems.map((item) => item.id),
    [resolvedCompareItems]
  );

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => productMap.get(id))
        .filter((p): p is Product => Boolean(p)),
    [wishlistIds, productMap]
  );

  const newProducts = useMemo(
    () => productsWithCustomImages.filter((p) => p.condition !== 'used'),
    [productsWithCustomImages]
  );

  const usedProducts = useMemo(
    () => productsWithCustomImages.filter((p) => p.condition === 'used'),
    [productsWithCustomImages]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = newProducts.filter((product) => {
      if (activeCategory === 'showcase') {
        if (!isShowcaseProduct(product)) return false;
      } else if (activeCategory !== 'all' && product.categoryId !== activeCategory) {
        return false;
      }
      if (activeSubcategory && product.subcategory !== activeSubcategory) {
        return false;
      }
      if (activeBrand !== 'همه') {
        const matchesBrand =
          product.brandFilterKey === activeBrand ||
          product.brand.toLowerCase().includes(activeBrand.toLowerCase());
        if (!matchesBrand) return false;
      }
      if (phoneModelFilter !== 'all') {
        if (product.compatiblePhoneBrand !== phoneModelFilter) {
          return false;
        }
      }
      if (onlyInStock && product.inStock === false) {
        return false;
      }
      if (priceRange === 'under-2m' && product.price >= 2000000) {
        return false;
      }
      if (
        priceRange === '2m-10m' &&
        (product.price < 2000000 || product.price > 10000000)
      ) {
        return false;
      }
      if (priceRange === 'over-10m' && product.price <= 10000000) {
        return false;
      }
      if (query) {
        const haystack = [
          product.title,
          product.englishTitle,
          product.brand,
          product.subcategory,
          product.description,
          ...product.variants,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...matched].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...matched].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'bestselling') {
      return [...matched].sort(
        (a, b) => getProductSalesScore(b) - getProductSalesScore(a)
      );
    }
    if (sortBy === 'discount') {
      return [...matched].sort(
        (a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0)
      );
    }
    return matched;
  }, [
    newProducts,
    searchQuery,
    activeCategory,
    activeSubcategory,
    activeBrand,
    phoneModelFilter,
    onlyInStock,
    priceRange,
    sortBy,
  ]);

  const totalCartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const handleToggleDark = () => {
    setIsDark((prev) => {
      const next = !prev;
      showToast(next ? 'حالت تاریک فعال شد' : 'حالت روشن فعال شد');
      return next;
    });
  };

  const handleCopyEnglishTitle = (text: string) => {
    if (text.startsWith('پرامپت ')) {
      showToast(`${text} با موفقیت کپی شد`);
    } else {
      showToast(`نام انگلیسی «${text}» کپی شد`);
    }
  };

  const handleSaveStoreSettings = (next: StoreSettings) => {
    setStoreSettings(next);
    saveStoreSettings(next);
    showToast('اطلاعات تماس و تنظیمات فروشگاه با موفقیت ذخیره شد');
  };

  const handleExportBackup = () => {
    try {
      const result = downloadFullStoreBackup(customImages);
      showToast(
        `فایل پشتیبان (${toPersianDigits(result.imageCount)} تصویر و ${toPersianDigits(result.keyCount)} بخش تنظیمات) دانلود شد`
      );
    } catch {
      showToast('خطا در ساخت فایل پشتیبان؛ دوباره تلاش کنید');
    }
  };

  const handleRestoreBackupFile = async (file: File) => {
    try {
      const result = await restoreFullStoreBackupFromFile(file);
      setCustomImages((prev) => ({ ...prev, ...result.customImages }));
      setBannerSlides(loadBannerSlides(PRODUCTS));
      setStoreSettings(loadStoreSettings());
      setProductOverrides(loadProductOverrides());
      setCustomProducts(loadCustomProducts());
      setExpenses(loadStoreExpenses());
      setRepairTickets(loadRepairTickets());
      setRepairParts(loadRepairParts());
      showToast(
        `پشتیبان بازیابی شد (${toPersianDigits(result.restoredImageCount)} تصویر و ${toPersianDigits(result.restoredKeyCount)} بخش اطلاعات)؛ صفحه در حال به‌روزرسانی است...`
      );
      window.setTimeout(() => {
        window.location.reload();
      }, 900);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'خطا در بازیابی فایل پشتیبان'
      );
    }
  };

  return (
    <MediaImportProvider
      customImages={customImages}
      onImportMedia={handleTriggerImageImport}
      onResetMedia={handleResetImage}
      onOpenImageManager={() => setIsImageManagerOpen(true)}
    >
      <div className="min-h-screen flex flex-col bg-[#F7F6F2] dark:bg-[#0D0F12] text-[#111318] dark:text-[#F4F3EF] transition-colors no-print">
        <Header
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q.trim().length > 0 && activeCategory === 'showcase') {
              setActiveCategory('all');
            }
            if (q.trim().length === 1) {
              goHomeAndScroll('catalog-section');
            }
          }}
          cartCount={totalCartCount}
          cartBumpKey={cartBumpKey}
          wishlistCount={wishlistIds.length}
          isDark={isDark}
          onToggleDark={handleToggleDark}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenWishlist={() => setIsWishlistOpen(true)}
          onOpenTracking={() => setIsTrackingOpen(true)}
          onSelectCategory={handleSelectCategory}
          onScrollToUsed={() => goHomeAndScroll('bundles-section')}
          onScrollToRepair={openRepairPage}
          isRepairPage={activePage === 'repair'}
          onOpenAbout={() => setIsAboutOpen(true)}
          whatsappUrl={buildWhatsAppUrl(
            storeSettings.whatsappNumber,
            `سلام، از وب‌سایت ${storeSettings.storeName} برای مشاوره سریع پیام می‌دهم.`
          )}
        />

        <main className="flex-1">
          {activePage === 'repair' ? (
            <>
              {/* Dedicated Repair Center Page Top Banner */}
              <section className="relative bg-[#0D0F12] text-[#F4F3EF] overflow-hidden border-b border-[#262B36]">
                <div className="pointer-events-none absolute inset-y-0 left-0 w-full md:w-[58%] overflow-hidden">
                  <img
                    src={customImages['repair-page-banner'] ?? BUNDLED_IMAGES.slideStairs}
                    alt="تعمیرگاه تخصصی موبایل سارانی (پاناتل)"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[18%_45%] opacity-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-l from-[#0D0F12] via-[#0D0F12]/72 to-[#0D0F12]/25" />
                </div>
                <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-3">
                  <button
                    type="button"
                    onClick={() => goHomeAndScroll()}
                    className="inline-flex h-9 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4 shrink-0" />
                    <span>بازگشت به فروشگاه</span>
                  </button>
                  <div className="max-w-xl space-y-1.5">
                    <div className="text-xs font-bold text-[#EAB308] flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5" />
                      <span>طبقه دوم · مرکز تخصصی تعمیرات</span>
                    </div>
                    <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
                      تعمیرگاه تخصصی موبایل سارانی (پاناتل)
                    </h1>
                    <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed">
                      برآورد سریع هزینه، ثبت آنلاین درخواست با کد پیگیری آنی و استعلام وضعیت دستگاه بدون معطلی.
                    </p>
                  </div>
                </div>
              </section>

              <MobileRepairSection
                tickets={repairTickets}
                onCreateTicket={handleCreateRepairTicket}
                whatsappNumber={storeSettings.whatsappNumber}
                onCopiedCode={(code) => showToast(`کد پیگیری ${code} کپی شد`)}
                onPrintTicket={(ticket) => setActiveRepairReceipt(ticket)}
              />
            </>
          ) : (
            <>
              <DynamicBannerSlider
                slides={bannerSlides}
                products={productsWithCustomImages}
                customImages={customImages}
                onQuickView={(product) => setQuickViewProduct(product)}
                onImportImage={handleTriggerImageImport}
                onCopyName={handleCopyEnglishTitle}
                onResetImage={handleResetImage}
                onNavigateTarget={(target: BannerSlideTarget, productId?: string) => {
                  if (target === 'product' && productId) {
                    const found = productsWithCustomImages.find((p) => p.id === productId);
                    if (found) {
                      setQuickViewProduct(found);
                      return;
                    }
                  }
                  if (target === 'bestselling') {
                    setSearchQuery('');
                    setActiveCategory('all');
                    setActiveSubcategory(null);
                    setActiveBrand('همه');
                    setPhoneModelFilter('all');
                    setPriceRange('all');
                    setOnlyInStock(false);
                    setSortBy('bestselling');
                    scrollToSection('catalog-section');
                    showToast('پرفروش‌ترین محصولات فروشگاه نمایش داده شدند');
                    return;
                  }
                  if (target === 'tour') {
                    scrollToSection('catalog-section');
                    return;
                  }
                  if (target === 'content') {
                    handleSelectCategory('content-holders');
                    return;
                  }
                  if (target === 'discounts') {
                    setSearchQuery('');
                    setActiveCategory('showcase');
                    setActiveSubcategory(null);
                    setActiveBrand('همه');
                    setPhoneModelFilter('all');
                    setPriceRange('all');
                    setOnlyInStock(false);
                    setSortBy('discount');
                    scrollToSection('catalog-section');
                    showToast('محصولات دارای بیشترین تخفیف نمایش داده شدند');
                    return;
                  }
                  if (target === 'used') {
                    setSearchQuery('');
                    setActiveCategory('all');
                    setActiveSubcategory(null);
                    scrollToSection('catalog-section');
                    return;
                  }
                  if (target === 'repair' || target === 'software') {
                    openRepairPage();
                    return;
                  }
                  if (target === 'speakers') {
                    handleSelectCategory('speakers-audio');
                    return;
                  }
                  if (target === 'cases') {
                    handleSelectCategory('cases-protectors');
                    return;
                  }
                  scrollToSection('catalog-section');
                }}
              />

              <QuickCategoryStrip
                activeCategory={activeCategory}
                onSelectCategory={(catId) => handleSelectCategory(catId)}
                onScrollToRepair={openRepairPage}
              />

              <CatalogSection
                products={filteredProducts}
                activeCategory={activeCategory}
                activeSubcategory={activeSubcategory}
                activeBrand={activeBrand}
                phoneModelFilter={phoneModelFilter}
                sortBy={sortBy}
                priceRange={priceRange}
                onlyInStock={onlyInStock}
                searchQuery={searchQuery}
                onCategoryChange={(catId) => {
                  setActiveCategory(catId);
                  setActiveSubcategory(null);
                  if (catId !== 'cases-protectors') {
                    setPhoneModelFilter('all');
                  }
                }}
                onSubcategoryClear={() => setActiveSubcategory(null)}
                onBrandChange={handleBrandFilterChange}
                onPhoneModelFilterChange={handlePhoneModelFilterChange}
                onSortChange={setSortBy}
                onPriceRangeChange={setPriceRange}
                onOnlyInStockChange={setOnlyInStock}
                onResetAll={handleResetAll}
                onQuickView={(product) => setQuickViewProduct(product)}
                onAddToCart={handleAddToCart}
                compareIds={compareIds}
                wishlistIds={wishlistIds}
                customImages={customImages}
                onToggleCompare={handleToggleCompare}
                onToggleWishlist={handleToggleWishlist}
                onOpenCompareModal={() => setIsCompareOpen(true)}
                onImportImage={handleTriggerImageImport}
                onCopyName={handleCopyEnglishTitle}
                onResetImage={handleResetImage}
                whatsappNumber={storeSettings.whatsappNumber}
              />

              <BundlesSection
                products={newProducts}
                customImages={customImages}
                onAddBundleToCart={handleAddBundleToCart}
                onQuickView={(product) => setQuickViewProduct(product)}
                onImportImage={handleTriggerImageImport}
                onCopyName={handleCopyEnglishTitle}
                onResetImage={handleResetImage}
              />

              {/* Compact Repair Center Entry Banner */}
              <section className="py-4 sm:py-8">
                <div className="max-w-[1280px] mx-auto px-3.5 sm:px-6">
                  <div className="relative rounded-2xl sm:rounded-3xl bg-[#0D0F12] border border-[#262B36] overflow-hidden min-h-[210px] sm:min-h-[220px] flex items-center">
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-full sm:w-[58%] overflow-hidden">
                      <img
                        src={customImages['repair-entry-banner'] ?? BUNDLED_IMAGES.slideStairs}
                        alt="تعمیرگاه تخصصی موبایل سارانی"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-[18%_45%] opacity-75"
                      />
                      <div className="absolute inset-0 bg-gradient-to-l from-[#0D0F12] from-25% via-[#0D0F12]/80 to-[#0D0F12]/25" />
                    </div>
                    <div className="relative z-10 w-full px-5 py-7 sm:px-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-2 max-w-lg">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EAB308]">
                          <Wrench className="w-4 h-4 shrink-0" />
                          <span>تعمیرات تخصصی سخت‌افزار و نرم‌افزار</span>
                        </div>
                        <h2 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                          گوشی شما نیاز به تعمیر یا عیب‌یابی دارد؟
                        </h2>
                        <p className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed">
                          در صفحه اختصاصی تعمیرگاه هزینه را برآورد کنید، درخواست خود را ثبت کنید و با کد پیگیری وضعیت دستگاه را ببینید.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={openRepairPage}
                        className="h-12 px-6 rounded-xl bg-[#EAB308] hover:bg-[#CA8A04] text-[#111318] text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>ورود به تعمیرگاه تخصصی</span>
                        <ArrowLeft className="w-4 h-4 shrink-0" />
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          <BrandsAndFooter
            settings={storeSettings}
            onSelectBrand={handleBrandShowcaseClick}
            onSelectCategory={(catId) => handleSelectCategory(catId)}
            onScrollToRepair={openRepairPage}
            onOpenAbout={() => setIsAboutOpen(true)}
            onOpenTracking={() => setIsTrackingOpen(true)}
            onOpenStoreManagement={() => handleOpenStoreManagement('analytics')}
          />
        </main>

        {/* Modals & Drawers */}
        <ProductQuickViewModal
          product={resolvedQuickViewProduct}
          isCompared={
            resolvedQuickViewProduct
              ? compareIds.includes(resolvedQuickViewProduct.id)
              : false
          }
          isWishlisted={
            resolvedQuickViewProduct
              ? wishlistIds.includes(resolvedQuickViewProduct.id)
              : false
          }
          customImages={customImages}
          settings={storeSettings}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          onToggleCompare={handleToggleCompare}
          onToggleWishlist={handleToggleWishlist}
          onImportImage={handleTriggerImageImport}
          onCopyName={handleCopyEnglishTitle}
          onResetImage={handleResetImage}
        />

        <CartDrawer
          isOpen={isCartOpen}
          items={resolvedCart}
          selectedShippingId={selectedShippingId}
          selectedPaymentId={selectedPaymentId}
          onShippingChange={setSelectedShippingId}
          onPaymentChange={setSelectedPaymentId}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveCartItem}
          onAddToCart={handleAddToCart}
          onIssueProforma={handleIssueProforma}
          onCheckout={handleCheckout}
          whatsappNumber={storeSettings.whatsappNumber}
        />

        <WishlistModal
          isOpen={isWishlistOpen}
          products={wishlistProducts}
          onClose={() => setIsWishlistOpen(false)}
          onQuickView={(product) => setQuickViewProduct(product)}
          onAddToCart={handleAddToCart}
          onRemoveWishlist={handleToggleWishlist}
        />

        <OrderTrackingModal
          isOpen={isTrackingOpen}
          orders={savedOrders}
          onClose={() => setIsTrackingOpen(false)}
        />

        <AboutContactModal
          isOpen={isAboutOpen}
          settings={storeSettings}
          onClose={() => setIsAboutOpen(false)}
          onSubmitInquiry={(senderName) =>
            showToast(`پیام شما (${senderName}) با موفقیت ثبت شد؛ همکاران ما با شما تماس می‌گیرند`)
          }
        />

        <CompareModal
          isOpen={isCompareOpen}
          items={resolvedCompareItems}
          comparableProducts={comparableProducts}
          onClose={() => setIsCompareOpen(false)}
          onToggleCompare={handleToggleCompare}
          onClearAll={() => setCompareItems([])}
          onAddToCart={handleAddToCart}
        />

        <ImageManagerModal
          isOpen={isImageManagerOpen}
          products={productsWithCustomImages}
          bannerSlides={bannerSlides}
          customImages={customImages}
          onClose={() => setIsImageManagerOpen(false)}
          onImportFile={handleTriggerImageImport}
          onSetImageUrl={handleSetImageUrl}
          onResetImage={handleResetImage}
          onResetAll={handleResetAllImages}
          onCopyEnglishTitle={handleCopyEnglishTitle}
          onOpenStoreManagement={() => handleOpenStoreManagement('analytics')}
          onExportBackup={handleExportBackup}
          onRestoreBackupFile={handleRestoreBackupFile}
        />

        <StoreManagementModal
          isOpen={isStoreManagementOpen}
          isDark={isDark}
          initialTab={storeManagementTab}
          products={productsWithCustomImages}
          baseProducts={combinedBaseProducts}
          savedOrders={savedOrders}
          expenses={expenses}
          repairTickets={repairTickets}
          repairParts={repairParts}
          storeSettings={storeSettings}
          customImageCount={Object.keys(customImages).length}
          productOverrides={productOverrides}
          onClose={() => setIsStoreManagementOpen(false)}
          onOpenImageManager={() => setIsImageManagerOpen(true)}
          onUpdateProductOverride={handleUpdateProductOverride}
          onBulkAdjustPrices={handleBulkAdjustPrices}
          onResetProductOverride={handleResetProductOverride}
          onResetAllOverrides={handleResetAllOverrides}
          onOpenQuickEditProduct={(product) => setQuickEditProductId(product.id)}
          onOpenAddProduct={handleOpenAddProduct}
          onOpenDuplicateProduct={handleOpenDuplicateProduct}
          onOpenEditCustomProduct={handleOpenEditCustomProduct}
          onDeleteCustomProduct={handleDeleteCustomProduct}
          onAddExpense={handleAddExpense}
          onDeleteExpense={handleDeleteExpense}
          onUpdateRepairTicket={handleUpdateRepairTicket}
          onDeleteRepairTicket={handleDeleteRepairTicket}
          onAddRepairPart={handleAddRepairPart}
          onUpdateRepairPart={handleUpdateRepairPart}
          onAdjustRepairPartStock={handleAdjustRepairPartStock}
          onDeleteRepairPart={handleDeleteRepairPart}
          onPrintRepairReceipt={(ticket) => setActiveRepairReceipt(ticket)}
          onSaveStoreSettings={handleSaveStoreSettings}
          bannerSlides={bannerSlides}
          customImages={customImages}
          onChangeBannerSlides={async (next) => {
            const cleaned: CustomBannerSlide[] = [];
            const savedImages: Record<string, string> = {};
            const removedImageKeys: string[] = [];

            for (const slide of next) {
              const key = `banner-slide-${slide.id}`;
              if (slide.imageSource.startsWith('data:image/')) {
                try {
                  await saveCustomImage(key, slide.imageSource);
                  savedImages[key] = slide.imageSource;
                  const prevSlide = bannerSlides.find((p) => p.id === slide.id);
                  const fallbackSource =
                    prevSlide && !prevSlide.imageSource.startsWith('data:image/')
                      ? prevSlide.imageSource
                      : 'showroomGround';
                  cleaned.push({ ...slide, imageSource: fallbackSource });
                } catch (err) {
                  showToast(
                    err instanceof Error
                      ? err.message
                      : 'ذخیره تصویر بنر در حافظه مرورگر ناموفق بود'
                  );
                  cleaned.push(slide);
                }
              } else {
                const prevSlide = bannerSlides.find((p) => p.id === slide.id);
                if (
                  prevSlide &&
                  prevSlide.imageSource !== slide.imageSource &&
                  customImages[key]
                ) {
                  removedImageKeys.push(key);
                }
                cleaned.push(slide);
              }
            }

            if (Object.keys(savedImages).length > 0 || removedImageKeys.length > 0) {
              for (const k of removedImageKeys) {
                await deleteCustomImage(k);
              }
              setCustomImages((prev) => {
                const updated = { ...prev, ...savedImages };
                for (const k of removedImageKeys) {
                  delete updated[k];
                }
                return updated;
              });
            }

            setBannerSlides(cleaned);
            if (!saveBannerSlides(cleaned)) {
              showToast('هشدار: فضای ذخیره‌سازی مرورگر پر شده و تغییرات اسلاید کامل ذخیره نشد');
            }
          }}
          onNotify={showToast}
        />

        <ProductEditorModal
          isOpen={productEditorState.isOpen}
          editingProduct={productEditorState.editingProduct}
          templateProduct={productEditorState.templateProduct}
          onClose={() =>
            setProductEditorState({
              isOpen: false,
              editingProduct: null,
              templateProduct: null,
            })
          }
          onSaveProduct={handleSaveCustomProduct}
          onDeleteProduct={handleDeleteCustomProduct}
        />

        <QuickPriceStockModal
          product={quickEditProductId ? productMap.get(quickEditProductId) ?? null : null}
          baseProduct={
            quickEditProductId ? baseProductMap.get(quickEditProductId) ?? null : null
          }
          hasOverride={
            quickEditProductId ? Boolean(productOverrides[quickEditProductId]) : false
          }
          onClose={() => setQuickEditProductId(null)}
          onSave={(productId, patch, title) =>
            handleUpdateProductOverride(
              productId,
              patch,
              `قیمت و موجودی «${title}» به‌روزرسانی شد`
            )
          }
          onReset={handleResetProductOverride}
          onOpenBulkInventory={() => handleOpenStoreManagement('inventory')}
        />

        {!isCompareOpen && !isEditMode && (
          <CompareTray
            items={resolvedCompareItems}
            onOpenModal={() => setIsCompareOpen(true)}
            onRemoveItem={handleToggleCompare}
            onClearAll={() => setCompareItems([])}
          />
        )}

        {/* Hidden Shared Image Picker */}
        <input
          ref={imageFileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,image/*"
          className="hidden"
          onChange={handleImageFileSelected}
        />

        <FlyToCartOverlay flights={flights} onFlightLanded={handleFlightLanded} />

        {/* Toast Notification */}
        {toast && (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className={`fixed top-16 sm:top-auto left-3.5 right-3.5 sm:right-auto sm:left-6 z-50 max-w-md bg-[#0F172A] dark:bg-slate-800 text-white px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl shadow-xl border border-slate-700 dark:border-slate-600 flex items-center gap-2.5 text-xs sm:text-sm font-semibold ${
              (resolvedCompareItems.length > 0 && !isCompareOpen) || isEditMode
                ? 'sm:bottom-22'
                : 'sm:bottom-5'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="leading-snug">{toast.message}</span>
          </div>
        )}
        <InlineEditModeBar />
        <WhatsAppFloat
          settings={storeSettings}
          onOpenAbout={() => setIsAboutOpen(true)}
          liftForTray={(resolvedCompareItems.length > 0 && !isCompareOpen) || isEditMode}
        />
        <MobileBottomNav
          activeDestination={isCartOpen ? 'cart' : activeMobileNav}
          cartCount={totalCartCount}
          cartBumpKey={cartBumpKey}
          onGoHome={() => goHomeAndScroll()}
          onGoCatalog={() => goHomeAndScroll('catalog-section')}
          onGoUsed={() => goHomeAndScroll('bundles-section')}
          onGoRepair={openRepairPage}
          onOpenCart={() => setIsCartOpen(true)}
        />
      </div>

      <InvoiceModal
        invoice={activeInvoice}
        settings={storeSettings}
        onClose={() => setActiveInvoice(null)}
        onDownloadSuccess={(type) =>
          showToast(
            type === 'official'
              ? 'فایل فاکتور رسمی خرید با موفقیت ذخیره شد'
              : 'فایل پیش‌فاکتور رسمی با موفقیت ذخیره شد'
          )
        }
      />

      <RepairReceiptModal
        ticket={activeRepairReceipt}
        settings={storeSettings}
        onClose={() => setActiveRepairReceipt(null)}
        onDownloadSuccess={() =>
          showToast('فایل قبض پذیرش تعمیرات با موفقیت ذخیره شد')
        }
      />
    </MediaImportProvider>
  );
}

export default function App() {
  return (
    <SiteContentProvider>
      <StoreApp />
    </SiteContentProvider>
  );
}

