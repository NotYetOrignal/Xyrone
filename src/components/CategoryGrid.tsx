import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const CategoryGrid: React.FC = () => {
  const { setSelectedCategory } = useShop();

  const categories = [
    {
      id: 'men' as const,
      title: "Men's Parfums",
      tagline: 'Bold leather, deep woods, commanding charisma',
      image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&q=80&w=800',
      count: '3 Editions'
    },
    {
      id: 'women' as const,
      title: "Women's Parfums",
      tagline: 'Velvet Damascena rose, silken musk & vanilla',
      image: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&q=80&w=800',
      count: '2 Editions'
    },
    {
      id: 'unisex' as const,
      title: 'Bespoke Unisex & Oud',
      tagline: 'Cambodian agarwood, golden amber & rare spices',
      image: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&q=80&w=800',
      count: '3 Editions'
    },
    {
      id: 'gifts' as const,
      title: 'Luxury Gift Coffrets',
      tagline: '4x 25ml discovery sets with gold seal certification',
      image: 'https://images.unsplash.com/photo-1512777576244-b846ac3d816f?auto=format&fit=crop&q=80&w=800',
      count: 'Curated Sets'
    }
  ];

  const handleCategorySelect = (id: 'men' | 'women' | 'unisex' | 'gifts') => {
    setSelectedCategory(id);
    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full max-w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-3 sm:gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-[#d4af37] font-semibold">
            Olfactory Curation
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white mt-1">
            Explore By Scent Profile
          </h2>
        </div>
        <p className="text-zinc-400 text-xs sm:text-sm max-w-md">
          Each creation is formulated in heavy Extrait and EDP concentrations, designed to project flawlessly through warm days and cool evenings.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {categories.map((cat) => (
          <div
            key={cat.id}
            onClick={() => handleCategorySelect(cat.id)}
            className="group relative h-80 sm:h-96 rounded-xl overflow-hidden cursor-pointer border border-zinc-800 bg-zinc-950 hover:border-amber-500/50 transition-all duration-300"
          >
            {/* Background Image */}
            <img
              src={cat.image}
              alt={cat.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 brightness-[0.7] group-hover:brightness-[0.8]"
            />
            {/* Dark Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

            {/* Content Overlay */}
            <div className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-end">
              <span className="text-[11px] font-mono tracking-wider text-amber-300 uppercase">
                {cat.count}
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white group-hover:text-amber-200 transition-colors mt-1 flex items-center justify-between">
                <span>{cat.title}</span>
                <span className="w-8 h-8 rounded-full bg-zinc-900/80 border border-zinc-700 group-hover:border-[#d4af37] flex items-center justify-center text-zinc-300 group-hover:text-[#d4af37] transition-all">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </h3>
              <p className="text-xs text-zinc-300 mt-2 line-clamp-2 leading-relaxed opacity-90">
                {cat.tagline}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
