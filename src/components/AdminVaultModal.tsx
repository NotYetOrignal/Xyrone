import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Edit2,
  Trash2,
  Tag,
  ShieldCheck,
  Package,
  Sparkles,
  ArrowLeft,
  Search,
  Lock,
  RefreshCw,
  Sliders,
  MessageCircle,
  Mail,
  MapPin,
  Building2,
  Smartphone,
  Check,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';
import { useShop, StoreSettings } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { Product } from '../data/products';
import { formatPKR } from '../utils/cartCalculations';
import { isAuthorizedAdmin, validateCouponData, validateProductData } from '../utils/adminAuth';

const IMAGE_PRESETS = [
  { label: 'Velvet Midnight Oud', url: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&q=80&w=800' },
  { label: 'Royal Amber Crystal', url: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&q=80&w=800' },
  { label: 'Noir Matte Leather', url: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&q=80&w=800' },
  { label: 'Rose Damascena Smoked Glass', url: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&q=80&w=800' },
  { label: 'Santal Majestueux', url: 'https://images.unsplash.com/photo-1615397349754-cfa2066a298e?auto=format&fit=crop&q=80&w=800' }
];

export const AdminVaultModal: React.FC = () => {
  const {
    isAdminOpen,
    closeAdmin,
    products,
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
    triggerToast
  } = useShop();

  const {
    user,
    userOrders,
    openEmailPreview,
    updateOrderStatus,
    confirmOrderPoints,
    cancelOrderAndReversePoints
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'catalog' | 'coupons' | 'settings' | 'orders'>('catalog');
  const [searchTerm, setSearchTerm] = useState('');

  // Store Settings Form State
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(storeSettings);

  useEffect(() => {
    setSettingsForm(storeSettings);
  }, [storeSettings]);

  // In-app deletion confirmation states (replaces blocked window.confirm)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [couponToDelete, setCouponToDelete] = useState<{ code: string; discountPercent: number } | null>(null);
  const [showResetCatalogConfirm, setShowResetCatalogConfirm] = useState(false);
  const [showResetSettingsConfirm, setShowResetSettingsConfirm] = useState(false);
  
  // Product Editor Modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    name: '',
    category: 'unisex',
    price: 5500,
    originalPrice: 6900,
    discountBadge: '20% OFF',
    image: IMAGE_PRESETS[0].url,
    volume: '100ml / 3.4 FL. OZ.',
    scentFamily: 'Warm Amber & Oriental Oud',
    notes: {
      top: 'Bergamot, Cardamom, Pink Pepper',
      heart: 'Taif Rose, Saffron, Labdanum',
      base: 'Cambodian Oud, Vanilla, Cedarwood'
    },
    description: 'An opulent artisanal blend handcrafted with rare essences.',
    longevity: '14+ Hours',
    sillage: 'Heavy & Regal',
    rating: 4.9,
    reviewsCount: 42,
    isBestSeller: false,
    isNew: true
  });

  // Coupon Form state
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState<number>(25);
  const [couponDesc, setCouponDesc] = useState('');

  // Clean exit back to storefront and clean URL search query parameters (?admin=, ?vault=)
  const handleReturnToStorefront = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('admin');
      url.searchParams.delete('vault');
      window.history.replaceState({}, document.title, url.pathname + (url.search ? url.search : ''));
    } catch {
      // safe fallback
    }
    closeAdmin();
  };

  // Keyboard shortcut (Escape) to return to main page
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isAdminOpen) {
        handleReturnToStorefront();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isAdminOpen]);

  if (!isAdminOpen) return null;

  // Security Check: Is current user strictly notyet2721@gmail.com?
  const hasAccess = isAuthorizedAdmin(user?.email);

  // Strict Guard: If not authorized, show decoy restricted screen
  if (!hasAccess) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
        <div className="relative w-full max-w-md bg-[#111111] border border-zinc-800 rounded-2xl p-8 text-center shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-4 text-zinc-600">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-xl font-bold text-white mb-2">
            Restricted Atelier Portal
          </h2>
          <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
            This private formulation console is strictly reserved for the master perfumer account (<strong>notyet2721@gmail.com</strong>).
          </p>
          <button
            onClick={handleReturnToStorefront}
            className="w-full py-2.5 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 text-xs font-bold rounded-lg uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Main Storefront</span>
          </button>
        </div>
      </div>
    );
  }

  // Open Form to Add New
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setProductForm({
      id: `xy-${Date.now()}`,
      name: '',
      category: 'unisex',
      price: 5500,
      originalPrice: 6900,
      discountBadge: 'New Launch',
      image: IMAGE_PRESETS[0].url,
      volume: '100ml / 3.4 FL. OZ.',
      scentFamily: 'Warm Amber & Oriental Oud',
      notes: {
        top: 'Bergamot, Cardamom, Pink Pepper',
        heart: 'Taif Rose, Saffron, Labdanum',
        base: 'Cambodian Oud, Vanilla, Cedarwood'
      },
      description: 'An opulent artisanal blend handcrafted with rare essences.',
      longevity: '14+ Hours',
      sillage: 'Heavy & Regal',
      rating: 4.9,
      reviewsCount: 38,
      isBestSeller: false,
      isNew: true
    });
    setIsEditorOpen(true);
  };

  // Open Form to Edit Existing
  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setProductForm({ ...p });
    setIsEditorOpen(true);
  };

  // Save Product (Create or Update)
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateProductData(productForm);
    if (!validation.isValid) {
      triggerToast(validation.message || 'Please fill required product details', 'warning');
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, productForm);
      triggerToast(`Saved updates for "${productForm.name}"`);
    } else {
      const newProd: Product = {
        id: productForm.id || `xy-${Date.now()}`,
        name: productForm.name!,
        category: (productForm.category as any) || 'unisex',
        price: Number(productForm.price),
        originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : undefined,
        discountBadge: productForm.discountBadge,
        image: productForm.image || IMAGE_PRESETS[0].url,
        volume: productForm.volume || '100ml / 3.4 FL. OZ.',
        scentFamily: productForm.scentFamily || 'Oriental Woody',
        notes: productForm.notes || {
          top: 'Luminous Bergamot',
          heart: 'Damascena Rose',
          base: 'Aged Cambodian Oud'
        },
        description: productForm.description || '',
        longevity: productForm.longevity || '12+ Hours',
        sillage: productForm.sillage || 'Strong',
        rating: productForm.rating || 4.9,
        reviewsCount: productForm.reviewsCount || 1,
        isBestSeller: !!productForm.isBestSeller,
        isNew: !!productForm.isNew
      };
      addProduct(newProd);
    }

    setIsEditorOpen(false);
  };

  // Create Coupon
  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCouponData(couponCode, discountPercent);
    if (!validation.isValid) {
      triggerToast(validation.message || 'Invalid coupon details', 'warning');
      return;
    }

    addCoupon({
      code: couponCode.trim().toUpperCase(),
      discountPercent: Number(discountPercent),
      description: couponDesc.trim() || `Special ${discountPercent}% Discount Voucher`
    });

    setCouponCode('');
    setDiscountPercent(20);
    setCouponDesc('');
  };

  // Handle custom image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setProductForm((prev) => ({ ...prev, image: event.target!.result as string }));
          triggerToast('Flacon photograph uploaded successfully!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredCatalog = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.scentFamily.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200">
      
      {/* Admin Panel Master Frame */}
      <div
        className="relative w-full max-w-6xl max-h-[94vh] flex flex-col bg-[#101012] border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden my-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-title"
      >
        {/* Top Master Header with Explicit Return to Storefront button */}
        <div className="p-3 sm:p-5 bg-gradient-to-r from-zinc-950 via-[#181612] to-zinc-950 border-b border-amber-900/40 flex items-center justify-between gap-3 shrink-0 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className="font-serif text-lg sm:text-2xl font-bold tracking-[0.2em] text-white uppercase shrink-0">
              Xyrone
            </span>
            <span className="text-amber-500/50">|</span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 id="admin-title" className="text-xs uppercase tracking-[0.2em] text-[#d4af37] font-mono font-bold truncate">
                  Master Atelier Control
                </h1>
                <span className="text-[10px] bg-emerald-950 border border-emerald-700/60 text-emerald-400 px-2 py-0.5 rounded font-mono truncate">
                  notyet2721@gmail.com
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 ml-auto shrink-0">
            {/* Prominent Return to Storefront Button */}
            <button
              onClick={handleReturnToStorefront}
              aria-label="Return to Storefront"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-amber-500/50 hover:border-amber-400 text-amber-200 hover:text-white text-xs font-semibold rounded-lg uppercase tracking-wider transition-all shadow-sm active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#d4af37]" />
              <span className="hidden xs:inline">Return to Storefront</span>
              <span className="xs:hidden">Back</span>
            </button>

            <button
              onClick={() => setShowResetCatalogConfirm(true)}
              aria-label="Reset catalog"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              onClick={handleReturnToStorefront}
              aria-label="Close admin vault"
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Strip */}
        <div className="px-4 sm:px-6 py-2.5 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between gap-4 shrink-0 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-3 sm:px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'catalog'
                  ? 'bg-[#d4af37] text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              Perfume Catalog ({products.length})
            </button>
            <button
              onClick={() => setActiveTab('coupons')}
              className={`px-3 sm:px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'coupons'
                  ? 'bg-[#d4af37] text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              Discount Vouchers ({promoCodesList.length})
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 sm:px-4 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'settings'
                  ? 'bg-[#d4af37] text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Store Settings & Contacts</span>
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-3 sm:px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'orders'
                  ? 'bg-[#d4af37] text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              Customer Invoices ({userOrders.length})
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-emerald-400 font-mono shrink-0">
            <ShieldCheck className="w-4 h-4" />
            <span>Storefront Live Synced</span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#0c0c0e]">
          
          {/* TAB 1: PERFUME CATALOG */}
          {activeTab === 'catalog' && (
            <div className="space-y-6">
              {/* Controls bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search perfumes in catalog..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <button
                  onClick={handleOpenAdd}
                  className="px-4 py-2 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 font-bold text-xs rounded-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Fragrance Flacon</span>
                </button>
              </div>

              {/* Fragrance List Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCatalog.map((product) => (
                  <div
                    key={product.id}
                    className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl hover:border-amber-500/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 object-cover rounded-lg bg-zinc-950 border border-zinc-800 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider">
                              {product.category}
                            </span>
                            {product.discountBadge && (
                              <span className="text-[9px] bg-black border border-amber-500/40 text-amber-300 px-1.5 py-0.5 rounded uppercase font-mono">
                                {product.discountBadge}
                              </span>
                            )}
                          </div>
                          <h3 className="font-serif text-base font-bold text-white truncate mt-0.5">
                            {product.name}
                          </h3>
                          <p className="text-[11px] text-zinc-400 line-clamp-1">{product.scentFamily}</p>
                        </div>
                      </div>

                      {/* Pricing Row */}
                      <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-amber-300 font-bold font-mono text-sm tabular-nums">
                            {formatPKR(product.price)}
                          </span>
                          {product.originalPrice && (
                            <span className="text-zinc-500 line-through font-mono text-xs ml-2 tabular-nums">
                              {formatPKR(product.originalPrice)}
                            </span>
                          )}
                        </div>
                        <span className="text-zinc-500 font-mono text-[11px]">
                          {product.volume.split('/')[0]}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-3 pt-2 border-t border-zinc-800 flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenEdit(product)}
                        className="px-2.5 py-1 text-xs text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded flex items-center gap-1 transition-colors"
                      >
                        <Edit2 className="w-3 h-3 text-[#d4af37]" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setProductToDelete(product)}
                        className="px-2.5 py-1 text-xs text-rose-400 hover:text-rose-200 hover:bg-rose-950/60 rounded flex items-center gap-1 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: DISCOUNT VOUCHERS */}
          {activeTab === 'coupons' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Create Coupon Form (5 Cols) */}
              <div className="lg:col-span-5 bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-amber-400 flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  <span>Create New Discount Coupon</span>
                </h2>

                <form onSubmit={handleCreateCoupon} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Coupon Voucher Code <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. FLASH30, EID25, PRIVILEGE"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white uppercase font-mono placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Discount Percentage (% OFF) <span className="text-rose-400">*</span>
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min="1"
                        max="90"
                        required
                        value={discountPercent}
                        onChange={(e) => setDiscountPercent(Number(e.target.value))}
                        className="w-28 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#d4af37]"
                      />
                      <span className="text-xs text-zinc-400 font-mono">% discount off cart total</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Terms / Description (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Exclusive Eid Special Offer on all Fragrances"
                      value={couponDesc}
                      onChange={(e) => setCouponDesc(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-lg shadow transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Register Active Coupon</span>
                  </button>
                </form>
              </div>

              {/* Right Column: Existing Coupons List (7 Cols) */}
              <div className="lg:col-span-7 space-y-3">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-400">
                  Active Vouchers in Checkout System ({promoCodesList.length})
                </h2>

                <div className="space-y-2.5">
                  {promoCodesList.map((coupon) => (
                    <div
                      key={coupon.code}
                      className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-[#d4af37] font-bold font-mono text-xs shrink-0">
                          {coupon.discountPercent}%
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-white text-sm">
                              {coupon.code}
                            </span>
                            <span className="text-[10px] bg-emerald-950 border border-emerald-700/60 text-emerald-400 px-1.5 py-0.2 rounded font-mono">
                              Active
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 mt-0.5">{coupon.description}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setCouponToDelete(coupon)}
                        aria-label={`Delete ${coupon.code}`}
                        className="p-2 text-zinc-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: STORE SETTINGS & CONTACTS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
                <div>
                  <h2 className="text-sm font-serif font-bold text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#d4af37]" />
                    <span>Store Configuration & Concierge Contacts</span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Live updates to WhatsApp concierge, support email, studio addresses, copywriting, and payment credentials.
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowResetSettingsConfirm(true)}
                    className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white text-xs rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Restore Defaults</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStoreSettings(settingsForm)}
                    className="px-5 py-2 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-lg shadow-md transition-all active:scale-95 flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Store Settings</span>
                  </button>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Panel 1: WhatsApp, Email & Physical Atelier */}
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                  <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Concierge & Support</span>
                  </h3>

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        WhatsApp Number for Direct Customer Chat
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          required
                          placeholder="923001234567"
                          value={settingsForm.whatsappNumber}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              whatsappNumber: e.target.value.replace(/[^0-9]/g, '')
                            })
                          }
                          className="flex-1 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                        />
                        <a
                          href={`https://wa.me/${settingsForm.whatsappNumber.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-600/50 text-emerald-300 text-xs rounded-lg flex items-center gap-1 transition-colors shrink-0"
                          title="Test WhatsApp Link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Test wa.me</span>
                        </a>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1">Country code + number without symbols (e.g. 923001234567)</p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        WhatsApp Display Text (Shown in Footer & UI)
                      </label>
                      <input
                        type="text"
                        placeholder="+92 300 1234567 (WhatsApp)"
                        value={settingsForm.whatsappDisplay}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, whatsappDisplay: e.target.value })
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Official Concierge Email Address
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          placeholder="concierge@xyrone.pk"
                          value={settingsForm.contactEmail}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                          }
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                        />
                        <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Physical Atelier Location / Address
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Gulberg III, Lahore & Clifton, Karachi"
                          value={settingsForm.atelierLocation}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, atelierLocation: e.target.value })
                          }
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                        />
                        <MapPin className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Panel 2: Brand Taglines & Story */}
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                  <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-[#d4af37] flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    <span>Brand Taglines & Story</span>
                  </h3>

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Hero Banner Headline
                      </label>
                      <input
                        type="text"
                        placeholder="Unleash Your Signature Aura"
                        value={settingsForm.heroTitle}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, heroTitle: e.target.value })
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Hero Banner Subtitle
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Discover the finest oriental oudhs and western artisanal extraits..."
                        value={settingsForm.heroSubtitle}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Brand Story Description (Footer & About)
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Xyrone is a premier Pakistani haute perfumerie committed to..."
                        value={settingsForm.brandDescription}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, brandDescription: e.target.value })
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                  </div>
                </div>

                {/* Panel 3: Top Announcement Bar & Delivery */}
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                  <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-amber-300 flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    <span>Top Announcement Bar & Delivery</span>
                  </h3>

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Announcement Bar Ticker Text
                      </label>
                      <input
                        type="text"
                        placeholder="✨ Launch Offer: Flat 20% OFF | Free Delivery & COD over PKR 4,000"
                        value={settingsForm.announcementText}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Active Promo Code in Ticker
                      </label>
                      <input
                        type="text"
                        placeholder="XYRONE20"
                        value={settingsForm.announcementPromoCode}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            announcementPromoCode: e.target.value.toUpperCase()
                          })
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono uppercase placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1">
                          Free Delivery Over (PKR)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="100"
                          value={settingsForm.freeShippingThreshold}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              freeShippingThreshold: Number(e.target.value)
                            })
                          }
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#d4af37]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1">
                          Standard Courier Fee (PKR)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="50"
                          value={settingsForm.standardShippingFee}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              standardShippingFee: Number(e.target.value)
                            })
                          }
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#d4af37]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Panel 4: Banking & Mobile Wallets */}
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                  <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-blue-400 flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    <span>Pakistani Bank & Mobile Wallets</span>
                  </h3>

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1">
                        Bank Name
                      </label>
                      <input
                        type="text"
                        placeholder="Meezan Bank Limited"
                        value={settingsForm.bankName}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, bankName: e.target.value })
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1">
                          Bank Account Title
                        </label>
                        <input
                          type="text"
                          placeholder="Xyrone Fragrances Pvt Ltd"
                          value={settingsForm.bankAccountTitle}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, bankAccountTitle: e.target.value })
                          }
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1">
                          Bank IBAN Number
                        </label>
                        <input
                          type="text"
                          placeholder="PK78MEZN0001928374659102"
                          value={settingsForm.bankIban}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, bankIban: e.target.value })
                          }
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-800/80">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">
                            JazzCash / EasyPaisa Title
                          </label>
                          <input
                            type="text"
                            placeholder="Xyrone Luxury Perfumes"
                            value={settingsForm.walletTitle}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, walletTitle: e.target.value })
                            }
                            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">
                            Wallet Till / Phone Number
                          </label>
                          <input
                            type="text"
                            placeholder="0300-1234567"
                            value={settingsForm.walletNumber}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, walletNumber: e.target.value })
                            }
                            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                          />
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => updateStoreSettings(settingsForm)}
                  className="px-6 py-2.5 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg transition-all flex items-center gap-2 active:scale-95"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Store Settings</span>
                </button>
              </div>

            </div>
          )}

          {/* TAB 4: CUSTOMER ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-400">
                    Customer Orders & Fulfillment Console ({userOrders.length})
                  </h2>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Managing order status automatically synchronizes VIP customer loyalty rewards.
                  </p>
                </div>
              </div>

              {userOrders.length === 0 ? (
                <div className="py-16 text-center bg-zinc-900/40 border border-zinc-800 rounded-xl p-8">
                  <Package className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
                  <p className="font-serif text-lg text-white">No customer orders recorded yet</p>
                  <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                    When customers place orders using Cash on Delivery or online bank transfer, their order details and confirmation invoices will be archived here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {userOrders.map((order) => {
                    const status = order.status || 'pending';
                    return (
                      <div
                        key={order.orderId}
                        className={`p-4 rounded-xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                          status === 'cancelled'
                            ? 'bg-zinc-950/60 border-zinc-800/60 opacity-80'
                            : 'bg-zinc-900/60 border-zinc-800'
                        }`}
                      >
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-amber-300 text-sm">
                              {order.orderId}
                            </span>
                            <span className="text-xs text-zinc-400 font-mono">
                              {new Date(order.timestamp).toLocaleString('en-PK', {
                                dateStyle: 'medium',
                                timeStyle: 'short'
                              })}
                            </span>
                            {/* Status badge */}
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase border ${
                                status === 'delivered'
                                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                                  : status === 'cancelled'
                                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                  : status === 'dispatched'
                                  ? 'bg-purple-500/10 text-purple-300 border-purple-500/30'
                                  : status === 'confirmed'
                                  ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                              }`}
                            >
                              {status === 'pending' ? 'Pending Verification' : status}
                            </span>
                          </div>

                          <p className="text-xs font-semibold text-white">
                            {order.fullName} · {order.phone} ({order.city})
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {order.address} · Method:{' '}
                            <span className="text-emerald-400 uppercase font-mono">
                              {order.paymentMethod}
                            </span>
                          </p>
                          <p className="text-xs text-zinc-300">
                            Items: {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                          </p>

                          {/* Points Summary */}
                          <div className="flex items-center gap-3 text-[11px] font-mono pt-0.5">
                            {order.loyaltyPointsEarned ? (
                              <span className={status === 'cancelled' ? 'line-through text-zinc-500' : 'text-amber-300'}>
                                Points Earned: +{order.loyaltyPointsEarned} pts {status === 'delivered' ? '(Confirmed)' : status === 'cancelled' ? '(Revoked)' : '(Pending)'}
                              </span>
                            ) : null}
                            {order.loyaltyPointsRedeemed ? (
                              <span className={status === 'cancelled' ? 'text-emerald-400' : 'text-rose-400'}>
                                Points Redeemed: {status === 'cancelled' ? 'Refunded' : `-${order.loyaltyPointsRedeemed} pts`}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        {/* Order Management Actions & Status Select */}
                        <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-zinc-800">
                          <span className="text-base font-bold text-amber-300 font-mono tabular-nums">
                            {formatPKR(order.totals.finalTotal)}
                          </span>

                          <div className="flex flex-wrap items-center gap-2">
                            {/* Fulfillment Selector */}
                            <select
                              value={status}
                              onChange={async (e) => {
                                const newStatus = e.target.value as 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
                                if (newStatus === status) return;

                                if (newStatus === 'delivered') {
                                  await confirmOrderPoints(order.orderId);
                                  triggerToast(`Order ${order.orderId} marked Delivered & points confirmed!`, 'success');
                                } else if (newStatus === 'cancelled') {
                                  await cancelOrderAndReversePoints(order.orderId);
                                  triggerToast(`Order ${order.orderId} cancelled & points revoked`, 'warning');
                                } else {
                                  await updateOrderStatus(order.orderId, newStatus);
                                  triggerToast(`Order status updated to ${newStatus}`, 'success');
                                }
                              }}
                              className="bg-zinc-950 border border-zinc-700 hover:border-[#d4af37] text-zinc-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#d4af37] font-mono transition-colors"
                            >
                              <option value="pending">Status: Pending</option>
                              <option value="confirmed">Status: Confirmed</option>
                              <option value="dispatched">Status: Dispatched</option>
                              <option value="delivered">Status: Delivered (Confirm Pts)</option>
                              <option value="cancelled">Status: Cancelled (Revoke Pts)</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => openEmailPreview(order)}
                              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg transition-colors flex items-center gap-1.5"
                            >
                              <Mail className="w-3.5 h-3.5 text-[#d4af37]" />
                              <span>Invoice</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Bottom Persistent Bar with Dedicated Return to Storefront button */}
        <div className="p-3 sm:p-4 bg-zinc-950 border-t border-zinc-800/90 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="hidden sm:inline">Admin Mode Active ·</span>
            <span>Live catalog sync active</span>
          </div>
          
          <button
            onClick={handleReturnToStorefront}
            className="px-4 py-2 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center gap-2 shadow-md active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Main Storefront</span>
          </button>
        </div>

      </div>

      {/* Add / Edit Fragrance Flacon Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col bg-[#141416] border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-200">
            
            <div className="p-4 sm:p-5 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between shrink-0">
              <h2 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#d4af37]" />
                <span>{editingProduct ? `Edit Fragrance: ${editingProduct.name}` : 'Formulate New Fragrance Flacon'}</span>
              </h2>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Fragrance Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Royal Amber Extrait"
                    value={productForm.name || ''}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Category</label>
                  <select
                    value={productForm.category || 'unisex'}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value as any })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4af37]"
                  >
                    <option value="unisex">Unisex & Bespoke Oud</option>
                    <option value="men">Men's Leather & Woods</option>
                    <option value="women">Women's Florals & Vanilla</option>
                    <option value="gifts">Luxury Gift Coffret</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Price in PKR <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="6850"
                    value={productForm.price || ''}
                    onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Original Price (Strikethrough)
                  </label>
                  <input
                    type="number"
                    placeholder="8500"
                    value={productForm.originalPrice || ''}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        originalPrice: e.target.value ? Number(e.target.value) : undefined
                      })
                    }
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Discount Badge Tag
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 20% OFF, Best Seller, New Launch"
                    value={productForm.discountBadge || ''}
                    onChange={(e) => setProductForm({ ...productForm, discountBadge: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              {/* Image Selection & Upload */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Flacon Photograph <span className="text-rose-400">*</span>
                </label>
                
                <div className="flex items-center gap-4 mb-2">
                  <img
                    src={productForm.image || IMAGE_PRESETS[0].url}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 object-cover rounded-lg bg-zinc-950 border border-zinc-700 shrink-0"
                  />
                  <div className="space-y-2 flex-1">
                    <span className="text-[11px] text-zinc-400 block">Choose from studio presets or upload:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {IMAGE_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setProductForm({ ...productForm, image: preset.url })}
                          className={`px-2 py-1 text-[10px] rounded border transition-colors ${
                            productForm.image === preset.url
                              ? 'border-[#d4af37] bg-amber-950/40 text-amber-200'
                              : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="text-xs text-zinc-400 file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-amber-200 hover:file:bg-zinc-700 cursor-pointer"
                  />
                  <span className="text-[10px] text-zinc-500 font-mono">PNG / JPG</span>
                </div>
              </div>

              {/* Scent Family & Volume */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Scent Family Description
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Warm Amber & Sweet Spice"
                    value={productForm.scentFamily || ''}
                    onChange={(e) => setProductForm({ ...productForm, scentFamily: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Volume</label>
                  <input
                    type="text"
                    placeholder="100ml / 3.4 FL. OZ."
                    value={productForm.volume || ''}
                    onChange={(e) => setProductForm({ ...productForm, volume: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              {/* Notes Pyramid */}
              <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-2.5">
                <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">
                  Olfactory Pyramid
                </span>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-0.5">Top Notes</label>
                  <input
                    type="text"
                    placeholder="Sicilian Bergamot, Pink Peppercorn, Cardamom"
                    value={productForm.notes?.top || ''}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        notes: {
                          top: e.target.value,
                          heart: productForm.notes?.heart || '',
                          base: productForm.notes?.base || ''
                        }
                      })
                    }
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-0.5">Heart Notes</label>
                  <input
                    type="text"
                    placeholder="Golden Amber Resin, Turkish Rose, Labdanum"
                    value={productForm.notes?.heart || ''}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        notes: {
                          top: productForm.notes?.top || '',
                          heart: e.target.value,
                          base: productForm.notes?.base || ''
                        }
                      })
                    }
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-0.5">Base Notes</label>
                  <input
                    type="text"
                    placeholder="Madagascar Vanilla, Aged Sandalwood, Tonka Bean"
                    value={productForm.notes?.base || ''}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        notes: {
                          top: productForm.notes?.top || '',
                          heart: productForm.notes?.heart || '',
                          base: e.target.value
                        }
                      })
                    }
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Poetic Story & Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Describe the mood, evolution, and distinction of this fragrance..."
                  value={productForm.description || ''}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={!!productForm.isBestSeller}
                    onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                    className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-[#d4af37] focus:ring-0 cursor-pointer"
                  />
                  <span>Mark as Best Seller</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={!!productForm.isNew}
                    onChange={(e) => setProductForm({ ...productForm, isNew: e.target.checked })}
                    className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-[#d4af37] focus:ring-0 cursor-pointer"
                  />
                  <span>Mark as New Launch</span>
                </label>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-zinc-800 flex items-center justify-between gap-3">
                {editingProduct ? (
                  <button
                    type="button"
                    onClick={() => {
                      setProductToDelete(editingProduct);
                      setIsEditorOpen(false);
                    }}
                    className="px-3 py-2 bg-rose-950/60 hover:bg-rose-900 border border-rose-700/50 text-rose-300 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Fragrance</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(false)}
                    className="px-4 py-2 border border-zinc-700 text-zinc-300 hover:text-white text-xs rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-lg shadow-md transition-colors"
                  >
                    {editingProduct ? 'Save Fragrance Updates' : 'Publish Fragrance to Catalog'}
                  </button>
                </div>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* 1. In-App Delete Fragrance Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-[#161619] border border-rose-500/40 rounded-2xl p-6 text-center shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-rose-950 border border-rose-600/50 flex items-center justify-center mx-auto mb-3 text-rose-400">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="font-serif text-lg font-bold text-white mb-1">
              Delete Fragrance Flacon?
            </h3>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Are you sure you want to permanently delete this perfume from the public catalog and customer carts?
            </p>

            <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center gap-3 text-left mb-5">
              <img
                src={productToDelete.image}
                alt={productToDelete.name}
                referrerPolicy="no-referrer"
                className="w-12 h-12 object-cover rounded-lg bg-zinc-950 border border-zinc-800 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{productToDelete.name}</p>
                <p className="text-[11px] text-amber-400 font-mono">
                  {formatPKR(productToDelete.price)} · {productToDelete.volume}
                </p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
                  {productToDelete.category}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-semibold rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(productToDelete.id);
                  setProductToDelete(null);
                }}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. In-App Delete Coupon Confirmation Modal */}
      {couponToDelete && (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-sm bg-[#161619] border border-rose-500/40 rounded-2xl p-6 text-center shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="w-10 h-10 rounded-full bg-rose-950 border border-rose-600/50 flex items-center justify-center mx-auto mb-3 text-rose-400">
              <Trash2 className="w-5 h-5" />
            </div>

            <h3 className="font-serif text-base font-bold text-white mb-1">
              Delete Discount Voucher?
            </h3>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Remove voucher code <strong className="text-white font-mono">{couponToDelete.code}</strong> ({couponToDelete.discountPercent}% OFF) from active promotions?
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCouponToDelete(null)}
                className="flex-1 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-semibold rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCoupon(couponToDelete.code);
                  setCouponToDelete(null);
                }}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-lg transition-colors"
              >
                Delete Voucher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. In-App Reset Catalog Confirmation Modal */}
      {showResetCatalogConfirm && (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-[#161619] border border-amber-500/40 rounded-2xl p-6 text-center shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-amber-950 border border-amber-600/50 flex items-center justify-center mx-auto mb-3 text-[#d4af37]">
              <RefreshCw className="w-6 h-6" />
            </div>

            <h3 className="font-serif text-lg font-bold text-white mb-1">
              Reset Catalog to Factory Presets?
            </h3>
            <p className="text-xs text-zinc-400 mb-5 leading-relaxed">
              This will restore all default perfume formulas, prices, descriptions, and starter coupon vouchers. Any bespoke modifications will be reset.
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowResetCatalogConfirm(false)}
                className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-semibold rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetCatalog();
                  setShowResetCatalogConfirm(false);
                }}
                className="flex-1 py-2.5 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 text-xs font-bold uppercase tracking-wider rounded-lg shadow-lg transition-colors"
              >
                Reset Catalog
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. In-App Reset Settings Confirmation Modal */}
      {showResetSettingsConfirm && (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-[#161619] border border-amber-500/40 rounded-2xl p-6 text-center shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-full bg-amber-950 border border-amber-600/50 flex items-center justify-center mx-auto mb-3 text-[#d4af37]">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="font-serif text-lg font-bold text-white mb-1">
              Restore Default Settings?
            </h3>
            <p className="text-xs text-zinc-400 mb-5 leading-relaxed">
              This will reset the WhatsApp number, concierge email, physical addresses, brand copy, and banking credentials back to standard presets.
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowResetSettingsConfirm(false)}
                className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-semibold rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetStoreSettings();
                  setShowResetSettingsConfirm(false);
                }}
                className="flex-1 py-2.5 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 text-xs font-bold uppercase tracking-wider rounded-lg shadow-lg transition-colors"
              >
                Restore Defaults
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
