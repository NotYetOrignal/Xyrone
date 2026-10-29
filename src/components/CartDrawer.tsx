import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Tag, Truck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { formatPKR, FREE_SHIPPING_THRESHOLD } from '../utils/cartCalculations';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    closeCart,
    cart,
    removeFromCart,
    updateQuantity,
    cartTotals,
    appliedCoupon,
    applyPromoCode,
    removePromoCode,
    openCheckout
  } = useShop();

  const [couponInput, setCouponInput] = useState('');

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponInput.trim()) {
      applyPromoCode(couponInput);
      setCouponInput('');
    }
  };

  const progressPercent = Math.min(
    100,
    Math.round(((cartTotals.subtotal - cartTotals.discountAmount) / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={closeCart} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-full max-w-md bg-[#121212] border-l border-zinc-800 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
          
          {/* Drawer Header */}
          <div className="p-4 sm:p-6 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#d4af37]" />
              <h2 className="font-serif text-lg sm:text-xl font-bold text-white tracking-wide">
                Your Scent Selection
              </h2>
              <span className="text-xs font-mono text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded-full border border-zinc-800">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
            </div>
            <button
              onClick={closeCart}
              aria-label="Close cart"
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Meter */}
          <div className="px-4 sm:px-6 py-3.5 bg-zinc-950 border-b border-zinc-800/80">
            <div className="flex items-center gap-2 text-xs text-zinc-300 mb-1.5">
              <Truck className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
              {cartTotals.isFreeShipping ? (
                <span className="text-emerald-400 font-medium">
                  🎉 Free Nationwide Delivery Unlocked!
                </span>
              ) : (
                <span>
                  Add <strong className="text-amber-300 font-mono">{formatPKR(cartTotals.amountNeededForFreeShipping)}</strong> more for Free Shipping
                </span>
              )}
            </div>
            <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-[#d4af37] h-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 divide-y divide-zinc-800/70">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-7 h-7 text-zinc-500" />
                </div>
                <p className="font-serif text-xl text-white">Your bag is empty</p>
                <p className="text-xs text-zinc-400 mt-1 max-w-xs leading-relaxed">
                  Explore our private collection of artisanal perfumes crafted for distinction.
                </p>
                <button
                  onClick={closeCart}
                  className="mt-6 px-6 py-2.5 bg-[#d4af37] text-zinc-950 font-semibold text-xs rounded uppercase tracking-wider hover:bg-[#c5a059] transition-colors"
                >
                  Start Exploring
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="py-4 flex gap-3 sm:gap-4">
                  {/* Thumbnail */}
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg bg-zinc-950 border border-zinc-800 shrink-0"
                  />

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-sm sm:text-base font-bold text-white line-clamp-1">
                          {item.name}
                        </h3>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-zinc-500 hover:text-rose-400 p-1 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-[11px] text-zinc-400 font-mono mt-0.5">
                        {item.volume} · {item.category}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-zinc-700 bg-zinc-900 rounded">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="px-2 py-0.5 text-zinc-400 hover:text-white text-xs"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-mono font-bold text-white min-w-[1.5rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="px-2 py-0.5 text-zinc-400 hover:text-white text-xs"
                        >
                          +
                        </button>
                      </div>

                      {/* Total for Item */}
                      <span className="text-sm font-bold text-amber-300 font-mono tabular-nums">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer & Checkout Controls */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-6 bg-[#0f0f0f] border-t border-zinc-800 space-y-4">
              
              {/* Voucher Code Form */}
              <div>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-2.5 bg-amber-950/40 border border-amber-600/40 rounded-lg text-xs text-amber-300">
                    <div className="flex items-center gap-2">
                      <Tag className="w-3.5 h-3.5 text-[#d4af37]" />
                      <span>
                        <strong>{appliedCoupon.code}</strong> applied ({appliedCoupon.discountPercent}% OFF)
                      </span>
                    </div>
                    <button
                      onClick={removePromoCode}
                      className="text-zinc-400 hover:text-white text-[11px] underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div>
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Promo code (e.g. XYRONE20)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-500 uppercase font-mono focus:outline-none focus:border-[#d4af37]"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-amber-200 border border-zinc-700 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
                      >
                        Apply
                      </button>
                    </form>
                    <button
                      type="button"
                      onClick={() => applyPromoCode('XYRONE20')}
                      className="mt-1.5 text-[11px] text-zinc-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
                    >
                      <span>💡 Tap to use launch coupon:</span>
                      <strong className="text-amber-300 font-mono underline">XYRONE20 (20% OFF)</strong>
                    </button>
                  </div>
                )}
              </div>

              {/* Order Calculations Breakdown */}
              <div className="space-y-1.5 text-xs text-zinc-400 pt-2 border-t border-zinc-800/80">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-zinc-200 tabular-nums">
                    {formatPKR(cartTotals.subtotal)}
                  </span>
                </div>

                {cartTotals.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({cartTotals.discountPercent}%)</span>
                    <span className="font-mono tabular-nums">
                      -{formatPKR(cartTotals.discountAmount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Nationwide Shipping</span>
                  <span className="font-mono tabular-nums">
                    {cartTotals.shippingFee === 0 ? (
                      <span className="text-emerald-400 font-semibold">FREE</span>
                    ) : (
                      formatPKR(cartTotals.shippingFee)
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-sm sm:text-base font-bold text-white pt-2 border-t border-zinc-800">
                  <span>Grand Total</span>
                  <span className="text-amber-300 font-mono tabular-nums">
                    {formatPKR(cartTotals.finalTotal)}
                  </span>
                </div>
              </div>

              {/* Proceed to Checkout Button */}
              <button
                onClick={openCheckout}
                className="w-full py-3.5 bg-gradient-to-r from-[#d4af37] to-[#c5a059] text-zinc-950 font-bold text-xs uppercase tracking-[0.15em] rounded-lg shadow-lg hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-zinc-500 text-center">
                🛡️ Cash on Delivery (COD) & Direct Bank Transfer available
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
