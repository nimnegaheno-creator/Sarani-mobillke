import { Product } from '../data/storeData';

export const PRODUCT_OVERRIDES_STORAGE_KEY = 'sarani_store_product_overrides_v1';
export const CUSTOM_PRODUCTS_STORAGE_KEY = 'sarani_store_custom_products_v1';

export interface ProductOverride {
  price?: number;
  costPrice?: number;
  originalPrice?: number | null;
  discountPercent?: number | null;
  inStock?: boolean;
  stockCount?: number;
  featured?: boolean;
}

export function getDefaultStockCount(product: Product): number {
  if (product.inStock === false) return 0;
  if (product.stockCount !== undefined) return Math.max(0, product.stockCount);

  let hash = 0;
  for (let i = 0; i < product.id.length; i++) {
    hash = (hash * 31 + product.id.charCodeAt(i)) % 97;
  }

  if (product.condition === 'used') {
    return 1 + (hash % 3);
  }
  if (product.categoryId === 'phones-tablets') {
    return 3 + (hash % 8);
  }
  if (product.categoryId === 'cases-protectors' || product.categoryId === 'chargers-cables') {
    return 12 + (hash % 24);
  }
  return 5 + (hash % 14);
}

export function getDefaultCostPrice(product: Product): number {
  if (product.costPrice !== undefined && product.costPrice > 0) {
    return product.costPrice;
  }
  const marginRatioByCategory: Record<string, number> = {
    'phones-tablets': 0.89,
    'speakers-audio': 0.78,
    'headphones-handsfree': 0.74,
    'cases-protectors': 0.58,
    'chargers-cables': 0.66,
    'smartwatch-straps': 0.72,
    'content-holders': 0.68,
    'pc-gaming': 0.73,
    'cooling-gadgets': 0.67,
  };
  const ratio = marginRatioByCategory[product.categoryId] ?? 0.76;
  return Math.max(1000, Math.round((product.price * ratio) / 1000) * 1000);
}

export function loadProductOverrides(): Record<string, ProductOverride> {
  try {
    const raw = localStorage.getItem(PRODUCT_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ProductOverride>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveProductOverrides(
  overrides: Record<string, ProductOverride>
): void {
  try {
    localStorage.setItem(PRODUCT_OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota or serialization errors
  }
}

export function loadCustomProducts(): Product[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PRODUCTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomProducts(products: Product[]): void {
  try {
    localStorage.setItem(CUSTOM_PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage quota or serialization errors
  }
}

export function applyProductOverrides(
  products: Product[],
  overrides: Record<string, ProductOverride>
): Product[] {
  return products.map((product) => {
    const ov = overrides[product.id];
    const baseStock = getDefaultStockCount(product);
    const baseCost = getDefaultCostPrice(product);

    if (!ov) {
      return {
        ...product,
        stockCount: baseStock,
        costPrice: baseCost,
      };
    }

    const nextPrice =
      ov.price !== undefined && ov.price > 0 ? ov.price : product.price;
    const nextCost =
      ov.costPrice !== undefined && ov.costPrice > 0 ? ov.costPrice : baseCost;
    const nextOriginalPrice =
      ov.originalPrice === null
        ? undefined
        : ov.originalPrice !== undefined
          ? ov.originalPrice
          : product.originalPrice;

    let nextDiscountPercent: number | undefined;
    if (ov.discountPercent === null) {
      nextDiscountPercent = undefined;
    } else if (ov.discountPercent !== undefined) {
      nextDiscountPercent =
        ov.discountPercent > 0 ? ov.discountPercent : undefined;
    } else if (nextOriginalPrice && nextOriginalPrice > nextPrice) {
      nextDiscountPercent = Math.max(
        1,
        Math.round(((nextOriginalPrice - nextPrice) / nextOriginalPrice) * 100)
      );
    } else {
      nextDiscountPercent = undefined;
    }

    const nextStockCount =
      ov.stockCount !== undefined ? Math.max(0, ov.stockCount) : baseStock;
    const nextInStock =
      ov.inStock !== undefined
        ? ov.inStock
        : ov.stockCount !== undefined
          ? nextStockCount > 0
          : product.inStock !== false;

    const nextFeatured =
      ov.featured !== undefined ? ov.featured : product.featured;

    return {
      ...product,
      price: nextPrice,
      costPrice: nextCost,
      originalPrice:
        nextOriginalPrice && nextOriginalPrice > nextPrice
          ? nextOriginalPrice
          : undefined,
      discountPercent: nextDiscountPercent,
      inStock: nextInStock,
      stockCount: nextInStock ? Math.max(1, nextStockCount || baseStock || 1) : 0,
      featured: nextFeatured,
    };
  });
}

export function normalizeEnglishDigits(value: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return value
    .replace(/[۰-۹]/g, (d) => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)))
    .replace(/[^\d]/g, '');
}

export function computePriceOverrideUpdate(
  baseProduct: Product,
  nextPrice: number,
  nextOriginalPrice?: number | null
): ProductOverride {
  const cleanPrice = Math.max(1000, Math.round(nextPrice));
  const candidateOriginal =
    nextOriginalPrice === null
      ? undefined
      : nextOriginalPrice !== undefined
        ? nextOriginalPrice
        : baseProduct.originalPrice;

  if (candidateOriginal && candidateOriginal > cleanPrice) {
    const discountPercent = Math.max(
      1,
      Math.round(((candidateOriginal - cleanPrice) / candidateOriginal) * 100)
    );
    return {
      price: cleanPrice,
      originalPrice: candidateOriginal,
      discountPercent,
    };
  }

  return {
    price: cleanPrice,
    originalPrice: null,
    discountPercent: null,
  };
}
