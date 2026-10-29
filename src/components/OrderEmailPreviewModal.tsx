import React from 'react';
import { X, Mail, CheckCircle2, ShieldCheck, Printer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatPKR } from '../utils/cartCalculations';

export const OrderEmailPreviewModal: React.FC = () => {
  const { selectedEmailPreviewOrder, closeEmailPreview } = useAuth();

  if (!selectedEmailPreviewOrder) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-2xl bg-[#141416] border border-amber-500/40 rounded-2xl shadow-2xl p-4 sm:p-6 my-auto max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-[#d4af37]" />
            <h2 className="font-serif text-lg font-bold text-white">
              Official Email Confirmation & Invoice Dispatch
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
              title="Print invoice"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={closeEmailPreview}
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Email Body Simulation */}
        <div className="flex-1 overflow-y-auto my-3 bg-[#0c0c0e] border border-zinc-800 rounded-xl p-5 text-xs text-zinc-300 font-sans space-y-4">
          
          <div className="pb-3 border-b border-zinc-800 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-zinc-500">From: <strong className="text-zinc-300">concierge@xyrone.pk</strong></p>
              <p className="text-[11px] text-zinc-500">To: <strong className="text-zinc-300">{selectedEmailPreviewOrder.email}</strong></p>
              <p className="text-[11px] text-zinc-500 font-mono mt-0.5">Subject: Order Confirmation #{selectedEmailPreviewOrder.orderId} - Xyrone Haute Parfumerie</p>
            </div>
            <div className="text-right">
              <span className="font-serif text-lg font-bold tracking-[0.2em] text-white uppercase block">
                Xyrone
              </span>
              <span className="text-[10px] text-amber-400 font-mono">Haute Parfumerie</span>
            </div>
          </div>

          <div>
            <h3 className="font-serif text-base font-bold text-white mb-1">
              Dear {selectedEmailPreviewOrder.fullName},
            </h3>
            <p className="text-zinc-400 leading-relaxed">
              Thank you for commissioning Xyrone. Your order reference <strong className="text-amber-300 font-mono">{selectedEmailPreviewOrder.orderId}</strong> is confirmed and being prepared at our master laboratory.
            </p>
          </div>

          {/* Items breakdown */}
          <div className="bg-zinc-950 rounded-lg p-3.5 border border-zinc-800 space-y-2">
            <div className="flex justify-between font-mono text-[10px] text-zinc-500 uppercase tracking-wider pb-1 border-b border-zinc-800">
              <span>Item Description</span>
              <span>Total</span>
            </div>
            {selectedEmailPreviewOrder.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center py-1">
                <div>
                  <p className="font-semibold text-white">{item.name}</p>
                  <p className="text-[10px] text-zinc-400 font-mono">{item.quantity}x {item.volume}</p>
                </div>
                <span className="font-mono text-amber-300 font-semibold">{formatPKR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          {/* Pricing Summary */}
          <div className="space-y-1.5 pt-2 border-t border-zinc-800 text-right">
            <p className="text-zinc-400">Subtotal: <span className="font-mono text-white">{formatPKR(selectedEmailPreviewOrder.totals.subtotal)}</span></p>
            {selectedEmailPreviewOrder.totals.discountAmount > 0 && (
              <p className="text-emerald-400">Discount ({selectedEmailPreviewOrder.totals.discountPercent}%): <span className="font-mono">-{formatPKR(selectedEmailPreviewOrder.totals.discountAmount)}</span></p>
            )}
            <p className="text-zinc-400">Shipping: <span className="font-mono text-white">{selectedEmailPreviewOrder.totals.shippingFee === 0 ? 'FREE' : formatPKR(selectedEmailPreviewOrder.totals.shippingFee)}</span></p>
            <p className="text-sm font-bold text-white pt-1 border-t border-zinc-800">Grand Total: <span className="font-mono text-amber-300">{formatPKR(selectedEmailPreviewOrder.totals.finalTotal)}</span></p>
          </div>

          {/* Shipping Address & Method */}
          <div className="p-3 bg-zinc-900/50 rounded-lg border border-zinc-800 text-[11px] space-y-1">
            <p><strong className="text-zinc-200">Delivery Address:</strong> {selectedEmailPreviewOrder.address}, {selectedEmailPreviewOrder.city}, Pakistan</p>
            <p><strong className="text-zinc-200">Contact Phone:</strong> {selectedEmailPreviewOrder.phone}</p>
            <p><strong className="text-zinc-200">Payment Protocol:</strong> <span className="text-emerald-400 uppercase font-mono">{selectedEmailPreviewOrder.paymentMethod}</span></p>
          </div>

          <div className="text-[11px] text-zinc-500 pt-2 border-t border-zinc-800 text-center">
            <p>Every bottle is formulated with a 35% extrait concentration and sealed with an individual wax insignia.</p>
            <p className="mt-1">For live tracking concierge: WhatsApp +92 300 1234567 | concierge@xyrone.pk</p>
          </div>

        </div>

        {/* Footer Close */}
        <div className="pt-2 shrink-0 flex justify-end">
          <button
            onClick={closeEmailPreview}
            className="px-4 py-2 bg-[#d4af37] text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-lg"
          >
            Close Invoice
          </button>
        </div>

      </div>
    </div>
  );
};
