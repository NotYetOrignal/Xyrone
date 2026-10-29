import React from 'react';
import { X, Package, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatPKR } from '../utils/cartCalculations';

export const OrderHistoryModal: React.FC = () => {
  const { isOrderHistoryOpen, closeOrderHistory, userOrders, user, openEmailPreview } = useAuth();

  if (!isOrderHistoryOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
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
            userOrders.map((order) => (
              <div
                key={order.orderId}
                className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-amber-300 text-sm">
                    {order.orderId}
                  </span>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    {new Date(order.timestamp).toLocaleDateString('en-PK')}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-1 border-t border-zinc-900">
                  <div className="text-zinc-300">
                    <p className="font-semibold text-white">
                      {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Destination: {order.city} · Method: <span className="uppercase text-emerald-400">{order.paymentMethod}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-sm font-bold text-amber-300 block">
                      {formatPKR(order.totals.finalTotal)}
                    </span>
                    <button
                      onClick={() => openEmailPreview(order)}
                      className="mt-1.5 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] rounded flex items-center gap-1 transition-colors"
                    >
                      <Mail className="w-3 h-3 text-[#d4af37]" />
                      <span>View Invoice</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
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
