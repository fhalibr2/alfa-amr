import React, { useEffect, useState, useRef } from 'react';
import { Product } from '../types';
import { MedicineBoxSvg } from './MedicineBoxSvg';
import { ShoppingBag, ArrowRight, X, CheckCircle2 } from 'lucide-react';

export interface CartToastData {
  id: string | number;
  product: Product;
  quantityAdded: number;
  totalItemQuantity: number;
  totalCartItems: number;
  cartSubtotal: number;
  actionType: 'add' | 'increment' | 'decrement';
}

interface CartFloatingToastProps {
  data: CartToastData | null;
  onOpenCart: () => void;
  onDismiss: () => void;
}

export const CartFloatingToast: React.FC<CartFloatingToastProps> = ({
  data,
  onOpenCart,
  onDismiss,
}) => {
  const [progress, setProgress] = useState(100);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  const toastId = data?.id;

  useEffect(() => {
    if (!toastId) {
      setProgress(100);
      return;
    }

    setProgress(100);
    const duration = 3800; // 3.8s display
    const startTime = Date.now();

    // Visual countdown progress bar
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(pct);
    }, 40);

    // Asynchronous dismiss timeout safely executed outside of any React render/updater callback
    const dismissTimer = setTimeout(() => {
      onDismissRef.current();
    }, duration);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(dismissTimer);
    };
  }, [toastId]);

  if (!data) return null;

  const { product, quantityAdded, totalItemQuantity, totalCartItems, cartSubtotal, actionType } = data;

  return (
    <div
      id="cart-floating-toast-container"
      className="fixed bottom-20 sm:bottom-6 right-4 left-4 sm:left-auto sm:right-6 sm:w-96 z-50 animate-slideUp pointer-events-auto select-none"
    >
      <div className="relative bg-slate-900/95 backdrop-blur-md text-white rounded-2xl p-3 sm:p-3.5 shadow-2xl border border-slate-700/80 overflow-hidden ring-1 ring-white/10">
        {/* Progress bar countdown */}
        <div
          className="absolute top-0 left-0 h-0.5 bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-75"
          style={{ width: `${progress}%` }}
        />

        <div className="flex items-center gap-3">
          {/* Thumbnail */}
          <div className="w-12 h-12 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center overflow-hidden border border-slate-600 shadow-inner relative">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <MedicineBoxSvg
                prescriptionType={product.prescriptionType}
                isGeneric={product.isGeneric}
                name={product.name}
                dosage={product.dosage}
                category={product.category}
              />
            )}
            <span className="absolute -bottom-1 -right-1 bg-rose-600 text-white font-mono font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow-xs border border-slate-900">
              {totalItemQuantity}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 pr-1">
            <div className="flex items-center gap-1 text-[11px] font-bold text-rose-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                {actionType === 'add'
                  ? quantityAdded > 1
                    ? `+${quantityAdded} adicionados!`
                    : 'Adicionado ao carrinho!'
                  : actionType === 'increment'
                  ? `Quantidade: ${totalItemQuantity} un`
                  : `Atualizado: ${totalItemQuantity} un`}
              </span>
            </div>

            <h4 className="font-bold text-xs sm:text-sm text-slate-100 truncate leading-snug">
              {product.name}
            </h4>

            <div className="flex items-center gap-2 text-[11px] text-slate-300 font-mono mt-0.5">
              <span className="font-extrabold text-rose-400">
                R$ {(product.price * totalItemQuantity).toFixed(2).replace('.', ',')}
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-[10px] text-slate-400 font-sans">
                Total do carrinho: R$ {cartSubtotal.toFixed(2).replace('.', ',')}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <button
              onClick={onDismiss}
              className="text-slate-400 hover:text-slate-200 p-0.5 rounded-full hover:bg-white/10 transition"
              title="Fechar notificação"
              aria-label="Fechar"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                onDismiss();
                onOpenCart();
              }}
              className="bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-extrabold text-xs px-2.5 py-1.5 rounded-xl shadow-md shadow-rose-600/30 flex items-center gap-1 transition cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Ver ({totalCartItems})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
