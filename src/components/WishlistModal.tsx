import React from 'react';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { formatPKR } from '../utils/cartCalculations';

export const WishlistModal: React.FC = () => {
  const {
    isWishlistOpen,
    closeWishlist,
    wishlist,
    products,
    toggleWishlist,
    addToCart,
    openQuickView
  } = useShop();

  if (!isWishlistOpen) return null;

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-2xl bg-[#141416] border border-zinc-800 rounded-2xl shadow-2xl p-5 sm:p-6 my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-amber-400 fill-amber-400" />
            <h2 className="font-serif text-xl font-bold text-white">
              Saved Scent Wishlist ({wishlistedProducts.length})
            </h2>
          </div>
          <button
            onClick={closeWishlist}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto py-4 divide-y divide-zinc-800">
          {wishlistedProducts.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
              <p className="font-serif text-lg text-white">No fragrances saved yet</p>
              <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">
                Explore our catalog and click the heart icon on your favorite artisanal creations.
              </p>
            </div>
          ) : (
            wishlistedProducts.map((product) => (
              <div key={product.id} className="py-3.5 flex items-center justify-between gap-3">
                <div
                  onClick={() => {
                    closeWishlist();
                    openQuickView(product);
                  }}
                  className="flex items-center gap-3 cursor-pointer flex-1 min-w-0 group"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 object-cover rounded-lg bg-zinc-950 border border-zinc-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-serif text-sm font-bold text-white group-hover:text-amber-200 truncate">
                      {product.name}
                    </p>
                    <p className="text-[11px] text-zinc-400 font-mono mt-0.5 truncate">
                      {product.volume} · {product.category}
                    </p>
                    <p className="text-xs font-bold text-amber-300 font-mono tabular-nums mt-0.5">
                      {formatPKR(product.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => addToCart(product, 1)}
                    className="px-3 py-1.5 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 text-xs font-bold rounded-lg uppercase tracking-wider flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Add to Cart</span>
                  </button>
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className="p-1.5 text-zinc-500 hover:text-rose-400 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-zinc-800 shrink-0 text-right">
          <button
            onClick={closeWishlist}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg uppercase tracking-wider font-semibold"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
