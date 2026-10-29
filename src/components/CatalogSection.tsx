import React from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { ProductCard } from './ProductCard';

export const CatalogSection: React.FC = () => {
  const {
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    filteredProducts
  } = useShop();

  const categories: Array<{ id: 'all' | 'men' | 'women' | 'unisex' | 'gifts'; label: string }> = [
    { id: 'all', label: 'All Fragrances' },
    { id: 'men', label: "Men's Parfums" },
    { id: 'women', label: "Women's Parfums" },
    { id: 'unisex', label: 'Unisex & Oud' },
    { id: 'gifts', label: 'Coffret Sets' }
  ];

  return (
    <section id="catalog-section" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24 w-full max-w-full">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
        <span className="text-xs uppercase tracking-[0.25em] text-[#d4af37] font-semibold">
          Handcrafted Extrait De Parfum
        </span>
        <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white mt-2">
          The Private Vault
        </h2>
        <p className="text-zinc-400 text-xs sm:text-sm mt-3 leading-relaxed">
          Formulated with rare natural essences, aged woods, and noble resins. Guaranteed long-lasting projection across every season in Pakistan.
        </p>
      </div>

      {/* Interactive Controls Bar: Filter Tabs + Search + Sorting */}
      <div className="bg-[#111111] border border-zinc-800 rounded-xl p-3 sm:p-5 mb-8 sm:mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 lg:pb-0 scrollbar-none w-full lg:w-auto">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium tracking-wider uppercase rounded-lg transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#d4af37] text-zinc-950 font-bold shadow-md'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-800/80'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Filter scents or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-zinc-900 border border-zinc-700/80 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
            <select
              aria-label="Sort fragrances"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-zinc-900 border border-zinc-700/80 text-zinc-200 text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#d4af37] cursor-pointer w-full sm:w-auto"
            >
              <option value="featured">Featured / Best Sellers</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Summary */}
      {(searchQuery || selectedCategory !== 'all') && (
        <div className="mb-6 flex items-center justify-between text-xs text-zinc-400">
          <span>
            Showing {filteredProducts.length} fragrance{filteredProducts.length !== 1 ? 's' : ''}
            {selectedCategory !== 'all' && ` in ${selectedCategory.toUpperCase()}`}
            {searchQuery && ` matching "${searchQuery}"`}
          </span>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset filters</span>
          </button>
        </div>
      )}

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-zinc-950 border border-zinc-800 rounded-xl p-6 sm:p-8">
          <p className="font-serif text-2xl text-zinc-300">No fragrances found</p>
          <p className="text-zinc-500 text-xs mt-2 max-w-sm mx-auto">
            We couldn't find any scents matching your search criteria. Try searching for "oud", "amber", or "rose".
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="mt-6 px-6 py-2.5 bg-[#d4af37] text-zinc-950 font-semibold text-xs rounded uppercase tracking-wider hover:bg-[#c5a059] transition-colors"
          >
            Show All Fragrances
          </button>
        </div>
      )}
    </section>
  );
};
