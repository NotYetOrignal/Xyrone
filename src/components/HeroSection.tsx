import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const HeroSection: React.FC = () => {
  const { setSelectedCategory, storeSettings } = useShop();

  const handleExplore = () => {
    setSelectedCategory('all');
    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNewArrivals = () => {
    setSelectedCategory('unisex');
    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[85vh] lg:min-h-[88vh] flex items-center justify-center overflow-hidden bg-[#070707] w-full max-w-full">
      {/* Background Cinematic Image with Gradient Scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&q=80&w=1920"
          alt="Xyrone Luxury Perfumes Signature Flacon"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center filter brightness-[0.55] contrast-[1.1] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-black/75" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-60" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center flex flex-col items-center">
        {/* Editorial Sub-kicker */}
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 rounded-full bg-zinc-900/80 border border-amber-500/30 text-amber-200/90 text-[10px] sm:text-xs tracking-[0.25em] uppercase backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
          <span>Haute Parfumerie · Pakistan</span>
        </div>

        {/* Main Display Headline */}
        <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight leading-[1.08] max-w-4xl mb-6">
          <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-200 to-[#d4af37]">
            {storeSettings.heroTitle}
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-zinc-300 text-sm sm:text-base md:text-lg lg:text-xl font-light max-w-2xl leading-relaxed mb-8 sm:mb-10 text-stone-300">
          {storeSettings.heroSubtitle}
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto">
          <button
            onClick={handleExplore}
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-[#d4af37] via-[#e2c15c] to-[#c5a059] text-zinc-950 font-bold text-xs uppercase tracking-[0.2em] rounded shadow-lg shadow-amber-900/20 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 group"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={handleNewArrivals}
            className="w-full sm:w-auto px-8 py-3.5 border border-amber-400/50 hover:border-amber-300 bg-black/40 hover:bg-black/60 text-amber-100 font-medium text-xs uppercase tracking-[0.2em] rounded backdrop-blur-sm transition-all"
          >
            New Arrivals
          </button>
        </div>

        {/* Fast Value Strip */}
        <div className="mt-12 sm:mt-16 pt-6 sm:pt-8 border-t border-zinc-800/80 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 text-center max-w-3xl w-full">
          <div>
            <p className="font-serif text-xl sm:text-2xl font-bold text-amber-200">35%</p>
            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-zinc-400 mt-0.5 sm:mt-1">Extrait Oil Ratio</p>
          </div>
          <div>
            <p className="font-serif text-xl sm:text-2xl font-bold text-amber-200">14h+</p>
            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-zinc-400 mt-0.5 sm:mt-1">All-Day Sillage</p>
          </div>
          <div>
            <p className="font-serif text-xl sm:text-2xl font-bold text-amber-200">COD</p>
            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-zinc-400 mt-0.5 sm:mt-1">Cash on Delivery</p>
          </div>
          <div>
            <p className="font-serif text-xl sm:text-2xl font-bold text-amber-200">2-4 Days</p>
            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-zinc-400 mt-0.5 sm:mt-1">Nationwide Delivery</p>
          </div>
        </div>

      </div>
    </section>
  );
};
