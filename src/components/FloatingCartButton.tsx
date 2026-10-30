import React, { useState, useEffect } from 'react';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { formatPKR } from '../utils/cartCalculations';

export const FloatingCartButton: React.FC = () => {
  const { cartCount, cartTotals, openCart, isCartOpen } = useShop();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show when user scrolls down more than 200px
      if (window.scrollY > 200) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hide if drawer is already open or not scrolled enough
  if (!isVisible || isCartOpen) return null;

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-40 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <button
        onClick={openCart}
        aria-label={`Open Cart with ${cartCount} items`}
        className="group relative flex items-center gap-2.5 bg-gradient-to-r from-[#17140f] via-zinc-950 to-[#1c1810] text-amber-200 pl-3.5 pr-4 py-3 rounded-full border border-[#d4af37]/70 shadow-[0_10px_35px_rgba(212,175,55,0.28)] hover:shadow-[0_12px_45px_rgba(212,175,55,0.45)] hover:border-[#d4af37] active:scale-95 transition-all duration-200"
      >
        {/* Glow halo */}
        <span className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-yellow-500/20 blur-sm opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />

        {/* Cart Icon with notification badge */}
        <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/10 border border-amber-400/30 text-[#d4af37] group-hover:bg-[#d4af37] group-hover:text-zinc-950 transition-colors">
          <ShoppingBag className="w-4 h-4 transition-transform group-hover:scale-110" />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-[#d4af37] text-zinc-950 text-[10px] font-bold font-mono min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1 shadow-md border border-zinc-950 group-hover:bg-white">
              {cartCount}
            </span>
          )}
        </div>

        {/* Text Details */}
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1">
            <span className="text-[11px] font-mono tracking-wider uppercase font-semibold text-zinc-200 group-hover:text-amber-200">
              Cart
            </span>
            {cartCount > 0 && (
              <Sparkles className="w-2.5 h-2.5 text-[#d4af37] animate-pulse" />
            )}
          </div>
          <span className="text-[11px] font-mono text-[#d4af37] font-bold tabular-nums">
            {cartCount > 0 ? formatPKR(cartTotals.finalTotal) : 'Empty'}
          </span>
        </div>
      </button>
    </div>
  );
};
