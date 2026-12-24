import React, { useEffect, useRef, useState } from 'react';
import { VisualKind } from '../data/storeData';

interface ProductVisualProps {
  kind: VisualKind;
  imageUrl?: string;
  title: string;
  brand: string;
  className?: string;
}

function renderCustomGraphic(kind: VisualKind) {
  switch (kind) {
    case 'iphone':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-md" fill="none">
          <rect x="52" y="18" width="76" height="144" rx="18" fill="#1E293B" stroke="#475569" strokeWidth="2.5" />
          <rect x="56" y="22" width="68" height="136" rx="15" fill="url(#phoneGrad)" />
          <rect x="76" y="27" width="28" height="7" rx="3.5" fill="#0F172A" />
          <rect x="61" y="28" width="24" height="24" rx="7" fill="#0F172A" fillOpacity="0.35" />
          <circle cx="68" cy="35" r="4" fill="#334155" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="68" cy="45" r="4" fill="#334155" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="78" cy="40" r="4" fill="#334155" stroke="#94A3B8" strokeWidth="1" />
          <defs>
            <linearGradient id="phoneGrad" x1="56" y1="22" x2="124" y2="158" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E2E8F0" />
              <stop offset="0.5" stopColor="#CBD5E1" />
              <stop offset="1" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'android-phone':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-md" fill="none">
          <rect x="52" y="18" width="76" height="144" rx="16" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <rect x="56" y="22" width="68" height="136" rx="13" fill="url(#androidScreen)" />
          <circle cx="90" cy="30" r="2.5" fill="#0F172A" />
          <rect x="65" y="144" width="50" height="3" rx="1.5" fill="#ffffff" fillOpacity="0.45" />
          <defs>
            <linearGradient id="androidScreen" x1="56" y1="22" x2="124" y2="158" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3B82F6" />
              <stop offset="0.55" stopColor="#1D4ED8" />
              <stop offset="1" stopColor="#0F172A" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'feature-phone':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <rect x="60" y="20" width="60" height="140" rx="14" fill="#1E293B" stroke="#475569" strokeWidth="2" />
          <rect x="67" y="30" width="46" height="44" rx="6" fill="#93C5FD" fillOpacity="0.85" />
          <rect x="78" y="84" width="24" height="16" rx="6" fill="#334155" stroke="#64748B" strokeWidth="1.5" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={68 + c * 16}
                y={108 + r * 14}
                width="12"
                height="9"
                rx="3"
                fill="#475569"
              />
            ))
          )}
        </svg>
      );

    case 'tablet':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-md" fill="none">
          <rect x="30" y="26" width="120" height="128" rx="14" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <rect x="36" y="32" width="108" height="116" rx="10" fill="url(#tabGrad)" />
          <circle cx="90" cy="29" r="1.8" fill="#94A3B8" />
          <defs>
            <linearGradient id="tabGrad" x1="36" y1="32" x2="144" y2="148" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E0E7FF" />
              <stop offset="0.5" stopColor="#93C5FD" />
              <stop offset="1" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'partybox':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-md" fill="none">
          <rect x="52" y="20" width="76" height="140" rx="16" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <path d="M70 20C70 14 110 14 110 20" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          <circle cx="90" cy="58" r="18" fill="#1E293B" stroke="#EAB308" strokeWidth="2.5" />
          <circle cx="90" cy="58" r="7" fill="#0F172A" />
          <circle cx="90" cy="116" r="26" fill="#1E293B" stroke="#3B82F6" strokeWidth="3" />
          <circle cx="90" cy="116" r="10" fill="#0F172A" />
        </svg>
      );

    case 'cylindrical-speaker':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <rect x="60" y="24" width="60" height="132" rx="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="66" y="42" width="48" height="96" rx="14" fill="#E2E8F0" />
          <path d="M120 42C132 54 132 126 120 138" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="80" cy="33" r="2.2" fill="#64748B" />
          <circle cx="90" cy="33" r="2.2" fill="#64748B" />
          <circle cx="100" cy="33" r="2.2" fill="#64748B" />
        </svg>
      );

    case 'subwoofer':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-md" fill="none">
          <rect x="22" y="64" width="32" height="86" rx="8" fill="#1E293B" />
          <circle cx="38" cy="92" r="9" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="38" cy="122" r="10" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
          <rect x="62" y="34" width="56" height="116" rx="12" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <circle cx="90" cy="96" r="22" fill="#1E293B" stroke="#3B82F6" strokeWidth="2.5" />
          <circle cx="90" cy="96" r="8" fill="#0F172A" />
          <rect x="126" y="64" width="32" height="86" rx="8" fill="#1E293B" />
          <circle cx="142" cy="92" r="9" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="142" cy="122" r="10" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
        </svg>
      );

    case 'retro-gramophone':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <rect x="42" y="106" width="96" height="44" rx="10" fill="#78350F" />
          <rect x="52" y="116" width="76" height="24" rx="6" fill="#92400E" />
          <circle cx="90" cy="128" r="7" fill="#D97706" />
          <path d="M92 106C92 78 106 60 128 46L138 78C118 82 104 92 100 106Z" fill="#F59E0B" />
          <ellipse cx="133" cy="62" rx="10" ry="22" transform="rotate(-22 133 62)" fill="#D97706" />
        </svg>
      );

    case 'retro-vehicle':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <path d="M36 106L52 72C56 64 64 60 74 60H112C122 60 130 65 135 74L146 106H36Z" fill="#DC2626" />
          <rect x="28" y="96" width="124" height="32" rx="12" fill="#EF4444" />
          <rect x="60" y="70" width="60" height="22" rx="6" fill="#E2E8F0" />
          <circle cx="56" cy="128" r="16" fill="#1E293B" stroke="#E2E8F0" strokeWidth="4" />
          <circle cx="124" cy="128" r="16" fill="#1E293B" stroke="#E2E8F0" strokeWidth="4" />
        </svg>
      );

    case 'multi-speaker':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <rect x="34" y="106" width="112" height="38" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M52 106C52 64 128 64 128 106" stroke="#3B82F6" strokeWidth="8" strokeLinecap="round" fill="none" />
          <rect x="62" y="116" width="56" height="18" rx="6" fill="#0F172A" />
          <text x="90" y="129" textAnchor="middle" fill="#60A5FA" fontSize="11" fontWeight="700">12:30</text>
        </svg>
      );

    case 'over-ear-headphones':
    case 'gaming-headset':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-md" fill="none">
          <path d="M44 96C44 58 64 34 90 34C116 34 136 58 136 96" stroke={kind === 'gaming-headset' ? '#2563EB' : '#1E293B'} strokeWidth="10" strokeLinecap="round" />
          <rect x="30" y="88" width="26" height="50" rx="13" fill="#0F172A" stroke="#475569" strokeWidth="2" />
          <rect x="124" y="88" width="26" height="50" rx="13" fill="#0F172A" stroke="#475569" strokeWidth="2" />
          {kind === 'gaming-headset' && (
            <path d="M132 132C122 150 102 154 88 152" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
          )}
        </svg>
      );

    case 'neckband':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <path d="M52 44C32 62 34 112 64 132" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
          <path d="M128 44C148 62 146 112 116 132" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
          <path d="M52 44C68 30 112 30 128 44" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
          <circle cx="70" cy="136" r="8" fill="#2563EB" />
          <circle cx="110" cy="136" r="8" fill="#2563EB" />
        </svg>
      );

    case 'tws-earbuds':
    case 'airpods-case':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <rect x="44" y="54" width="92" height="86" rx="28" fill={kind === 'airpods-case' ? '#3B82F6' : '#F8FAFC'} stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="44" y1="86" x2="136" y2="86" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="90" cy="108" r="3.5" fill={kind === 'airpods-case' ? '#FFFFFF' : '#10B981'} />
        </svg>
      );

    case 'wired-earphones':
    case 'cable-otg':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <circle cx="90" cy="92" r="42" stroke="#334155" strokeWidth="7" />
          <circle cx="90" cy="92" r="31" stroke="#64748B" strokeWidth="5" />
          <rect x="64" y="28" width="16" height="24" rx="4" fill="#2563EB" />
          <rect x="100" y="28" width="16" height="24" rx="4" fill="#0F172A" />
        </svg>
      );

    case 'silicone-case':
    case 'magsafe-case':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-md" fill="none">
          <rect
            x="52"
            y="20"
            width="76"
            height="140"
            rx="18"
            fill={kind === 'magsafe-case' ? '#E2E8F0' : '#3B82F6'}
            fillOpacity={kind === 'magsafe-case' ? 0.65 : 0.9}
            stroke={kind === 'magsafe-case' ? '#94A3B8' : '#1D4ED8'}
            strokeWidth="2.5"
          />
          <rect x="61" y="28" width="26" height="26" rx="7" fill="#FFFFFF" fillOpacity="0.85" />
          {kind === 'magsafe-case' && (
            <>
              <circle cx="90" cy="96" r="22" stroke="#FFFFFF" strokeWidth="5" />
              <line x1="90" y1="124" x2="90" y2="136" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
            </>
          )}
        </svg>
      );

    case 'lens-protector':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <circle cx="70" cy="70" r="26" fill="#0F172A" stroke="#94A3B8" strokeWidth="4" />
          <circle cx="70" cy="70" r="14" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="114" cy="96" r="26" fill="#0F172A" stroke="#94A3B8" strokeWidth="4" />
          <circle cx="114" cy="96" r="14" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="70" cy="122" r="24" fill="#0F172A" stroke="#94A3B8" strokeWidth="4" />
          <circle cx="70" cy="122" r="12" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
        </svg>
      );

    case 'fast-adapter':
    case 'wall-charger':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <rect x="70" y="26" width="8" height="24" rx="4" fill="#94A3B8" />
          <rect x="102" y="26" width="8" height="24" rx="4" fill="#94A3B8" />
          <rect x="48" y="48" width="84" height="96" rx="18" fill="#1E293B" stroke="#475569" strokeWidth="2" />
          <text x="90" y="102" textAnchor="middle" fill="#60A5FA" fontSize="18" fontWeight="800">
            {kind === 'fast-adapter' ? '45W' : 'PD'}
          </text>
        </svg>
      );

    case 'powerbank':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-md" fill="none">
          <rect x="52" y="22" width="76" height="136" rx="16" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <rect x="66" y="40" width="48" height="24" rx="6" fill="#1E293B" />
          <text x="90" y="57" textAnchor="middle" fill="#FBBF24" fontSize="13" fontWeight="800">100%</text>
          <rect x="72" y="138" width="36" height="5" rx="2.5" fill="#EAB308" />
        </svg>
      );

    case 'charging-stand':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <rect x="34" y="132" width="112" height="18" rx="9" fill="#1E293B" />
          <path d="M90 132V74" stroke="#475569" strokeWidth="10" strokeLinecap="round" />
          <rect x="54" y="34" width="56" height="72" rx="12" fill="#0F172A" stroke="#3B82F6" strokeWidth="2" />
          <circle cx="132" cy="86" r="16" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
        </svg>
      );

    case 'smartwatch':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-md" fill="none">
          <rect x="70" y="18" width="40" height="36" rx="8" fill="#475569" />
          <rect x="70" y="126" width="40" height="36" rx="8" fill="#475569" />
          <rect x="54" y="46" width="72" height="88" rx="20" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
          <circle cx="90" cy="90" r="22" stroke="#2563EB" strokeWidth="3.5" />
          <line x1="90" y1="90" x2="90" y2="76" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <line x1="90" y1="90" x2="101" y2="96" stroke="#EAB308" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'ring-light':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <circle cx="90" cy="68" r="42" stroke="#FDE68A" strokeWidth="14" />
          <circle cx="90" cy="68" r="42" stroke="#F59E0B" strokeWidth="2" />
          <line x1="90" y1="112" x2="90" y2="156" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <line x1="90" y1="138" x2="62" y2="158" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          <line x1="90" y1="138" x2="118" y2="158" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'gimbal-holder':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <rect x="80" y="96" width="20" height="58" rx="8" fill="#1E293B" />
          <path d="M90 96C90 74 118 74 118 52" stroke="#475569" strokeWidth="8" strokeLinecap="round" />
          <rect x="64" y="34" width="60" height="34" rx="8" fill="#0F172A" stroke="#2563EB" strokeWidth="2" />
        </svg>
      );

    case 'keyboard-mouse':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <rect x="20" y="64" width="106" height="52" rx="10" fill="#1E293B" />
          {[0, 1, 2, 3, 4, 5].map((c) => (
            <rect key={c} x={28 + c * 15} y="74" width="11" height="10" rx="2" fill="#475569" />
          ))}
          <rect x="34" y="94" width="66" height="10" rx="3" fill="#64748B" />
          <rect x="134" y="66" width="26" height="44" rx="13" fill="#0F172A" stroke="#3B82F6" strokeWidth="2" />
        </svg>
      );

    case 'gamepad-fan':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-md" fill="none">
          <path d="M40 76C40 62 52 54 66 54H114C128 54 140 62 140 76L146 116C148 128 136 136 126 128L112 114H68L54 128C44 136 32 128 34 116L40 76Z" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <circle cx="62" cy="84" r="9" fill="#334155" />
          <circle cx="118" cy="78" r="4.5" fill="#3B82F6" />
          <circle cx="128" cy="88" r="4.5" fill="#EAB308" />
          <circle cx="108" cy="88" r="4.5" fill="#10B981" />
        </svg>
      );

    case 'bunny-fan':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <ellipse cx="72" cy="36" rx="10" ry="20" fill="#FDA4AF" />
          <ellipse cx="108" cy="36" rx="10" ry="20" fill="#FDA4AF" />
          <circle cx="90" cy="76" r="36" fill="#FFFFFF" stroke="#FDA4AF" strokeWidth="3" />
          <circle cx="90" cy="76" r="24" fill="#F1F5F9" />
          <circle cx="90" cy="76" r="7" fill="#FB7185" />
          <rect x="80" y="112" width="20" height="44" rx="10" fill="#FDA4AF" />
        </svg>
      );

    case 'cordless-vacuum':
      return (
        <svg viewBox="0 0 180 180" className="w-36 h-36 drop-shadow-sm" fill="none">
          <path d="M40 120L106 54C116 44 132 46 138 58L116 80L64 132L40 120Z" fill="#0F172A" />
          <rect x="92" y="70" width="38" height="22" rx="10" transform="rotate(-45 92 70)" fill="#0EA5E9" />
          <path d="M36 124L54 142" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    default:
      return null;
  }
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  kind,
  imageUrl,
  title,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setImgError(false);
    const el = imgRef.current;
    if (el && el.complete) {
      if (el.naturalWidth > 0) {
        setImgLoaded(true);
        return;
      }
      if (imageUrl) {
        setImgError(true);
        return;
      }
    }
    setImgLoaded(false);
  }, [imageUrl]);

  if (imageUrl && !imgError) {
    const isDataUrl = imageUrl.startsWith('data:');
    return (
      <div
        className={`cover-glass-sheen relative w-full h-full overflow-hidden bg-white dark:bg-slate-900 flex items-center justify-center p-1.5 sm:p-2 ${className}`}
      >
        {!imgLoaded && (
          <div
            aria-hidden="true"
            className="absolute inset-2 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse"
          />
        )}
        <img
          ref={imgRef}
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          loading={isDataUrl ? 'eager' : 'lazy'}
          decoding={isDataUrl ? 'sync' : 'async'}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          className={`w-full h-full object-contain object-center transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover:scale-[1.05] group-hover:-translate-y-0.5 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`cover-glass-sheen relative w-full h-full overflow-hidden bg-[#F4F6F9] dark:bg-slate-800/90 flex items-center justify-center p-3 select-none ${className}`}
    >
      <div className="max-w-full max-h-full flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover:scale-[1.06] group-hover:-translate-y-0.5 [&>svg]:max-w-full [&>svg]:max-h-full [&>svg]:w-auto [&>svg]:h-auto">
        {renderCustomGraphic(kind)}
      </div>
    </div>
  );
};
