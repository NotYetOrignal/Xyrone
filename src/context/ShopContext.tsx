import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, products as initialProducts, promoCodes as initialPromoCodes } from '../data/products';
import { CartItem, CartTotals, calculateCartTotals } from '../utils/cartCalculations';

export interface CompletedOrder {
  orderId: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  postalCode?: string;
  paymentMethod: 'cod' | 'bank_transfer' | 'easypaisa_jazzcash';
  status?: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
  loyaltyPointsEarned?: number;
  loyaltyPointsRedeemed?: number;
  notes?: string;
  items: CartItem[];
  totals: CartTotals;
  timestamp: string;
}

export interface PromoCodeItem {
  code: string;
  discountPercent: number;
  description: string;
}

export interface StoreSettings {
  whatsappNumber: string;
  whatsappDisplay: string;
  contactEmail: string;
  atelierLocation: string;
  brandDescription: string;
  heroTitle: string;
  heroSubtitle: string;
  announcementText: string;
  announcementPromoCode: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  bankName: string;
  bankAccountTitle: string;
  bankIban: string;
  walletTitle: string;
  walletNumber: string;
}

export const initialStoreSettings: StoreSettings = {
  whatsappNumber: '923001234567',
  whatsappDisplay: '+92 300 1234567',
  contactEmail: 'concierge@xyrone.pk',
  atelierLocation: 'Gulberg III, Lahore & Clifton, Karachi',
  brandDescription: 'Xyrone is a premier Pakistani haute perfumerie committed to rediscovering ancient oriental alchemy with modern French distillation excellence. Hand-poured in artisanal batches with an uncompromising 35% extrait concentration.',
  heroTitle: 'Unleash Your Signature Aura',
  heroSubtitle: 'Discover the finest oriental oudhs and western artisanal extraits crafted for timeless distinction. Hand-blended for high sillage and longevity in the South Asian climate.',
  announcementText: '✨ Launch Offer: Flat 20% OFF | Free Delivery & COD over PKR 4,000',
  announcementPromoCode: 'XYRONE20',
  freeShippingThreshold: 4000,
  standardShippingFee: 250,
  bankName: 'Meezan Bank Limited',
  bankAccountTitle: 'Xyrone Fragrances Pvt Ltd',
  bankIban: 'PK78MEZN0001928374659102',
  walletTitle: 'Xyrone Luxury Perfumes',
  walletNumber: '0300-1234567'
};

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface ShopContextType {
  // Catalog & Filters
  products: Product[];
  selectedCategory: 'all' | 'men' | 'women' | 'unisex' | 'gifts';
  setSelectedCategory: (cat: 'all' | 'men' | 'women' | 'unisex' | 'gifts') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: 'featured' | 'price-low' | 'price-high' | 'rating';
  setSortBy: (sort: 'featured' | 'price-low' | 'price-high' | 'rating') => void;
  filteredProducts: Product[];
  
  // Admin Catalog & Coupon mutations
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  promoCodesList: PromoCodeItem[];
  addCoupon: (coupon: PromoCodeItem) => void;
  deleteCoupon: (code: string) => void;
  resetCatalog: () => void;

  // Store Settings (Admin Editable)
  storeSettings: StoreSettings;
  updateStoreSettings: (updates: Partial<StoreSettings>) => void;
  resetStoreSettings: () => void;

  // Admin Modal
  isAdminOpen: boolean;
  openAdmin: () => void;
  closeAdmin: () => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotals: CartTotals;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;

  // Promo Code
  appliedCoupon: PromoCodeItem | null;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  removePromoCode: () => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  isWishlistOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;

  // Quick View
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;

  // Checkout & Orders
  isCheckoutOpen: boolean;
  openCheckout: () => void;
  closeCheckout: () => void;
  lastOrder: CompletedOrder | null;
  isOrderSuccessOpen: boolean;
  completeOrder: (order: CompletedOrder) => void;
  closeOrderSuccess: () => void;

  // Toasts
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  triggerToast: (message: string, type?: 'success' | 'info' | 'warning') => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Products state (persisted)
  const [productsList, setProductsList] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('xyrone_products');
      return saved ? JSON.parse(saved) : initialProducts;
    } catch {
      return initialProducts;
    }
  });

  // Promo codes state (persisted)
  const [promoCodesList, setPromoCodesList] = useState<PromoCodeItem[]>(() => {
    try {
      const saved = localStorage.getItem('xyrone_coupons');
      return saved ? JSON.parse(saved) : initialPromoCodes;
    } catch {
      return initialPromoCodes;
    }
  });

  // Store settings state (persisted)
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem('xyrone_settings');
      return saved ? { ...initialStoreSettings, ...JSON.parse(saved) } : initialStoreSettings;
    } catch {
      return initialStoreSettings;
    }
  });

  // Cart persisted in localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('xyrone_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Wishlist persisted in localStorage
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('xyrone_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Filter and search states
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'men' | 'women' | 'unisex' | 'gifts'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating'>('featured');

  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState<PromoCodeItem | null>(null);

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [lastOrder, setLastOrder] = useState<CompletedOrder | null>(null);
  const [isOrderSuccessOpen, setIsOrderSuccessOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist products
  useEffect(() => {
    try {
      localStorage.setItem('xyrone_products', JSON.stringify(productsList));
    } catch {
      // storage unavailable
    }
  }, [productsList]);

  // Persist promo codes
  useEffect(() => {
    try {
      localStorage.setItem('xyrone_coupons', JSON.stringify(promoCodesList));
    } catch {
      // storage unavailable
    }
  }, [promoCodesList]);

  // Persist store settings
  useEffect(() => {
    try {
      localStorage.setItem('xyrone_settings', JSON.stringify(storeSettings));
    } catch {
      // storage unavailable
    }
  }, [storeSettings]);

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem('xyrone_cart', JSON.stringify(cart));
    } catch {
      // storage unavailable
    }
  }, [cart]);

  // Persist wishlist
  useEffect(() => {
    try {
      localStorage.setItem('xyrone_wishlist', JSON.stringify(wishlist));
    } catch {
      // storage unavailable
    }
  }, [wishlist]);

  const triggerToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Store Settings Mutations
  const updateStoreSettings = (updates: Partial<StoreSettings>) => {
    setStoreSettings((prev) => ({ ...prev, ...updates }));
    triggerToast('Store settings & contact info updated successfully!');
  };

  const resetStoreSettings = () => {
    setStoreSettings(initialStoreSettings);
    triggerToast('Store settings restored to default values', 'info');
  };

  // Admin Mutations
  const addProduct = (newProduct: Product) => {
    setProductsList((prev) => [newProduct, ...prev]);
    triggerToast(`Added "${newProduct.name}" to private fragrance vault`);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProductsList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            name: updates.name ?? item.name,
            price: updates.price ?? item.price,
            originalPrice: updates.originalPrice ?? item.originalPrice,
            image: updates.image ?? item.image,
            volume: updates.volume ?? item.volume
          };
        }
        return item;
      })
    );
    triggerToast(`Updated fragrance details successfully`);
  };

  const deleteProduct = (id: string) => {
    const item = productsList.find((p) => p.id === id);
    setProductsList((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((p) => p.id !== id));
    setWishlist((prev) => prev.filter((itemKey) => itemKey !== id));
    setQuickViewProduct((prev) => (prev?.id === id ? null : prev));
    if (item) {
      triggerToast(`Removed "${item.name}" from catalog`, 'info');
    }
  };

  const addCoupon = (coupon: PromoCodeItem) => {
    setPromoCodesList((prev) => {
      const exists = prev.some((c) => c.code.toUpperCase() === coupon.code.toUpperCase());
      if (exists) {
        return prev.map((c) => (c.code.toUpperCase() === coupon.code.toUpperCase() ? coupon : c));
      }
      return [coupon, ...prev];
    });
    triggerToast(`Discount voucher "${coupon.code}" (${coupon.discountPercent}% OFF) registered!`);
  };

  const deleteCoupon = (code: string) => {
    setPromoCodesList((prev) => prev.filter((c) => c.code.toUpperCase() !== code.toUpperCase()));
    if (appliedCoupon?.code.toUpperCase() === code.toUpperCase()) {
      setAppliedCoupon(null);
    }
    triggerToast(`Coupon "${code}" deleted`, 'info');
  };

  const resetCatalog = () => {
    setProductsList(initialProducts);
    setPromoCodesList(initialPromoCodes);
    triggerToast('Catalog & discount vouchers reset to factory presets', 'info');
  };

  const openAdmin = () => setIsAdminOpen(true);
  const closeAdmin = () => setIsAdminOpen(false);

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.image,
          volume: product.volume,
          category: product.category,
          quantity
        }
      ];
    });
    triggerToast(`Added ${quantity > 1 ? `${quantity}x ` : ''}"${product.name}" to cart`);
  };

  const removeFromCart = (productId: string) => {
    const item = cart.find((i) => i.id === productId);
    setCart((prev) => prev.filter((i) => i.id !== productId));
    if (item) {
      triggerToast(`Removed "${item.name}" from cart`, 'info');
    }
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartTotals = calculateCartTotals(
    cart,
    appliedCoupon?.discountPercent || 0,
    storeSettings.freeShippingThreshold,
    storeSettings.standardShippingFee
  );

  const applyPromoCode = (code: string) => {
    const trimmed = code.trim().toUpperCase();
    const matched = promoCodesList.find((p) => p.code.toUpperCase() === trimmed);
    if (matched) {
      setAppliedCoupon(matched);
      triggerToast(`Promo code "${matched.code}" applied! ${matched.discountPercent}% discount`);
      return { success: true, message: `Promo code "${matched.code}" applied!` };
    }
    triggerToast('Invalid promo code. Try XYRONE20', 'warning');
    return { success: false, message: 'Invalid promo code. Try XYRONE20' };
  };

  const removePromoCode = () => {
    setAppliedCoupon(null);
    triggerToast('Promo code removed', 'info');
  };

  const toggleWishlist = (productId: string) => {
    const product = productsList.find((p) => p.id === productId);
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        triggerToast(`Removed from wishlist`, 'info');
        return prev.filter((id) => id !== productId);
      } else {
        triggerToast(`Added "${product?.name || 'Fragrance'}" to wishlist`);
        return [...prev, productId];
      }
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const openWishlist = () => setIsWishlistOpen(true);
  const closeWishlist = () => setIsWishlistOpen(false);

  const openQuickView = (product: Product) => setQuickViewProduct(product);
  const closeQuickView = () => setQuickViewProduct(null);

  const openCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };
  const closeCheckout = () => setIsCheckoutOpen(false);

  const completeOrder = (order: CompletedOrder) => {
    setLastOrder(order);
    setIsCheckoutOpen(false);
    clearCart();
    setIsOrderSuccessOpen(true);
  };

  const closeOrderSuccess = () => {
    setIsOrderSuccessOpen(false);
  };

  // Filtered & Sorted products computation
  const filteredProducts = productsList
    .filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesFamily = product.scentFamily.toLowerCase().includes(query);
        const matchesNotes =
          product.notes.top.toLowerCase().includes(query) ||
          product.notes.heart.toLowerCase().includes(query) ||
          product.notes.base.toLowerCase().includes(query);
        if (!matchesName && !matchesFamily && !matchesNotes) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (a.isBestSeller && !b.isBestSeller) return -1;
      if (!a.isBestSeller && b.isBestSeller) return 1;
      return 0;
    });

  return (
    <ShopContext.Provider
      value={{
        products: productsList,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        sortBy,
        setSortBy,
        filteredProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        promoCodesList,
        addCoupon,
        deleteCoupon,
        resetCatalog,
        storeSettings,
        updateStoreSettings,
        resetStoreSettings,
        isAdminOpen,
        openAdmin,
        closeAdmin,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotals,
        isCartOpen,
        openCart,
        closeCart,
        appliedCoupon,
        applyPromoCode,
        removePromoCode,
        wishlist,
        toggleWishlist,
        isInWishlist,
        isWishlistOpen,
        openWishlist,
        closeWishlist,
        quickViewProduct,
        openQuickView,
        closeQuickView,
        isCheckoutOpen,
        openCheckout,
        closeCheckout,
        lastOrder,
        isOrderSuccessOpen,
        completeOrder,
        closeOrderSuccess,
        toasts,
        dismissToast,
        triggerToast
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
