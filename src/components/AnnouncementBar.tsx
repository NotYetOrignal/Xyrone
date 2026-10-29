import React, { useState } from 'react';
import { Sparkles, Copy, Check, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const AnnouncementBar: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const { applyPromoCode, storeSettings } = useShop();

  if (dismissed) return null;

  const promoCode = storeSettings.announcementPromoCode || 'XYRONE20';

  const handleCopyCode = () => {
    applyPromoCode(promoCode);
    navigator.clipboard?.writeText(promoCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gradient-to-r from-stone-950 via-[#1c1917] to-stone-950 border-b border-amber-900/30 text-amber-100 text-xs py-2 px-3 sm:px-4 relative z-50 w-full overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex-1 flex items-center justify-center gap-1.5 text-center flex-wrap">
          <span className="font-light tracking-wide text-zinc-300 text-[10px] sm:text-xs">
            {storeSettings.announcementText}
          </span>
          <button
            onClick={handleCopyCode}
            aria-label={`Apply promo code ${promoCode}`}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#d4af37]/40 bg-[#d4af37]/10 hover:bg-[#d4af37]/20 text-[#f5d77f] font-mono transition-colors text-[10px] sm:text-[11px] shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span>Applied!</span>
              </>
            ) : (
              <>
                <Copy className="w-2.5 h-2.5" />
                <span>{promoCode}</span>
              </>
            )}
          </button>
        </div>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="text-zinc-400 hover:text-zinc-200 p-1 rounded transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
