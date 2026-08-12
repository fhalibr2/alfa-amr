import React, { useState } from 'react';
import { Product } from '../types';
import { MedicineBoxSvg } from './MedicineBoxSvg';
import {
  Plus,
  Minus,
  CheckCircle,
  AlertTriangle,
  FileText,
  Lock,
  Sparkles,
  HelpCircle,
  Clock,
  ShoppingBag,
  Check,
} from 'lucide-react';
import { isOfferActive, getOfferStatusDetails } from '../utils/offerUtils';

interface ProductCardProps {
  product: Product;
  quantityInCart?: number;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product, e: React.MouseEvent) => void;
  onUpdateQuantity?: (product: Product, newQty: number, e: React.MouseEvent) => void;
  showStockToCustomer?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  quantityInCart = 0,
  onSelect,
  onAddToCart,
  onUpdateQuantity,
  showStockToCustomer = false,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const referencePrice = product.originalPrice || product.pmcPrice;
  const hasDiscount = !!(referencePrice && referencePrice > product.price);
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / referencePrice!) * 100)
    : 0;
  const savings = hasDiscount ? referencePrice! - product.price : 0;

  const isOutOfStock = product.stock <= 0;
  const isConsultPrice = !product.price || product.price <= 0;
  const isMaxStockReached = quantityInCart >= product.stock;

  const handleDirectAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (isOutOfStock || isConsultPrice) {
      onSelect(product);
      return;
    }
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 900);
    onAddToCart(product, e);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (isMaxStockReached) return;
    if (onUpdateQuantity) {
      onUpdateQuantity(product, quantityInCart + 1, e);
    } else {
      onAddToCart(product, e);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (onUpdateQuantity) {
      onUpdateQuantity(product, quantityInCart - 1, e);
    }
  };

  const renderPrescriptionBadge = () => {
    if (product.prescriptionType === 'black') {
      return (
        <span
          className="bg-slate-950 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-lg shadow-xs flex items-center gap-1 border border-slate-800"
          title="Medicamento Tarja Preta - Retenção de receita obrigatória"
        >
          <Lock className="w-2.5 h-2.5 shrink-0 text-slate-300" />
          <span>Preta</span>
        </span>
      );
    }
    if (product.prescriptionType === 'red_retention') {
      return (
        <span
          className="bg-red-700 text-white font-bold text-[10px] px-2 py-0.5 rounded-lg shadow-xs flex items-center gap-1"
          title="Tarja Vermelha com Retenção de Receita"
        >
          <FileText className="w-2.5 h-2.5 shrink-0" />
          <span>Retenção</span>
        </span>
      );
    }
    if (product.prescriptionType === 'red') {
      return (
        <span
          className="bg-rose-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-lg shadow-xs flex items-center gap-1"
          title="Tarja Vermelha - Sob Prescrição Médica"
        >
          <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
          <span>Vermelha</span>
        </span>
      );
    }
    if (product.isGeneric) {
      return (
        <span
          className="bg-amber-400 text-blue-950 font-black text-[10px] px-2 py-0.5 rounded-lg shadow-xs tracking-tight flex items-center gap-1 border border-amber-300"
          title="Medicamento Genérico Lei 9.787/99"
        >
          <span className="bg-blue-900 text-amber-400 w-3 h-3 rounded-full inline-flex items-center justify-center text-[8px] font-black shrink-0">
            G
          </span>
          <span>Genérico</span>
        </span>
      );
    }
    return null;
  };

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => onSelect(product)}
      className={`group relative bg-white rounded-3xl border transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between p-3.5 sm:p-4.5 shadow-xs select-none ${
        quantityInCart > 0
          ? 'border-rose-300 shadow-md ring-1 ring-rose-200/60 bg-gradient-to-b from-rose-50/20 to-white'
          : 'border-slate-200 hover:border-rose-400 hover:shadow-xl hover:-translate-y-0.5'
      }`}
    >
      {/* Top Banner Badges */}
      <div className="flex flex-wrap items-center justify-between gap-1 z-10 mb-1.5 min-h-[22px]">
        {hasDiscount && (isOfferActive(product) || !product.isOffer) ? (
          <span className="bg-gradient-to-r from-rose-600 to-red-600 text-white font-black text-[10px] px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-amber-300" />
            -{discountPercent}%
          </span>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-1">
          {quantityInCart > 0 && (
            <span
              className="bg-rose-600 text-white font-black text-[10px] px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1 animate-badgePop"
              title={`${quantityInCart} no carrinho`}
            >
              <ShoppingBag className="w-2.5 h-2.5" />
              <span>{quantityInCart}</span>
            </span>
          )}
          {renderPrescriptionBadge()}
        </div>
      </div>

      {/* Image Container with Zoom Feedback */}
      <div className="relative w-full aspect-4/3 sm:aspect-square bg-slate-50/90 rounded-2xl overflow-hidden flex items-center justify-center p-3 my-1 group-hover:scale-102 transition-transform duration-300 border border-slate-100/80">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain filter drop-shadow-xs"
            loading="lazy"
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

        {/* Quick View Pill on Hover */}
        <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <span className="bg-white/90 backdrop-blur-xs text-slate-800 font-bold text-[10px] px-2.5 py-1 rounded-full shadow-md border border-slate-200 transform translate-y-2 group-hover:translate-y-0 transition-transform">
            Ver detalhes
          </span>
        </div>
      </div>

      {/* Product Details */}
      <div className="flex-1 flex flex-col justify-between space-y-2.5 pt-1.5">
        <div>
          {(product.laboratory || product.manufacturer || product.brand) && (
            <span className="text-[9px] sm:text-[10px] font-extrabold text-rose-600 uppercase tracking-wider block truncate">
              {product.laboratory || product.manufacturer || product.brand}
            </span>
          )}

          <h3 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2 leading-snug group-hover:text-rose-600 transition-colors">
            {product.name}
          </h3>

          {product.dosage && (
            <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium mt-0.5 truncate">
              {product.dosage} {product.quantity ? `• ${product.quantity}` : ''}
            </p>
          )}

          {/* Active Offer Tag / Expiration Date */}
          {product.isOffer && isOfferActive(product) && (
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {product.offerTag && (
                <span className="text-[9px] font-extrabold bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded-md border border-rose-200">
                  {product.offerTag}
                </span>
              )}
              {getOfferStatusDetails(product).text && (
                <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                  <Clock className="w-2.5 h-2.5 text-rose-600" />
                  <span>{getOfferStatusDetails(product).text}</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Pricing & Interactive Action Area */}
        <div className="pt-2 border-t border-slate-100 space-y-1">
          {!isOutOfStock ? (
            <>
              {isConsultPrice ? (
                <div className="flex items-center justify-between gap-1.5 pt-0.5">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-amber-700 font-bold uppercase tracking-wider">
                      Preço especial
                    </span>
                    <span className="font-extrabold text-[11px] text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200">
                      Consulte Balcão
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(product);
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-white p-2 rounded-xl font-extrabold text-xs flex items-center gap-1 shadow-xs active:scale-95 transition shrink-0 z-10"
                    title="Consultar no balcão"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline text-[11px]">Consultar</span>
                  </button>
                </div>
              ) : (
                <>
                  {hasDiscount && (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400 line-through font-medium font-mono">
                        De R$ {referencePrice?.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex flex-col min-w-0">
                      <span className="text-[8px] sm:text-[9px] text-slate-400 font-bold uppercase tracking-wider truncate">
                        Por apenas
                      </span>
                      <span className="font-black text-base sm:text-lg text-slate-900 tracking-tight leading-none font-mono">
                        R$ {product.price.toFixed(2).replace('.', ',')}
                      </span>
                    </div>

                    {/* Cart Action: Dynamic Stepper or 1-Click Add Button */}
                    <div className="shrink-0 z-10">
                      {quantityInCart > 0 ? (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center bg-slate-900 text-white rounded-2xl p-0.5 shadow-md shadow-slate-900/20 border border-slate-700 animate-fadeIn"
                        >
                          <button
                            type="button"
                            onClick={handleDecrement}
                            className="w-7 h-7 flex items-center justify-center rounded-xl hover:bg-white/20 active:scale-90 transition cursor-pointer text-white"
                            title="Diminuir quantidade"
                            aria-label="Diminuir"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>

                          <span className="w-6 text-center font-black text-xs font-mono select-none">
                            {quantityInCart}
                          </span>

                          <button
                            type="button"
                            onClick={handleIncrement}
                            disabled={isMaxStockReached}
                            className={`w-7 h-7 flex items-center justify-center rounded-xl transition ${
                              isMaxStockReached
                                ? 'opacity-30 cursor-not-allowed text-slate-500'
                                : 'hover:bg-rose-600 active:scale-90 cursor-pointer text-white'
                            }`}
                            title={
                              isMaxStockReached
                                ? `Limite em estoque atingido (${product.stock})`
                                : 'Aumentar quantidade'
                            }
                            aria-label="Aumentar"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleDirectAdd}
                          className={`relative overflow-hidden p-2.5 sm:px-3 sm:py-2 rounded-2xl font-extrabold text-xs flex items-center gap-1.5 shadow-md transition active:scale-90 cursor-pointer ${
                            justAdded
                              ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                              : 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/25 hover:shadow-rose-600/40'
                          }`}
                          title="Adicionar ao carrinho"
                        >
                          {justAdded ? (
                            <>
                              <Check className="w-4 h-4 animate-badgePop" />
                              <span className="hidden sm:inline font-bold">Adicionado!</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              <span className="hidden sm:inline font-bold">Adicionar</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="py-1">
              <span className="inline-block w-full text-center text-[10px] font-extrabold text-slate-500 bg-slate-100 py-1.5 px-2 rounded-xl border border-slate-200">
                Esgotado
              </span>
            </div>
          )}
        </div>

        {/* Stock Meter if enabled */}
        {showStockToCustomer && product.stock > 0 && (
          <div className="flex items-center gap-1 text-[9px] text-emerald-700 font-bold pt-0.5 border-t border-slate-100">
            <CheckCircle className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
            <span>{product.stock} disponíveis</span>
          </div>
        )}
      </div>
    </div>
  );
};

