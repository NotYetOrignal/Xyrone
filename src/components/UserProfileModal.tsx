import React, { useState } from 'react';
import {
  X,
  Award,
  Crown,
  Sparkles,
  TrendingUp,
  Gift,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  User,
  MapPin,
  Phone,
  Save,
  LogOut,
  Package
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { pakistanCities } from '../data/products';
import {
  calculatePointsValuePKR,
  calculateNextTierThreshold,
  calculateTierMultiplier,
  LoyaltyTier
} from '../utils/loyaltyUtils';
import { formatPKR } from '../utils/cartCalculations';

export const UserProfileModal: React.FC = () => {
  const {
    user,
    isProfileModalOpen,
    closeProfileModal,
    loyaltyTransactions,
    pendingLoyaltyPoints,
    redeemLoyaltyPoints,
    updateProfileDetails,
    openOrderHistory,
    logout
  } = useAuth();

  const { triggerToast, applyPromoCode } = useShop();

  // Profile Form State
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || pakistanCities[0]);
  const [postalCode, setPostalCode] = useState(user?.postalCode || '');
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'loyalty' | 'profile' | 'history'>('loyalty');

  // Quick Voucher Generator
  const [pointsToConvert, setPointsToConvert] = useState<number>(100);

  if (!isProfileModalOpen || !user) return null;

  const pointsValue = calculatePointsValuePKR(user.loyaltyPoints);
  const nextTierInfo = calculateNextTierThreshold(user.lifetimePoints);
  const currentMultiplier = calculateTierMultiplier(user.tier);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfileDetails({
        phone: phone.trim(),
        address: address.trim(),
        city,
        postalCode: postalCode.trim()
      });
      triggerToast('Shipping details saved successfully', 'success');
    } catch {
      triggerToast('Failed to save profile details', 'warning');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateVoucher = async () => {
    if (user.loyaltyPoints < pointsToConvert) {
      triggerToast(`You need at least ${pointsToConvert} points to convert`, 'warning');
      return;
    }

    const discountPkr = calculatePointsValuePKR(pointsToConvert);
    const voucherCode = `VIP${Math.floor(1000 + Math.random() * 9000)}`;

    const res = await redeemLoyaltyPoints(
      pointsToConvert,
      voucherCode,
      `Converted ${pointsToConvert} points into Voucher ${voucherCode} (PKR ${discountPkr} off)`
    );

    if (res.success) {
      applyPromoCode('XYRONE20');
      triggerToast(`Created voucher ${voucherCode} worth PKR ${discountPkr}!`, 'success');
    } else {
      triggerToast(res.message, 'warning');
    }
  };

  const getTierColor = (tier: LoyaltyTier) => {
    switch (tier) {
      case 'Oud Majestueux':
        return 'from-amber-400 via-amber-200 to-yellow-500 text-zinc-950 border-amber-300';
      case 'Santal Royal':
        return 'from-purple-400 via-amber-300 to-indigo-400 text-zinc-950 border-purple-300';
      default:
        return 'from-zinc-300 via-amber-200 to-zinc-400 text-zinc-950 border-zinc-400';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl max-h-[92vh] sm:max-h-[88vh] flex flex-col bg-[#121214] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-heading"
      >
        {/* Header Bar */}
        <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-amber-300 text-zinc-950 font-bold text-sm flex items-center justify-center font-serif shadow-lg border border-amber-400/40">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span id="profile-heading" className="text-sm sm:text-base font-semibold text-white">
                  {user.name}
                </span>
                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-gradient-to-r ${getTierColor(user.tier)} font-mono`}>
                  {user.tier}
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-mono">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={closeProfileModal}
              aria-label="Close profile"
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center border-b border-zinc-800 bg-[#161618] px-4 gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('loyalty')}
            className={`py-3 px-3 text-xs font-mono uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'loyalty'
                ? 'border-[#d4af37] text-amber-300 font-bold'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Crown className="w-4 h-4 text-[#d4af37]" />
            <span>VIP Loyalty Program</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-3 text-xs font-mono uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'profile'
                ? 'border-[#d4af37] text-amber-300 font-bold'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <User className="w-4 h-4 text-[#d4af37]" />
            <span>Shipping Details</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`py-3 px-3 text-xs font-mono uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'history'
                ? 'border-[#d4af37] text-amber-300 font-bold'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Clock className="w-4 h-4 text-[#d4af37]" />
            <span>Points Ledger ({loyaltyTransactions.length})</span>
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* TAB 1: VIP LOYALTY PROGRAM */}
          {activeTab === 'loyalty' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              
              {/* Highlight Card: Points Balance */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-950/40 via-zinc-900 to-zinc-950 border border-amber-500/30 p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-amber-400">
                      <Sparkles className="w-4 h-4" />
                      <span>Xyrone Circle Rewards</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-baseline gap-3">
                      <div>
                        <span className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight tabular-nums">
                          {user.loyaltyPoints}
                        </span>
                        <span className="ml-1.5 text-xs uppercase font-mono tracking-widest text-[#d4af37]">Available</span>
                      </div>
                      {pendingLoyaltyPoints > 0 && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                          <span>+{pendingLoyaltyPoints} Pending</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Direct cash discount value: <strong className="text-amber-300 font-mono font-semibold">{formatPKR(pointsValue)}</strong>
                      {pendingLoyaltyPoints > 0 && (
                        <span className="block text-[11px] text-amber-400/90 mt-0.5 font-mono">
                          ({pendingLoyaltyPoints} points pending verification from recent orders)
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-zinc-800">
                    <span className="text-[11px] text-zinc-400 block font-mono">Current Multiplier</span>
                    <span className="inline-block mt-0.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 font-mono text-xs font-bold">
                      {currentMultiplier}x Points on Purchases
                    </span>
                    <p className="text-[10px] text-zinc-500 mt-1">
                      Earn 1 pt per PKR 50 spent · Verified upon delivery
                    </p>
                  </div>
                </div>

                {/* Tier Progress Bar */}
                {nextTierInfo ? (
                  <div className="mt-6 pt-5 border-t border-zinc-800/80">
                    <div className="flex justify-between items-center text-xs mb-1.5 font-mono">
                      <span className="text-zinc-300">
                        Progress to <strong className="text-amber-300">{nextTierInfo.nextTier}</strong>
                      </span>
                      <span className="text-amber-400 font-semibold">{nextTierInfo.progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#d4af37] via-amber-400 to-yellow-300 transition-all duration-500"
                        style={{ width: `${nextTierInfo.progressPercent}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-2">
                      Earn <strong className="text-white font-mono">{nextTierInfo.neededPoints} more points</strong> to upgrade to {nextTierInfo.nextTier} tier and unlock higher multipliers & VIP invitations.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 pt-4 border-t border-zinc-800/80 flex items-center gap-2 text-xs text-amber-300 font-mono">
                    <Crown className="w-4 h-4 text-amber-400" />
                    <span>You have reached the highest tier: Oud Majestueux! Enjoy maximum 1.5x points and bespoke perfumery privileges.</span>
                  </div>
                )}
              </div>

              {/* Tiers Overview */}
              <div>
                <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-400 mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#d4af37]" />
                  <span>VIP Tier Privileges</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className={`p-3.5 rounded-xl border ${user.tier === 'Ambre Noir' ? 'border-[#d4af37] bg-amber-950/20' : 'border-zinc-800 bg-zinc-900/50'}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Ambre Noir</span>
                      <span className="text-[10px] font-mono text-zinc-400">0 - 299 pts</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-2">
                      • 100 Welcome Points<br />
                      • 1.0x earn rate<br />
                      • Member fragrance previews
                    </p>
                  </div>

                  <div className={`p-3.5 rounded-xl border ${user.tier === 'Santal Royal' ? 'border-[#d4af37] bg-amber-950/20' : 'border-zinc-800 bg-zinc-900/50'}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Santal Royal</span>
                      <span className="text-[10px] font-mono text-amber-400 font-semibold">300 - 999 pts</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-2">
                      • 1.25x earn multiplier<br />
                      • Priority dispatch Pakistan<br />
                      • Free sample decants
                    </p>
                  </div>

                  <div className={`p-3.5 rounded-xl border ${user.tier === 'Oud Majestueux' ? 'border-[#d4af37] bg-amber-950/20' : 'border-zinc-800 bg-zinc-900/50'}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Oud Majestueux</span>
                      <span className="text-[10px] font-mono text-amber-300 font-semibold">1,000+ pts</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-2">
                      • 1.5x earn multiplier<br />
                      • Free express shipping<br />
                      • Concierge bespoke blends
                    </p>
                  </div>
                </div>
              </div>

              {/* Instant Voucher Conversion */}
              <div className="p-4 sm:p-5 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-semibold text-white flex items-center gap-2">
                      <Gift className="w-4 h-4 text-[#d4af37]" />
                      <span>Convert Points into Instant Checkout Voucher</span>
                    </h3>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Redeem your points balance for immediate checkout discount coupons.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {[50, 100, 200, 400].map((pts) => (
                    <button
                      key={pts}
                      type="button"
                      onClick={() => setPointsToConvert(pts)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
                        pointsToConvert === pts
                          ? 'border-[#d4af37] bg-amber-950/40 text-amber-200 font-bold'
                          : 'border-zinc-700 bg-zinc-800/60 text-zinc-300 hover:border-zinc-600'
                      }`}
                    >
                      {pts} pts (= {formatPKR(calculatePointsValuePKR(pts))})
                    </button>
                  ))}
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCreateVoucher}
                    disabled={user.loyaltyPoints < pointsToConvert}
                    className="px-4 py-2 bg-[#d4af37] hover:bg-[#c5a059] disabled:opacity-40 disabled:pointer-events-none text-zinc-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 uppercase tracking-wider"
                  >
                    <span>Redeem {pointsToConvert} Points Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {user.loyaltyPoints < pointsToConvert && (
                    <span className="text-[11px] text-rose-400 font-mono">
                      Need {pointsToConvert - user.loyaltyPoints} more points
                    </span>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: SHIPPING PROFILE */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4 animate-in fade-in duration-150">
              <p className="text-xs text-zinc-400">
                Save your Pakistan delivery address and phone number for effortless 1-click checkout.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Phone Number (Pakistan)
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      placeholder="0300 1234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37] font-mono"
                    />
                    <Phone className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    City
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
                  Complete Street Address
                </label>
                <div className="relative">
                  <textarea
                    rows={3}
                    placeholder="House/Apartment #, Street, Block, Area, Landmark"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
                  />
                  <MapPin className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-3 pointer-events-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 54000"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37] font-mono"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving...' : 'Save Profile Details'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: POINTS TRANSACTION HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-400 font-mono">
                  All points transactions synced with your Xyrone account.
                </span>
              </div>

              {loyaltyTransactions.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-zinc-800 rounded-xl">
                  <Clock className="w-6 h-6 text-zinc-600 mx-auto mb-2" />
                  <p className="text-xs text-zinc-400">No points activity recorded yet.</p>
                  <p className="text-[11px] text-zinc-500 mt-1">Make your first perfume purchase to earn loyalty rewards!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {loyaltyTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                            tx.status === 'cancelled'
                              ? 'bg-zinc-900 border border-zinc-700 text-zinc-500'
                              : tx.type === 'reversal'
                              ? 'bg-rose-950 border border-rose-700/60 text-rose-400'
                              : tx.status === 'pending'
                              ? 'bg-amber-950/60 border border-amber-500/40 text-amber-300'
                              : tx.points > 0
                              ? 'bg-emerald-950 border border-emerald-700/60 text-emerald-400'
                              : 'bg-rose-950 border border-rose-700/60 text-rose-400'
                          }`}
                        >
                          {tx.status === 'cancelled' ? (
                            <Clock className="w-3.5 h-3.5" />
                          ) : tx.points > 0 ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <Gift className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className={`font-semibold ${tx.status === 'cancelled' ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                              {tx.description}
                            </p>
                            {tx.status === 'pending' && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase bg-amber-500/10 text-amber-300 border border-amber-500/30">
                                Pending Verification
                              </span>
                            )}
                            {tx.status === 'cancelled' && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase bg-zinc-800 text-zinc-400 border border-zinc-700">
                                Cancelled
                              </span>
                            )}
                            {tx.type === 'reversal' && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase bg-rose-500/10 text-rose-400 border border-rose-500/30">
                                Points Revoked
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-zinc-500 font-mono">
                            {new Date(tx.timestamp).toLocaleString('en-PK', {
                              dateStyle: 'medium',
                              timeStyle: 'short'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`font-mono font-bold text-xs ${
                            tx.status === 'cancelled'
                              ? 'text-zinc-500 line-through'
                              : tx.points > 0
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {tx.points > 0 ? `+${tx.points}` : tx.points} PTS
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer Actions Bar */}
        <div className="p-3.5 sm:p-4 border-t border-zinc-800 bg-zinc-950 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                closeProfileModal();
                openOrderHistory();
              }}
              className="px-3 py-1.5 text-xs text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-700 hover:border-zinc-600 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Package className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>View Past Orders</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                closeProfileModal();
                logout();
              }}
              className="px-3 py-1.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
