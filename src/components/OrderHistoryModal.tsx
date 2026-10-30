import React, { useState } from 'react';
import { X, Package, Mail, AlertTriangle, CheckCircle, Ban, Clock, Truck, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { formatPKR } from '../utils/cartCalculations';

export const OrderHistoryModal: React.FC = () => {
  const { isOrderHistoryOpen, closeOrderHistory, userOrders, openEmailPreview, cancelOrderAndReversePoints } = useAuth();
  const { triggerToast } = useShop();

  const [orderToCancel, setOrderToCancel] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOrderHistoryOpen) return null;

  const handleConfirmCancel = async (orderId: string) => {
    setIsProcessing(true);
    try {
      const res = await cancelOrderAndReversePoints(orderId);
      if (res.success) {
        triggerToast(`Order ${orderId} has been cancelled and points adjusted`, 'success');
        setOrderToCancel(null);
      } else {
        triggerToast(res.message || 'Failed to cancel order', 'warning');
      }
    } catch {
      triggerToast('An error occurred while cancelling order', 'warning');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-blue-500/10 text-blue-300 border border-blue-500/30">
            <CheckCircle className="w-3 h-3" />
            <span>Confirmed</span>
          </span>
        );
      case 'dispatched':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-purple-500/10 text-purple-300 border border-purple-500/30">
            <Truck className="w-3 h-3" />
            <span>Dispatched</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
            <CheckCircle className="w-3 h-3" />
            <span>Delivered</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <Ban className="w-3 h-3" />
            <span>Cancelled</span>
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-amber-500/10 text-amber-300 border border-amber-500/30">
            <Clock className="w-3 h-3" />
            <span>Pending Verification</span>
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#141416] border border-zinc-800 rounded-2xl shadow-2xl p-5 sm:p-6 my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#d4af37]" />
            <h2 className="font-serif text-xl font-bold text-white">
              My Orders & Dispatches ({userOrders.length})
            </h2>
          </div>
          <button
            onClick={closeOrderHistory}
            aria-label="Close order history"
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {userOrders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
              <p className="font-serif text-lg text-white">No previous orders found</p>
              <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">
                Orders placed using your account will be archived here with access to email confirmations and tracking.
              </p>
            </div>
          ) : (
            userOrders.map((order) => {
              const status = order.status || 'pending';
              const isCancellable = status === 'pending' || status === 'confirmed';

              return (
                <div
                  key={order.orderId}
                  className={`p-4 rounded-xl border transition-colors space-y-2.5 text-xs ${
                    status === 'cancelled'
                      ? 'bg-zinc-950/50 border-zinc-800/60 opacity-80'
                      : 'bg-zinc-950 border-zinc-800'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-300 text-sm">
                        {order.orderId}
                      </span>
                      {getStatusBadge(status)}
                    </div>
                    <span className="text-[11px] text-zinc-400 font-mono">
                      {new Date(order.timestamp).toLocaleString('en-PK', {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      })}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-2 border-t border-zinc-900">
                    <div className="text-zinc-300 space-y-1">
                      <p className="font-semibold text-white">
                        {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        Destination: {order.city} · Method: <span className="uppercase text-emerald-400 font-mono">{order.paymentMethod}</span>
                      </p>
                      {/* Loyalty Points info on Order */}
                      <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                        {order.loyaltyPointsEarned ? (
                          <span className={status === 'cancelled' ? 'line-through text-zinc-500' : 'text-amber-300'}>
                            +{order.loyaltyPointsEarned} pts earned {status === 'pending' ? '(pending)' : ''}
                          </span>
                        ) : null}
                        {order.loyaltyPointsRedeemed ? (
                          <span className={status === 'cancelled' ? 'text-emerald-400' : 'text-rose-400'}>
                            {status === 'cancelled' ? 'Points refunded' : `-${order.loyaltyPointsRedeemed} pts applied`}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="sm:text-right shrink-0 w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-amber-300 block">
                        {formatPKR(order.totals.finalTotal)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEmailPreview(order)}
                          className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] rounded flex items-center gap-1 transition-colors"
                        >
                          <Mail className="w-3 h-3 text-[#d4af37]" />
                          <span>Invoice</span>
                        </button>

                        {isCancellable && (
                          <button
                            onClick={() => setOrderToCancel(order.orderId)}
                            className="px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/60 text-rose-300 text-[11px] rounded transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Inline Cancellation Confirmation Dialog */}
                  {orderToCancel === order.orderId && (
                    <div className="mt-3 p-3.5 bg-rose-950/40 border border-rose-700/60 rounded-xl space-y-2 animate-in fade-in duration-150">
                      <div className="flex items-start gap-2 text-rose-200">
                        <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-xs">Confirm Order Cancellation</p>
                          <p className="text-[11px] text-zinc-300 mt-0.5 leading-relaxed">
                            Are you sure you want to cancel order <strong className="font-mono text-white">{order.orderId}</strong>?
                            {order.loyaltyPointsEarned ? ` Any pending loyalty points (+${order.loyaltyPointsEarned} pts) will be revoked.` : ''}
                            {order.loyaltyPointsRedeemed ? ` Your ${order.loyaltyPointsRedeemed} redeemed points will be refunded to your balance.` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setOrderToCancel(null)}
                          disabled={isProcessing}
                          className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs rounded transition-colors"
                        >
                          Keep Order
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmCancel(order.orderId)}
                          disabled={isProcessing}
                          className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded transition-colors flex items-center gap-1"
                        >
                          {isProcessing ? 'Cancelling...' : 'Confirm Cancellation'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-zinc-800 shrink-0 text-right">
          <button
            onClick={closeOrderHistory}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold uppercase tracking-wider rounded-lg"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
