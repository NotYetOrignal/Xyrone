import React from 'react';
import { MessageCircle, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const Footer: React.FC = () => {
  const { setSelectedCategory, storeSettings, triggerToast } = useShop();

  const handleCategoryNav = (cat: 'all' | 'men' | 'women' | 'unisex' | 'gifts') => {
    setSelectedCategory(cat);
    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#070707] border-t border-zinc-800 text-zinc-400 text-xs w-full max-w-full overflow-hidden">
      {/* Top Pre-Footer Newsletter / VIP Circle */}
      <div className="border-b border-zinc-800/80 py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-zinc-950 via-[#14120e] to-zinc-950 border border-amber-900/40 rounded-2xl p-6 sm:p-12 text-center max-w-3xl mx-auto">
          <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#d4af37]">
            The Xyrone Circle
          </span>
          <h3 className="font-serif text-xl sm:text-3xl font-bold text-white mt-2 mb-2 sm:mb-3">
            Receive Private Batches & Exclusive Pre-Launches
          </h3>
          <p className="text-zinc-400 text-xs max-w-md mx-auto mb-6">
            Join our private registry for limited flacon releases, secret flash offers, and invitations to perfume masterclasses across Lahore and Karachi.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              triggerToast('Thank you for joining the Xyrone Private Circle!');
            }}
            className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
          >
            <input
              type="email"
              required
              placeholder="Enter your email or WhatsApp number"
              className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#d4af37] text-zinc-950 font-bold uppercase tracking-wider text-xs rounded-lg hover:bg-[#c5a059] transition-colors shrink-0"
            >
              Join Circle
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Links & Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10">
          
          {/* Col 1 & 2: Brand Story */}
          <div className="lg:col-span-2 space-y-4">
            <a href="/" className="inline-block">
              <span className="font-serif text-2xl font-bold tracking-[0.25em] text-white uppercase">
                Xyrone
              </span>
            </a>
            <p className="text-zinc-400 text-xs leading-relaxed max-w-sm">
              {storeSettings.brandDescription}
            </p>
            <div className="pt-2 flex items-center gap-3 text-zinc-300">
              <span className="text-[11px] font-mono text-amber-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>100% Genuine Certified Formulation</span>
              </span>
            </div>
          </div>

          {/* Col 3: Collections */}
          <div>
            <h4 className="font-serif text-sm font-bold text-white uppercase tracking-wider mb-4">
              Collections
            </h4>
            <ul className="space-y-2.5">
              <li>
                <button
                  onClick={() => handleCategoryNav('all')}
                  className="hover:text-amber-300 transition-colors"
                >
                  All Fragrances
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryNav('men')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Men's Leather & Woods
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryNav('women')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Women's Florals & Vanilla
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryNav('unisex')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Unisex Royal Oudhs
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleCategoryNav('gifts')}
                  className="hover:text-amber-300 transition-colors"
                >
                  Discovery Gift Coffrets
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Customer Care & Policies */}
          <div>
            <h4 className="font-serif text-sm font-bold text-white uppercase tracking-wider mb-4">
              Customer Concierge
            </h4>
            <ul className="space-y-2.5">
              <li>
                <a href="#catalog-section" className="hover:text-amber-300 transition-colors">
                  Cash on Delivery Guide
                </a>
              </li>
              <li>
                <a href="#catalog-section" className="hover:text-amber-300 transition-colors">
                  Nationwide Courier Tracking
                </a>
              </li>
              <li>
                <a href="#catalog-section" className="hover:text-amber-300 transition-colors">
                  Authenticity Verification
                </a>
              </li>
              <li>
                <a href="#catalog-section" className="hover:text-amber-300 transition-colors">
                  Exchange & Refund Policy
                </a>
              </li>
              <li>
                <a href="#craftsmanship" className="hover:text-amber-300 transition-colors">
                  Fragrance Care & Storage
                </a>
              </li>
            </ul>
          </div>

          {/* Col 5: Pakistan Contact */}
          <div>
            <h4 className="font-serif text-sm font-bold text-white uppercase tracking-wider mb-4">
              Pakistan Atelier
            </h4>
            <div className="space-y-3">
              <a
                href={`https://wa.me/${storeSettings.whatsappNumber.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-zinc-300 hover:text-emerald-400 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-mono">{storeSettings.whatsappDisplay || storeSettings.whatsappNumber}</span>
              </a>
              <div className="flex items-center gap-2 text-zinc-400">
                <Mail className="w-4 h-4 text-[#d4af37] shrink-0" />
                <span>{storeSettings.contactEmail}</span>
              </div>
              <div className="flex items-start gap-2 text-zinc-400">
                <MapPin className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                <span>{storeSettings.atelierLocation}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Payment Badges */}
        <div className="mt-12 sm:mt-14 pt-6 sm:pt-8 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500">
          <p>© {new Date().getFullYear()} Xyrone Luxury Perfumes Pakistan. All Rights Reserved.</p>
          <div className="flex items-center gap-2 sm:gap-3 text-zinc-400 font-mono text-[10px] sm:text-xs flex-wrap justify-center">
            <span>Cash on Delivery</span>
            <span>·</span>
            <span>{storeSettings.bankName.split(' ')[0]} Bank</span>
            <span>·</span>
            <span>JazzCash</span>
            <span>·</span>
            <span>EasyPaisa</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
