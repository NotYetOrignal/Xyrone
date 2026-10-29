import React, { useState } from 'react';
import { X, ShoppingBag, Heart, Star, MessageCircle } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { formatPKR } from '../utils/cartCalculations';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isInWishlist,
    storeSettings
  } = useShop();

  const [quantity, setQuantity] = useState(1);

  if (!quickViewProduct) return null;

  const isWishlisted = isInWishlist(quickViewProduct.id);

  const handleAddToCart = () => {
    addToCart(quickViewProduct, quantity);
    closeQuickView();
  };

  const cleanWaNumber = storeSettings.whatsappNumber.replace(/[^0-9]/g, '') || '923001234567';
  const consultText = `Assalam-o-Alaikum! I am inquiring about *${quickViewProduct.name}* (${quickViewProduct.volume}) priced at ${formatPKR(quickViewProduct.price)}. Could you share more details about its scent profile?`;
  const waUrl = `https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(consultText)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-4xl bg-[#121212] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl my-auto animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quickview-title"
      >
        {/* Close button */}
        <button
          onClick={closeQuickView}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 p-2 text-zinc-400 hover:text-white bg-zinc-900/80 hover:bg-zinc-800 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Column: Fragrance Flacon Image */}
          <div className="relative aspect-square md:aspect-auto md:h-full bg-zinc-950 flex items-center justify-center overflow-hidden">
            <img
              src={quickViewProduct.image}
              alt={quickViewProduct.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center brightness-[0.95]"
            />
            {quickViewProduct.discountBadge && (
              <div className="absolute top-4 left-4 px-3 py-1 bg-black/80 border border-amber-500/40 text-[#f5d77f] text-xs uppercase font-semibold tracking-wider rounded">
                {quickViewProduct.discountBadge}
              </div>
            )}
          </div>

          {/* Right Column: Full Fragrance Specifications */}
          <div className="p-5 sm:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto">
            <div>
              {/* Category & Rating */}
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                <span className="uppercase tracking-widest text-[#d4af37]">
                  {quickViewProduct.category} · {quickViewProduct.volume}
                </span>
                <span className="flex items-center gap-1 text-amber-400 font-sans">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span className="font-semibold">{quickViewProduct.rating}</span>
                  {quickViewProduct.reviewsCount && (
                    <span className="text-zinc-500">({quickViewProduct.reviewsCount} reviews)</span>
                  )}
                </span>
              </div>

              {/* Title */}
              <h2
                id="quickview-title"
                className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight"
              >
                {quickViewProduct.name}
              </h2>

              {/* Scent Family */}
              <p className="text-xs text-amber-300/90 font-mono mt-1">
                {quickViewProduct.scentFamily}
              </p>

              {/* Price Row */}
              <div className="flex items-baseline gap-3 my-4">
                <span className="text-2xl font-bold text-amber-300 font-mono tabular-nums">
                  {formatPKR(quickViewProduct.price)}
                </span>
                {quickViewProduct.originalPrice && (
                  <span className="text-sm text-zinc-500 line-through font-mono tabular-nums">
                    {formatPKR(quickViewProduct.originalPrice)}
                  </span>
                )}
                <span className="text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded font-mono">
                  Cash on Delivery
                </span>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-light mb-5">
                {quickViewProduct.description}
              </p>

              {/* Olfactory Pyramid Accord */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-2.5 mb-5">
                <div className="text-xs">
                  <span className="font-semibold text-amber-400 uppercase tracking-wider block font-mono text-[10px]">
                    Top Notes
                  </span>
                  <span className="text-zinc-200 mt-0.5 block">{quickViewProduct.notes.top}</span>
                </div>
                <div className="text-xs pt-2 border-t border-zinc-800/60">
                  <span className="font-semibold text-amber-400 uppercase tracking-wider block font-mono text-[10px]">
                    Heart Notes
                  </span>
                  <span className="text-zinc-200 mt-0.5 block">{quickViewProduct.notes.heart}</span>
                </div>
                <div className="text-xs pt-2 border-t border-zinc-800/60">
                  <span className="font-semibold text-amber-400 uppercase tracking-wider block font-mono text-[10px]">
                    Base Notes
                  </span>
                  <span className="text-zinc-200 mt-0.5 block">{quickViewProduct.notes.base}</span>
                </div>
              </div>

              {/* Longevity & Sillage badges */}
              <div className="grid grid-cols-2 gap-3 text-xs mb-5">
                <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg">
                  <span className="text-zinc-400 text-[10px] uppercase font-mono block">Longevity</span>
                  <span className="text-zinc-200 font-medium">{quickViewProduct.longevity}</span>
                </div>
                <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded-lg">
                  <span className="text-zinc-400 text-[10px] uppercase font-mono block">Sillage / Aura</span>
                  <span className="text-zinc-200 font-medium">{quickViewProduct.sillage}</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions: Quantity + Add to Cart + Wishlist */}
            <div className="space-y-3 pt-4 border-t border-zinc-800">
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Quantity Stepper */}
                <div className="flex items-center border border-zinc-700 bg-zinc-900 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Decrease quantity"
                    className="px-2.5 py-2 text-zinc-300 hover:text-white transition-colors text-xs"
                  >
                    -
                  </button>
                  <span className="px-2.5 py-2 text-xs font-mono font-bold text-white min-w-[2rem] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    aria-label="Increase quantity"
                    className="px-2.5 py-2 text-zinc-300 hover:text-white transition-colors text-xs"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart Primary Button */}
                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-3 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 font-bold text-xs uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98]"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart ({formatPKR(quickViewProduct.price * quantity)})</span>
                </button>

                {/* Wishlist Button */}
                <button
                  onClick={() => toggleWishlist(quickViewProduct.id)}
                  aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  className={`p-3 border rounded-lg transition-colors ${
                    isWishlisted
                      ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                      : 'border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white bg-zinc-900'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* WhatsApp consultation link */}
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-1.5 text-[11px] text-zinc-400 hover:text-emerald-400 flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Chat with our perfumer on WhatsApp ({storeSettings.whatsappDisplay})</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
