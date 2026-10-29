import React from 'react';
import { Droplet, Sparkles, Compass, Award } from 'lucide-react';

export const OlfactoryStory: React.FC = () => {
  const pillars = [
    {
      icon: Droplet,
      title: '35% Extrait Concentration',
      description: 'Unlike standard commercial eau de toilettes that fade within 3 hours, Xyrone crafts potent Extraits engineered to linger through warm humid climates.'
    },
    {
      icon: Compass,
      title: 'Cambodian & Grasse Fusion',
      description: 'We source pure aged agarwood from Southeast Asia and harmonize it with crystalline French florals from Grasse, bridging ancient royalty with modern haute perfumery.'
    },
    {
      icon: Sparkles,
      title: 'Macerated for 90 Days',
      description: 'Every blend undergoes an extensive aging and cold-maceration process in temperature-controlled dark chambers to allow the aromatic molecules to mature seamlessly.'
    },
    {
      icon: Award,
      title: 'Hand-Inspected in Pakistan',
      description: 'Each heavy glass flacon is individually batch-tested, sealed, and packaged with a signature gold seal before nationwide dispatch.'
    }
  ];

  return (
    <section id="craftsmanship" className="py-20 sm:py-24 bg-[#0a0a0a] border-t border-zinc-800/80 relative overflow-hidden w-full max-w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Story Header */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center mb-12 sm:mb-16">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-[#d4af37] font-semibold">
              The Xyrone Philosophy
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold text-white mt-2 leading-tight">
              Where Ancient Silk Road Mystique Meets French Elegance
            </h2>
          </div>
          <p className="text-zinc-300 text-xs sm:text-sm md:text-base leading-relaxed font-light">
            Founded with an uncompromising passion for regal scents, Xyrone was created to provide Pakistani fragrance connoisseurs with world-class, niche-grade perfumes at fair, direct-to-consumer prices. We refuse synthetic shortcuts, ensuring each drop delivers profound depth, authentic evolution on skin, and unforgettable projection.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="bg-[#121212] border border-zinc-800/80 rounded-xl p-5 sm:p-6 hover:border-amber-500/30 transition-all group"
              >
                <div className="w-11 h-11 rounded-lg bg-zinc-900 border border-amber-900/40 flex items-center justify-center mb-4 group-hover:border-amber-500/50 transition-colors">
                  <Icon className="w-5 h-5 text-[#d4af37]" />
                </div>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-amber-200 transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed font-light">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Note Olfactory Pyramid Banner */}
        <div className="mt-12 sm:mt-16 bg-gradient-to-r from-zinc-950 via-[#14120e] to-zinc-950 border border-amber-900/30 rounded-2xl p-6 sm:p-10 lg:p-12">
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-xs uppercase tracking-[0.2em] text-amber-400 font-mono">
              Pure Ingredients Guarantee
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-2 mb-3">
              The Anatomy of an Artisanal Scent
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-6 sm:mb-8">
              Every Xyrone bottle experiences a three-tier aromatic evolution: luminous opening top notes, a resonant floral-resinous heart, and an enduring oriental wood foundation that lasts through the next morning.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-left">
              <div className="p-4 bg-zinc-900/70 border border-zinc-800 rounded-lg">
                <span className="text-[11px] font-mono text-amber-400 uppercase tracking-widest">
                  1. Top Notes (0 - 30 mins)
                </span>
                <p className="text-sm font-semibold text-white mt-1">Luminous Bergamot & Rare Cardamom</p>
                <p className="text-xs text-zinc-400 mt-1">Instant magnetic radiance and fresh invigorating aura.</p>
              </div>

              <div className="p-4 bg-zinc-900/70 border border-zinc-800 rounded-lg">
                <span className="text-[11px] font-mono text-amber-400 uppercase tracking-widest">
                  2. Heart Notes (30m - 4 hrs)
                </span>
                <p className="text-sm font-semibold text-white mt-1">Taif Damascena Rose & Saffron</p>
                <p className="text-xs text-zinc-400 mt-1">Opulent floral luxury and velvety spicy warmth.</p>
              </div>

              <div className="p-4 bg-zinc-900/70 border border-zinc-800 rounded-lg">
                <span className="text-[11px] font-mono text-amber-400 uppercase tracking-widest">
                  3. Base Notes (4 - 16+ hrs)
                </span>
                <p className="text-sm font-semibold text-white mt-1">Cambodian Agarwood & Amber Resin</p>
                <p className="text-xs text-zinc-400 mt-1">Deep intoxicating foundation that clings to fabric for days.</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
