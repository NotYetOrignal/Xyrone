import React from 'react';
import { ShieldCheck, Truck, Banknote, Gift } from 'lucide-react';

export const TrustBar: React.FC = () => {
  const perks = [
    {
      icon: ShieldCheck,
      title: '100% Original Blends',
      description: 'Handcrafted with genuine French oils and rare oriental agarwood.'
    },
    {
      icon: Banknote,
      title: 'Cash on Delivery',
      description: 'Pay comfortably at your doorstep across all cities in Pakistan.'
    },
    {
      icon: Truck,
      title: 'Fast Dispatch (2-4 Days)',
      description: 'Express shipping via reliable courier partners nationwide.'
    },
    {
      icon: Gift,
      title: 'Signature Gift Presentation',
      description: 'Every flacon arrives sealed in our custom gold-foil coffret.'
    }
  ];

  return (
    <section className="bg-[#0f0f0f] border-y border-zinc-800/80 py-8 sm:py-10 px-4 sm:px-6 lg:px-8 w-full max-w-full">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
        {perks.map((perk, index) => {
          const Icon = perk.icon;
          return (
            <div
              key={index}
              className="flex items-start gap-3.5 p-4 rounded-xl bg-zinc-900/30 border border-zinc-800/50 hover:border-amber-900/40 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-950/40 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#d4af37]" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white tracking-wide">
                  {perk.title}
                </h2>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  {perk.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
