import React from 'react';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../data/products';
import { formatPKR } from '../utils/cartCalculations';
import { useShop } from '../context/ShopContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, openQuickView, toggleWishlist, isInWishlist } = useShop();
  const isWishlisted = isInWishlist(product.id);

  return (
    <div className="group relative bg-[#131313] border border-zinc-800/80 rounded-xl overflow-hidden hover:border-amber-500/40 transition-all duration-300 flex flex-col justify-between w-full">
      {/* Top Image Container */}
      <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-zinc-950">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 brightness-[0.9] group-hover:brightness-100"
        />

        {/* Discount / Tag Badge */}
        {product.discountBadge && (
          <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/80 backdrop-blur-md border border-amber-500/40 text-[#f5d77f] text-[10px] uppercase font-semibold tracking-wider rounded">
            {product.discountBadge}
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all ${
            isWishlisted
              ? 'bg-amber-500 text-zinc-950 shadow-md'
              : 'bg-black/60 text-zinc-300 hover:text-white hover:bg-black/90'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Hover Quick Actions Overlay (Desktop) */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:flex items-center gap-2">
          <button
            onClick={() => openQuickView(product)}
            className="flex-1 py-2.5 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 hover:border-amber-400 text-xs font-medium rounded flex items-center justify-center gap-1.5 backdrop-blur-md transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
          <button
            onClick={() => addToCart(product, 1)}
            aria-label={`Add ${product.name} to cart`}
            className="px-4 py-2.5 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 font-semibold text-xs rounded flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Card Content & Details */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between text-[11px] text-zinc-400 uppercase tracking-widest font-mono mb-1.5">
            <span>{product.category}</span>
            <span className="text-amber-400/90 flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-400" />
              <span>{product.rating}</span>
              {product.reviewsCount && (
                <span className="text-zinc-500 font-sans">({product.reviewsCount})</span>
              )}
            </span>
          </div>

          <h3
            onClick={() => openQuickView(product)}
            className="font-serif text-base sm:text-xl font-bold text-white group-hover:text-amber-200 transition-colors cursor-pointer line-clamp-1"
          >
            {product.name}
          </h3>

          <p className="text-xs text-zinc-400 mt-1 line-clamp-1 font-light">
            {product.scentFamily}
          </p>
        </div>

        {/* Price & Action Row */}
        <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-sm sm:text-base font-bold text-amber-300 font-mono tabular-nums">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-zinc-500 line-through font-mono tabular-nums">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>

          <span className="text-[11px] text-zinc-400 font-mono">
            {product.volume.split('/')[0].trim()}
          </span>
        </div>

        {/* Mobile Action Controls */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
          <button
            onClick={() => openQuickView(product)}
            className="py-2 bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-xs rounded uppercase tracking-wider flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Details</span>
          </button>
          <button
            onClick={() => addToCart(product, 1)}
            className="py-2 bg-[#d4af37] text-zinc-950 font-bold text-xs rounded uppercase tracking-wider flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};
