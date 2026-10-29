import React from 'react';
import { CheckCircle2, MessageCircle, Mail, ArrowRight, X, Package } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { formatPKR } from '../utils/cartCalculations';

export const OrderSuccessModal: React.FC = () => {
  const { isOrderSuccessOpen, closeOrderSuccess, lastOrder, storeSettings } = useShop();
  const { openEmailPreview } = useAuth();

  if (!isOrderSuccessOpen || !lastOrder) return null;

  const cleanWaNumber = storeSettings.whatsappNumber.replace(/[^0-9]/g, '') || '923001234567';
  const notifyText = `Assalam-o-Alaikum! I have placed order *${lastOrder.orderId}* for ${formatPKR(lastOrder.totals.finalTotal)} via ${lastOrder.paymentMethod.toUpperCase()}. Delivery to: ${lastOrder.fullName}, ${lastOrder.city}.`;
  const waUrl = `https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(notifyText)}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-lg bg-[#141416] border border-amber-500/40 rounded-2xl shadow-2xl p-6 sm:p-8 text-center my-auto animate-in zoom-in-95 duration-200">
        
        <button
          onClick={closeOrderSuccess}
          className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-16 h-16 rounded-full bg-emerald-950/80 border border-emerald-600/50 flex items-center justify-center mx-auto mb-4 text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#d4af37]">
          Order Confirmed
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1 mb-2">
          Shukriya, {lastOrder.fullName}!
        </h2>
        <p className="text-xs text-zinc-300 leading-relaxed max-w-sm mx-auto">
          Your order has been recorded at our master atelier. We are hand-packing your bespoke flacons with wax seal presentation.
        </p>

        {/* Order Details Card */}
        <div className="mt-6 p-4 bg-zinc-950 rounded-xl border border-zinc-800 text-left space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-zinc-400">Order Reference:</span>
            <span className="font-mono font-bold text-amber-300">{lastOrder.orderId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Total Due ({lastOrder.paymentMethod.toUpperCase()}):</span>
            <span className="font-mono font-bold text-white">{formatPKR(lastOrder.totals.finalTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Destination:</span>
            <span className="text-zinc-200">{lastOrder.city}, Pakistan</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Confirmation Sent To:</span>
            <span className="font-mono text-zinc-300">{lastOrder.email}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 space-y-2.5">
          <button
            onClick={() => {
              closeOrderSuccess();
              openEmailPreview(lastOrder);
            }}
            className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors border border-zinc-700"
          >
            <Mail className="w-4 h-4 text-amber-400" />
            <span>View Official Email Invoice</span>
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-600/40 text-emerald-300 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            <span>Connect on WhatsApp for Dispatch Tracking</span>
          </a>

          <button
            onClick={closeOrderSuccess}
            className="w-full py-3 bg-[#d4af37] hover:bg-[#c5a059] text-zinc-950 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Continue Exploring Collection</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
