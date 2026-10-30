import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Banknote,
  Building2,
  Smartphone,
  ArrowRight,
  Mail,
  User,
  LogIn,
  Crown,
  Sparkles
} from 'lucide-react';
import { useShop, CompletedOrder } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { pakistanCities } from '../data/products';
import {
  formatPKR,
  validatePakistaniPhone,
  generateOrderId
} from '../utils/cartCalculations';
import { validateEmail } from '../utils/authUtils';
import { sendOrderConfirmationEmail } from '../utils/emailService';
import {
  calculatePointsEarned,
  calculatePointsValuePKR,
  calculateMaxRedeemablePoints
} from '../utils/loyaltyUtils';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    closeCheckout,
    cart,
    cartTotals,
    completeOrder,
    storeSettings,
    triggerToast
  } = useShop();

  const {
    user,
    isAuthenticated,
    openAuthModal,
    addOrderToHistory,
    redeemLoyaltyPoints,
    awardLoyaltyPoints
  } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(pakistanCities[0]);
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_transfer' | 'easypaisa_jazzcash'>('cod');
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const userPoints = user?.loyaltyPoints || 0;
  const maxRedeemablePoints = calculateMaxRedeemablePoints(userPoints, cartTotals.subtotal);
  const loyaltyDiscount = useLoyaltyPoints && maxRedeemablePoints > 0 ? calculatePointsValuePKR(maxRedeemablePoints) : 0;
  const payableTotal = Math.max(0, cartTotals.finalTotal - loyaltyDiscount);
  const pointsEarned = calculatePointsEarned(payableTotal, user?.tier || 'Ambre Noir');

  // Auto-fill details if authenticated
  useEffect(() => {
    if (user) {
      if (!fullName) setFullName(user.name);
      if (!email) setEmail(user.email);
      if (user.phone && !phone) setPhone(user.phone);
      if (user.address && !address) setAddress(user.address);
      if (user.city && !city) setCity(user.city);
    }
  }, [user, isCheckoutOpen]);

  if (!isCheckoutOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Please enter your full name';
    }
    if (!email.trim()) {
      newErrors.email = 'Please provide an email for your confirmation receipt';
    } else if (!validateEmail(email.trim())) {
      newErrors.email = 'Please enter a valid email address (e.g. name@example.com)';
    }
    if (!phone.trim()) {
      newErrors.phone = 'Please provide a contact phone number';
    } else if (!validatePakistaniPhone(phone)) {
      newErrors.phone = 'Enter a valid Pakistani mobile number (e.g. 0300 1234567 or +92 300 1234567)';
    }
    if (!address.trim() || address.trim().length < 8) {
      newErrors.address = 'Please provide a complete street & house address for courier delivery';
    }
    if (!city) {
      newErrors.city = 'Please select your destination city';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      triggerToast('Please complete all required fields', 'warning');
      return;
    }

    const orderId = generateOrderId();

    // Process loyalty points redemption if selected
    if (useLoyaltyPoints && maxRedeemablePoints > 0) {
      redeemLoyaltyPoints(
        maxRedeemablePoints,
        orderId,
        `Redeemed ${maxRedeemablePoints} points on Order #${orderId} (-${formatPKR(loyaltyDiscount)})`
      ).catch((err) => console.warn('Loyalty redemption error:', err));
    }

    // Award loyalty points for this purchase
    if (pointsEarned > 0) {
      awardLoyaltyPoints(
        pointsEarned,
        orderId,
        `Points earned on Order #${orderId}`
      ).catch((err) => console.warn('Loyalty award error:', err));
    }

    const orderData: CompletedOrder = {
      orderId,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      city,
      address: address.trim(),
      postalCode: postalCode.trim(),
      paymentMethod,
      status: 'pending',
      loyaltyPointsEarned: pointsEarned,
      loyaltyPointsRedeemed: useLoyaltyPoints ? maxRedeemablePoints : 0,
      notes: notes.trim(),
      items: [...cart],
      totals: {
        ...cartTotals,
        discountAmount: cartTotals.discountAmount + loyaltyDiscount,
        finalTotal: payableTotal
      },
      timestamp: new Date().toISOString()
    };

    addOrderToHistory(orderData);
    completeOrder(orderData);

    // Dispatch real email to customer inbox
    sendOrderConfirmationEmail(orderData).then((res) => {
      if (res.success) {
        if (res.warning) {
          triggerToast(`Order confirmed! Invoice prepared for ${orderData.email}`, 'info');
        } else {
          triggerToast(`Invoice dispatched directly to ${orderData.email}`, 'success');
        }
      } else {
        triggerToast(`Order confirmed! Invoice prepared for ${orderData.email}`, 'info');
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200">
      
      {/* Modal Dialog Box with fixed screen containment */}
      <div
        className="relative w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] flex flex-col bg-[#121212] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-heading"
      >
        {/* Sticky Header */}
        <div className="p-3.5 sm:p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="font-serif text-base sm:text-xl font-bold tracking-wider text-white uppercase">
              Xyrone
            </span>
            <span className="text-zinc-600">|</span>
            <span id="checkout-heading" className="text-xs uppercase tracking-[0.2em] text-[#d4af37] font-mono">
              Secure Pakistan Checkout
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isAuthenticated ? (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-amber-300 hover:text-amber-200 bg-amber-950/40 border border-amber-600/30 rounded-lg hover:bg-amber-900/30 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign in for 1-click details</span>
              </button>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-700/40 rounded-lg font-mono">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Logged in as {user?.name.split(' ')[0]}</span>
              </span>
            )}
            <button
              onClick={closeCheckout}
              aria-label="Close checkout"
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body Container */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800">
          
          {/* Left Form: Shipping & Payment (7 Cols) */}
          <form id="checkout-form" onSubmit={handleSubmit} className="lg:col-span-7 p-4 sm:p-7 space-y-5 pb-8 sm:pb-12">
            
            {/* Quick Login Callout for Guests */}
            {!isAuthenticated && (
              <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-zinc-300">
                  <User className="w-4 h-4 text-[#d4af37]" />
                  <span>Have an account with us?</span>
                </div>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="text-amber-400 hover:text-amber-300 font-semibold underline"
                >
                  Sign in
                </button>
              </div>
            )}

            {/* Section 1: Customer Details */}
            <div>
              <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-amber-400 mb-3 flex items-center gap-2">
                <Truck className="w-4 h-4" />
                <span>1. Shipping & Order Confirmation</span>
              </h2>

              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Tariq Mehmood"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors({ ...errors, fullName: '' });
                      }}
                      className={`w-full bg-zinc-900 border ${
                        errors.fullName ? 'border-rose-500' : 'border-zinc-700'
                      } rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]`}
                    />
                    {errors.fullName && (
                      <p className="text-[11px] text-rose-400 mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Email Address <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        placeholder="you@gmail.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors({ ...errors, email: '' });
                        }}
                        className={`w-full bg-zinc-900 border ${
                          errors.email ? 'border-rose-500' : 'border-zinc-700'
                        } rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]`}
                      />
                      <Mail className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                    {errors.email ? (
                      <p className="text-[11px] text-rose-400 mt-1">{errors.email}</p>
                    ) : (
                      <p className="text-[10px] text-zinc-500 mt-1">Official order confirmation will be sent here</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Phone Number (Pakistan) <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="0300 1234567"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors({ ...errors, phone: '' });
                      }}
                      className={`w-full bg-zinc-900 border ${
                        errors.phone ? 'border-rose-500' : 'border-zinc-700'
                      } rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37] font-mono`}
                    />
                    {errors.phone ? (
                      <p className="text-[11px] text-rose-400 mt-1">{errors.phone}</p>
                    ) : (
                      <p className="text-[10px] text-zinc-500 mt-1">Courier sends tracking SMS to this number</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      City <span className="text-rose-400">*</span>
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4af37]"
                    >
                      {pakistanCities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Complete Street Address <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="House/Apartment #, Street, Block/Sector, Area Landmark"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      if (errors.address) setErrors({ ...errors, address: '' });
                    }}
                    className={`w-full bg-zinc-900 border ${
                      errors.address ? 'border-rose-500' : 'border-zinc-700'
                    } rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]`}
                  />
                  {errors.address && (
                    <p className="text-[11px] text-rose-400 mt-1">{errors.address}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Postal Code (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 54000"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37] font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Special Instructions (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Call before delivery"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Payment Method */}
            <div className="pt-3 border-t border-zinc-800">
              <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-amber-400 mb-3 flex items-center gap-2">
                <Banknote className="w-4 h-4" />
                <span>2. Payment Option</span>
              </h2>

              <div className="space-y-2.5">
                {/* Cash on Delivery (COD) Option */}
                <div
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-[#d4af37] bg-amber-950/20 shadow-md'
                      : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-950/80 border border-emerald-600/50 flex items-center justify-center text-emerald-400 shrink-0">
                        <Banknote className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-semibold text-white">Cash on Delivery (COD)</span>
                          <span className="text-[10px] bg-emerald-950 border border-emerald-700/60 text-emerald-400 px-1.5 py-0.5 rounded font-mono">
                            Recommended
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          Pay cash to courier upon inspecting parcel at your doorstep.
                        </p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      paymentMethod === 'cod' ? 'border-[#d4af37] bg-[#d4af37]' : 'border-zinc-600'
                    }`}>
                      {paymentMethod === 'cod' && <div className="w-1.5 h-1.5 rounded-full bg-zinc-950" />}
                    </div>
                  </div>
                </div>

                {/* Direct Bank Transfer Option */}
                <div
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#d4af37] bg-amber-950/20'
                      : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-950/80 border border-blue-600/50 flex items-center justify-center text-blue-400 shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm font-semibold text-white">Direct Online Bank Transfer</span>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          Meezan Bank & HBL IBAN transfer (receipt verified via WhatsApp).
                        </p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      paymentMethod === 'bank_transfer' ? 'border-[#d4af37] bg-[#d4af37]' : 'border-zinc-600'
                    }`}>
                      {paymentMethod === 'bank_transfer' && <div className="w-1.5 h-1.5 rounded-full bg-zinc-950" />}
                    </div>
                  </div>

                  {paymentMethod === 'bank_transfer' && (
                    <div className="mt-2.5 p-2.5 bg-zinc-950 rounded-lg text-xs font-mono text-zinc-300 space-y-1 border border-zinc-800">
                      <p><strong className="text-amber-400">Bank:</strong> {storeSettings.bankName}</p>
                      <p><strong className="text-amber-400">Account Title:</strong> {storeSettings.bankAccountTitle}</p>
                      <p><strong className="text-amber-400">IBAN:</strong> {storeSettings.bankIban}</p>
                    </div>
                  )}
                </div>

                {/* JazzCash / EasyPaisa Option */}
                <div
                  onClick={() => setPaymentMethod('easypaisa_jazzcash')}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'easypaisa_jazzcash'
                      ? 'border-[#d4af37] bg-amber-950/20'
                      : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-950/80 border border-amber-600/50 flex items-center justify-center text-amber-400 shrink-0">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm font-semibold text-white">JazzCash / EasyPaisa</span>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          Instant mobile wallet transfer to our merchant till.
                        </p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      paymentMethod === 'easypaisa_jazzcash' ? 'border-[#d4af37] bg-[#d4af37]' : 'border-zinc-600'
                    }`}>
                      {paymentMethod === 'easypaisa_jazzcash' && <div className="w-1.5 h-1.5 rounded-full bg-zinc-950" />}
                    </div>
                  </div>

                  {paymentMethod === 'easypaisa_jazzcash' && (
                    <div className="mt-2.5 p-2.5 bg-zinc-950 rounded-lg text-xs font-mono text-zinc-300 space-y-1 border border-zinc-800">
                      <p><strong className="text-amber-400">Wallet Title:</strong> {storeSettings.walletTitle}</p>
                      <p><strong className="text-amber-400">Till / Mobile:</strong> {storeSettings.walletNumber}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Section 3: VIP Loyalty Points Redemption (For Logged in Members) */}
            {isAuthenticated && user && (
              <div className="pt-3 border-t border-zinc-800">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-amber-400 mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Crown className="w-4 h-4" />
                    <span>3. VIP Rewards & Loyalty Points</span>
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    Balance: <strong className="text-amber-300">{userPoints} pts</strong>
                  </span>
                </h2>

                <div className={`p-3.5 rounded-xl border transition-all ${
                  useLoyaltyPoints
                    ? 'border-[#d4af37] bg-amber-950/20'
                    : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700'
                }`}>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useLoyaltyPoints}
                      onChange={(e) => setUseLoyaltyPoints(e.target.checked)}
                      disabled={maxRedeemablePoints <= 0}
                      className="mt-1 w-4 h-4 rounded border-zinc-700 bg-zinc-800 text-[#d4af37] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                    />
                    <div className="flex-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">
                          Redeem Points for Direct Order Discount
                        </span>
                        {maxRedeemablePoints > 0 ? (
                          <span className="font-mono text-emerald-400 font-bold">
                            Save {formatPKR(calculatePointsValuePKR(maxRedeemablePoints))}
                          </span>
                        ) : (
                          <span className="text-[10px] text-zinc-500 font-mono">
                            Need min 50 pts
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-1">
                        {maxRedeemablePoints > 0
                          ? `Apply ${maxRedeemablePoints} points towards this order (2.5 PKR per point, up to 50% order value).`
                          : 'You need at least 50 points to redeem towards an order.'}
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Submit Action */}
            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-[#d4af37] via-[#e2c15c] to-[#c5a059] text-zinc-950 font-bold text-xs uppercase tracking-[0.2em] rounded-xl shadow-xl hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              <span>Place Order ({formatPKR(payableTotal)})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Right Summary Column (5 Cols) */}
          <div className="lg:col-span-5 p-4 sm:p-7 bg-[#0d0d0d] flex flex-col justify-between">
            <div>
              <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-400 mb-3">
                Order Review ({cart.reduce((s, i) => s + i.quantity, 0)} items)
              </h2>

              {/* Items List */}
              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 py-2 border-b border-zinc-800/60">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 object-cover rounded bg-zinc-900 border border-zinc-800 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{item.name}</p>
                      <p className="text-[10px] text-zinc-400 font-mono">
                        Qty: {item.quantity} · {item.volume}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-amber-300 font-mono tabular-nums">
                      {formatPKR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Calculations */}
              <div className="mt-5 pt-3 border-t border-zinc-800 space-y-1.5 text-xs text-zinc-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-zinc-200 tabular-nums">
                    {formatPKR(cartTotals.subtotal)}
                  </span>
                </div>

                {cartTotals.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Voucher Discount ({cartTotals.discountPercent}%)</span>
                    <span className="font-mono tabular-nums">
                      -{formatPKR(cartTotals.discountAmount)}
                    </span>
                  </div>
                )}

                {loyaltyDiscount > 0 && (
                  <div className="flex justify-between text-amber-300">
                    <span className="flex items-center gap-1">
                      <Crown className="w-3 h-3 text-[#d4af37]" />
                      <span>VIP Points Discount ({maxRedeemablePoints} pts)</span>
                    </span>
                    <span className="font-mono tabular-nums font-bold">
                      -{formatPKR(loyaltyDiscount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Delivery ({city})</span>
                  <span className="font-mono tabular-nums">
                    {cartTotals.shippingFee === 0 ? (
                      <span className="text-emerald-400 font-semibold">FREE</span>
                    ) : (
                      formatPKR(cartTotals.shippingFee)
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-base font-bold text-white pt-2.5 border-t border-zinc-800">
                  <span>Total Amount</span>
                  <span className="text-amber-300 font-mono tabular-nums">
                    {formatPKR(payableTotal)}
                  </span>
                </div>
              </div>

              {/* Points Earned Banner */}
              <div className="mt-4 p-2.5 bg-gradient-to-r from-amber-950/40 to-zinc-900 border border-amber-600/30 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-zinc-300">
                  <Sparkles className="w-4 h-4 text-[#d4af37] shrink-0" />
                  <span>You will earn on this order:</span>
                </div>
                <span className="font-mono font-bold text-amber-300">
                  +{pointsEarned} PTS
                </span>
              </div>

              {/* Summary Place Order Action */}
              <button
                type="submit"
                form="checkout-form"
                className="w-full mt-4 py-3.5 bg-gradient-to-r from-[#d4af37] via-[#e2c15c] to-[#c5a059] text-zinc-950 font-bold text-xs uppercase tracking-[0.2em] rounded-xl shadow-xl hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                <span>Place Order ({formatPKR(payableTotal)})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Trust Assurances */}
            <div className="mt-6 pt-3 border-t border-zinc-800/80 space-y-2 text-[11px] text-zinc-400">
              <div className="flex items-center gap-2 text-zinc-300">
                <ShieldCheck className="w-4 h-4 text-[#d4af37]" />
                <span>100% Original Flacons Sealed at Workshop</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Email invoice & WhatsApp tracking dispatched</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
