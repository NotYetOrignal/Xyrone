import React, { useState, useEffect } from 'react';
import { ShoppingBag, Heart, Search, Menu, X, User, LogOut, Package, ChevronDown, Sparkles, Crown } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { isAuthorizedAdmin } from '../utils/adminAuth';

export const Navbar: React.FC = () => {
  const {
    cartCount,
    openCart,
    wishlist,
    openWishlist,
    setSelectedCategory,
    setSearchQuery,
    openAdmin
  } = useShop();

  const {
    user,
    isAuthenticated,
    openAuthModal,
    openProfileModal,
    openOrderHistory,
    logout
  } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState('');

  // Secret Admin hotkey (Alt + Shift + X) & query parameter support (?admin= or ?vault=)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && (e.key === 'X' || e.key === 'x')) {
        e.preventDefault();
        openAdmin();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.has('admin') || urlParams.has('vault')) {
        openAdmin();
      }
    } catch {
      // Safe fallback
    }

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openAdmin]);

  const handleCategoryClick = (category: 'all' | 'men' | 'women' | 'unisex' | 'gifts') => {
    setSelectedCategory(category);
    setIsMobileMenuOpen(false);
    const catalogEl = document.getElementById('catalog-section');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (localSearch.trim()) {
      setSearchQuery(localSearch.trim());
      setIsSearchOpen(false);
      setIsMobileMenuOpen(false);
      const catalogEl = document.getElementById('catalog-section');
      if (catalogEl) {
        catalogEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-zinc-800/80 transition-all w-full max-w-full overflow-visible">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 h-18 sm:h-20">
          
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            className="flex items-center gap-1.5 sm:gap-2 group whitespace-nowrap shrink-0"
            aria-label="Xyrone Luxury Perfumes Homepage"
          >
            <span className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold tracking-[0.16em] sm:tracking-[0.22em] text-white group-hover:text-amber-200 transition-colors uppercase">
              Xyrone
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
          </a>

          {/* Zone 2: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs uppercase tracking-[0.18em] font-medium text-zinc-300">
            <button
              onClick={() => handleCategoryClick('all')}
              className="hover:text-[#d4af37] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
            >
              Shop All
            </button>
            <button
              onClick={() => handleCategoryClick('men')}
              className="hover:text-[#d4af37] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
            >
              Men
            </button>
            <button
              onClick={() => handleCategoryClick('women')}
              className="hover:text-[#d4af37] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
            >
              Women
            </button>
            <button
              onClick={() => handleCategoryClick('unisex')}
              className="hover:text-[#d4af37] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
            >
              Unisex
            </button>
            <button
              onClick={() => handleCategoryClick('gifts')}
              className="hover:text-[#d4af37] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
            >
              Gift Sets
            </button>
            <a
              href="#craftsmanship"
              className="hover:text-[#d4af37] transition-colors whitespace-nowrap shrink-0 py-1"
            >
              Our Story
            </a>
          </nav>

          {/* Zone 3: Utility Group (Search, User Auth, Wishlist, Cart Drawer, Mobile Menu) */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            
            {/* Search Toggle Button */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search fragrances"
              className="p-1.5 sm:p-2 text-zinc-300 hover:text-white hover:bg-zinc-800/60 rounded-full transition-colors relative"
            >
              <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </button>

            {/* User Account / Sign In Pill */}
            <div className="relative">
              {isAuthenticated && user ? (
                <div>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    aria-label={`Account menu for ${user.name}`}
                    className="flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-700 hover:border-amber-500/50 transition-all text-xs"
                  >
                    <div className="w-5 h-5 rounded-full bg-[#d4af37] text-zinc-950 font-bold text-[10px] flex items-center justify-center font-mono shrink-0">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden md:inline font-medium text-zinc-200 truncate max-w-[80px]">
                      {user.name.split(' ')[0]}
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-500/20 text-[#d4af37] text-[10px] font-mono font-bold border border-amber-500/30">
                      <Crown className="w-2.5 h-2.5" />
                      {user.loyaltyPoints}
                    </span>
                    <ChevronDown className="w-3 h-3 text-zinc-400" />
                  </button>

                  {/* Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 top-11 w-60 bg-[#161618] border border-zinc-700 shadow-2xl rounded-xl p-2 z-50 animate-in fade-in duration-150">
                      <div className="px-3 py-2 border-b border-zinc-800">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                          <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold shrink-0">
                            {user.tier}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 font-mono truncate">{user.email}</p>
                      </div>

                      <div className="py-1">
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            openProfileModal();
                          }}
                          className="w-full px-3 py-2 text-left text-xs text-amber-200 hover:text-white hover:bg-zinc-800 rounded-lg flex items-center justify-between transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <Crown className="w-4 h-4 text-[#d4af37]" />
                            <span>VIP Loyalty Circle</span>
                          </div>
                          <span className="font-mono font-bold text-[11px] text-[#d4af37]">
                            {user.loyaltyPoints} pts
                          </span>
                        </button>

                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            openOrderHistory();
                          }}
                          className="w-full px-3 py-2 text-left text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg flex items-center gap-2 transition-colors"
                        >
                          <Package className="w-4 h-4 text-[#d4af37]" />
                          <span>My Orders & Invoices</span>
                        </button>

                        {isAuthorizedAdmin(user.email) && (
                          <button
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              openAdmin();
                            }}
                            className="w-full mt-1 px-3 py-2 text-left text-xs text-amber-300 bg-amber-950/40 hover:bg-amber-900/50 border border-amber-800/60 rounded-lg flex items-center gap-2 transition-all font-medium"
                          >
                            <Sparkles className="w-4 h-4 text-[#d4af37]" />
                            <span>Atelier Vault (Master Control)</span>
                          </button>
                        )}
                      </div>

                      <div className="pt-1 border-t border-zinc-800">
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            logout();
                          }}
                          className="w-full px-3 py-2 text-left text-xs text-rose-400 hover:bg-rose-950/40 rounded-lg flex items-center gap-2 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => openAuthModal('login')}
                  aria-label="Sign in"
                  className="px-2 sm:px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-amber-500/50 hover:bg-zinc-800 text-zinc-200 text-xs font-medium flex items-center gap-1.5 transition-all"
                >
                  <User className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
              )}
            </div>

            {/* Wishlist Trigger */}
            <button
              onClick={openWishlist}
              aria-label={`Open Wishlist (${wishlist.length} items)`}
              className="p-1.5 sm:p-2 text-zinc-300 hover:text-white hover:bg-zinc-800/60 rounded-full transition-colors relative"
            >
              <Heart className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-amber-500/90 text-zinc-950 text-[10px] font-bold flex items-center justify-center font-mono">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Trigger */}
            <button
              onClick={openCart}
              aria-label="Open cart"
              className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 bg-gradient-to-r from-zinc-900 to-zinc-800 hover:from-zinc-800 hover:to-zinc-700 border border-amber-900/40 text-amber-200 rounded-lg transition-all"
            >
              <ShoppingBag className="w-4 h-4 text-[#d4af37]" />
              <span className="text-xs font-semibold tracking-wider font-mono">
                {cartCount}
              </span>
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="p-1.5 sm:p-2 text-zinc-300 hover:text-white lg:hidden rounded-lg hover:bg-zinc-800/60 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-amber-300" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Floating Search Bar (Centered, Never goes off screen) */}
      {isSearchOpen && (
        <div className="fixed inset-x-3 sm:inset-x-auto sm:right-6 top-20 sm:w-96 max-w-[calc(100vw-1.5rem)] bg-[#141416]/98 border border-amber-500/50 shadow-2xl p-3 rounded-xl z-50 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <Search className="w-4 h-4 text-[#d4af37] shrink-0" />
            <input
              type="text"
              placeholder="Search oud, amber, rose, men..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              autoFocus
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 font-bold text-xs rounded-lg transition-colors shrink-0"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setIsSearchOpen(false)}
              className="p-1 text-zinc-400 hover:text-white rounded transition-colors shrink-0"
              aria-label="Close search"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Navigation (100% Contained, No horizontal wobble) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden w-full max-w-full overflow-hidden bg-[#111111] border-b border-zinc-800 px-4 sm:px-6 py-5 space-y-4 animate-in slide-in-from-top duration-200">
          
          {/* User Account mobile banner */}
          <div className="pb-3 border-b border-zinc-800">
            {isAuthenticated && user ? (
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-[#d4af37] text-zinc-950 font-bold text-xs flex items-center justify-center font-mono shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                    <p className="text-[10px] text-zinc-400 font-mono truncate">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {isAuthorizedAdmin(user.email) && (
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        openAdmin();
                      }}
                      className="px-2 py-1 text-xs text-amber-300 bg-amber-950/60 border border-amber-800/60 rounded flex items-center gap-1 font-medium"
                      title="Atelier Master Vault"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                      <span>Vault</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openProfileModal();
                    }}
                    className="px-2 py-1 text-xs text-[#d4af37] bg-amber-950/40 border border-amber-600/40 rounded flex items-center gap-1 font-mono font-bold"
                  >
                    <Crown className="w-3 h-3" />
                    <span>{user.loyaltyPoints}</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openOrderHistory();
                    }}
                    className="px-2 py-1 text-xs text-amber-300 bg-zinc-900 border border-zinc-700 rounded"
                  >
                    Orders
                  </button>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      logout();
                    }}
                    className="px-2 py-1 text-xs text-rose-400 hover:bg-rose-950/30 rounded"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openAuthModal('login');
                }}
                className="w-full py-2.5 px-3 bg-zinc-900 border border-zinc-700 text-amber-200 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors"
              >
                <User className="w-4 h-4 text-[#d4af37]" />
                <span>Sign in with Google / Email</span>
              </button>
            )}
          </div>

          {/* Search bar inside mobile drawer */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search fragrances, notes..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#d4af37] text-zinc-950 font-bold text-xs rounded-lg uppercase tracking-wider shrink-0"
            >
              Search
            </button>
          </form>

          {/* Navigation Links */}
          <div className="flex flex-col space-y-2.5 text-xs font-medium uppercase tracking-[0.15em] text-zinc-300 pt-1">
            <button
              onClick={() => handleCategoryClick('all')}
              className="text-left py-2 border-b border-zinc-800/60 hover:text-[#d4af37] transition-colors"
            >
              Shop All Collections
            </button>
            <button
              onClick={() => handleCategoryClick('men')}
              className="text-left py-2 border-b border-zinc-800/60 hover:text-[#d4af37] transition-colors"
            >
              Men's Fragrances
            </button>
            <button
              onClick={() => handleCategoryClick('women')}
              className="text-left py-2 border-b border-zinc-800/60 hover:text-[#d4af37] transition-colors"
            >
              Women's Fragrances
            </button>
            <button
              onClick={() => handleCategoryClick('unisex')}
              className="text-left py-2 border-b border-zinc-800/60 hover:text-[#d4af37] transition-colors"
            >
              Unisex & Bespoke Blends
            </button>
            <button
              onClick={() => handleCategoryClick('gifts')}
              className="text-left py-2 border-b border-zinc-800/60 hover:text-[#d4af37] transition-colors"
            >
              Gift Sets & Coffrets
            </button>
            <a
              href="#craftsmanship"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-left py-2 hover:text-[#d4af37] transition-colors"
            >
              Artisanal Heritage & Craftsmanship
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
