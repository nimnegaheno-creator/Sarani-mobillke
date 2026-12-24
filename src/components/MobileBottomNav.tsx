import React, { useEffect, useState } from 'react';
import { Home, LayoutGrid, Package, ShoppingBag, Wrench } from 'lucide-react';
import { toPersianDigits } from '../utils/formatters';

export type MobileNavDestination = 'home' | 'catalog' | 'used' | 'repair' | 'cart';

interface MobileBottomNavProps {
  activeDestination?: MobileNavDestination;
  cartCount: number;
  cartBumpKey?: number;
  onGoHome: () => void;
  onGoCatalog: () => void;
  onGoUsed: () => void;
  onGoRepair: () => void;
  onOpenCart: () => void;
}

const DESTINATION_ORDER: MobileNavDestination[] = [
  'home',
  'catalog',
  'used',
  'repair',
  'cart',
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeDestination = 'home',
  cartCount,
  cartBumpKey = 0,
  onGoHome,
  onGoCatalog,
  onGoUsed,
  onGoRepair,
  onOpenCart,
}) => {
  const [tapPulse, setTapPulse] = useState<{ id: MobileNavDestination; seq: number } | null>(null);
  const [isCartBumping, setIsCartBumping] = useState(false);

  useEffect(() => {
    if (!cartBumpKey) return;
    setIsCartBumping(true);
    const timer = window.setTimeout(() => setIsCartBumping(false), 560);
    return () => window.clearTimeout(timer);
  }, [cartBumpKey]);

  const activeIndex = Math.max(0, DESTINATION_ORDER.indexOf(activeDestination));

  const items: {
    id: MobileNavDestination;
    label: string;
    icon: React.FC<{ className?: string; strokeWidth?: number }>;
    onClick: () => void;
    badge?: number;
  }[] = [
    { id: 'home', label: 'خانه', icon: Home, onClick: onGoHome },
    { id: 'catalog', label: 'محصولات', icon: LayoutGrid, onClick: onGoCatalog },
    { id: 'used', label: 'پکیج‌ها', icon: Package, onClick: onGoUsed },
    { id: 'repair', label: 'تعمیرات', icon: Wrench, onClick: onGoRepair },
    {
      id: 'cart',
      label: 'سبد خرید',
      icon: ShoppingBag,
      onClick: onOpenCart,
      badge: cartCount,
    },
  ];

  const handlePress = (item: (typeof items)[number]) => {
    setTapPulse((prev) => ({ id: item.id, seq: (prev?.seq ?? 0) + 1 }));
    item.onClick();
  };

  return (
    <nav
      aria-label="ناوبری پایین موبایل"
      className="no-print mobile-nav-enter sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#F7F6F2]/94 dark:bg-[#0D0F12]/94 backdrop-blur-xl border-t border-[#E5E1D8] dark:border-[#262B36] pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_rgba(17,19,24,0.08)] dark:shadow-[0_-8px_28px_rgba(0,0,0,0.55)]"
    >
      <div className="relative grid grid-cols-5 h-[62px] px-1">
        {/* Gliding active capsule & top indicator bar (RTL right-to-left transform) */}
        <div
          aria-hidden="true"
          className="mobile-nav-glide pointer-events-none absolute top-1 bottom-1 right-1 w-[calc((100%-8px)/5)] px-0.5"
          style={{
            transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
          }}
        >
          <div className="relative w-full h-full rounded-2xl bg-[#EFE6D5] dark:bg-[#15181F]">
            <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-[#EAB308]" />
          </div>
        </div>

        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeDestination === item.id;
          const isCart = item.id === 'cart';
          const showRipple = tapPulse?.id === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePress(item)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative z-10 flex flex-col items-center justify-center gap-1 rounded-2xl select-none touch-manipulation transition-[color,transform] duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] focus-visible:ring-inset ${
                isActive
                  ? 'text-[#111318] dark:text-[#EAB308]'
                  : 'text-[#6E7785] dark:text-slate-400 hover:text-[#111318] dark:hover:text-[#F4F3EF]'
              }`}
            >
              <span className="relative flex items-center justify-center w-7 h-6">
                {showRipple && (
                  <span
                    key={tapPulse.seq}
                    aria-hidden="true"
                    className="mobile-nav-ripple pointer-events-none absolute inset-0 m-auto w-7 h-7 rounded-full bg-[#EAB308]/20"
                  />
                )}
                {isCart && isCartBumping && (
                  <span
                    key={`bump-ring-${cartBumpKey}`}
                    aria-hidden="true"
                    className="animate-cart-ripple pointer-events-none absolute inset-0 m-auto w-7 h-7 rounded-full border-2 border-[#EAB308]"
                  />
                )}
                <Icon
                  className={`w-[21px] h-[21px] transition-transform duration-200 ${
                    isActive ? '-translate-y-0.5 scale-105' : 'translate-y-0 scale-100'
                  } ${isCart && isCartBumping ? 'animate-cart-bump' : ''}`}
                  strokeWidth={isActive ? 2.2 : 1.75}
                />
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    key={item.badge}
                    className="mobile-badge-pop absolute -top-1.5 -left-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EAB308] text-[#111318] text-[10.5px] font-extrabold flex items-center justify-center tabular-nums ring-2 ring-[#F7F6F2] dark:ring-[#0D0F12]"
                  >
                    {toPersianDigits(item.badge > 99 ? 99 : item.badge)}
                  </span>
                )}
              </span>
              <span
                className={`text-[11px] leading-none whitespace-nowrap transition-[font-weight,transform,opacity] duration-250 ${
                  isActive
                    ? 'font-extrabold translate-y-0 opacity-100'
                    : 'font-semibold translate-y-[0.5px] opacity-90'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
