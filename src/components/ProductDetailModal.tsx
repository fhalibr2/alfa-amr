import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { MedicineBoxSvg } from './MedicineBoxSvg';
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  AlertTriangle,
  FileText,
  Lock,
  Sparkles,
  HelpCircle,
  Clock,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { isOfferActive, getOfferStatusDetails } from '../utils/offerUtils';

interface ProductDetailModalProps {
  product: Product | null;
  currentCartQuantity?: number;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, e?: React.MouseEvent) => void;
  onOpenCart?: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  currentCartQuantity = 0,
  onClose,
  onAddToCart,
  onOpenCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'overview' | 'technical' | 'safety'>('overview');
  const [addedSuccess, setAddedSuccess] = useState(false);

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setAddedSuccess(false);
      setActiveTab('overview');
    }
  }, [product?.id]);

  if (!product) return null;

  const referencePrice = product.originalPrice || product.pmcPrice;
  const hasDiscount = !!(referencePrice && referencePrice > product.price);
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / referencePrice!) * 100)
    : 0;
  const unitSavings = hasDiscount ? referencePrice! - product.price : 0;
  const totalSavings = unitSavings * quantity;
  const totalPrice = product.price * quantity;
  const isOutOfStock = product.stock <= 0;
  const isConsultPrice = !product.price || product.price <= 0;

  const handleIncrement = () => {
    if (quantity < product.stock) {
      setQuantity((q) => q + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
    }
  };

  const handleQuantityInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (isNaN(val) || val < 1) {
      setQuantity(1);
    } else {
      setQuantity(Math.min(val, product.stock));
    }
  };

  const handleAdd = (e: React.MouseEvent) => {
    onAddToCart(product, quantity, e);
    setAddedSuccess(true);
  };

  return (
    <div
      id="product-detail-modal-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-sm p-0 sm:p-4 animate-fadeIn select-none"
    >
      {/* Modal Card */}
      <div
        id="product-detail-modal-content"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[88vh] overflow-hidden border border-slate-200"
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold text-rose-600 uppercase tracking-wider">
              {product.brand || 'Detalhes do Item'}
            </span>
            {product.isGeneric && (
              <span className="bg-amber-400 text-blue-950 text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1 border border-amber-300">
                <span className="bg-blue-900 text-amber-400 w-3 h-3 rounded-full inline-flex items-center justify-center text-[8px] font-black shrink-0">
                  G
                </span>
                <span>Genérico</span>
              </span>
            )}
            {currentCartQuantity > 0 && (
              <span className="bg-rose-100 text-rose-800 text-[10px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1">
                <ShoppingBag className="w-3 h-3" />
                <span>{currentCartQuantity} no carrinho</span>
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition cursor-pointer"
            aria-label="Fechar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto space-y-4 p-4 sm:p-5">
          {/* Hero Presentation */}
          <div className="flex gap-4 items-start">
            {/* Visual Box */}
            <div className="w-24 h-24 sm:w-28 sm:h-28 bg-slate-50 rounded-2xl border border-slate-200 p-2 shrink-0 flex items-center justify-center shadow-xs relative">
              {hasDiscount && (
                <span className="absolute -top-2 -left-2 bg-gradient-to-r from-rose-600 to-red-600 text-white font-black text-[10px] px-2 py-0.5 rounded-full shadow-md z-10">
                  -{discountPercent}% OFF
                </span>
              )}
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain filter drop-shadow-xs"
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
            </div>

            {/* Title & Prescription Badges */}
            <div className="flex-1 space-y-1 min-w-0">
              {product.prescriptionType === 'black' && (
                <div className="inline-flex items-center gap-1 bg-slate-950 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                  <Lock className="w-3 h-3 text-slate-300 shrink-0" />
                  <span>Tarja Preta (Retenção B1)</span>
                </div>
              )}
              {product.prescriptionType === 'red_retention' && (
                <div className="inline-flex items-center gap-1 bg-red-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                  <FileText className="w-3 h-3 shrink-0" />
                  <span>Tarja Vermelha (Retenção de Receita)</span>
                </div>
              )}
              {product.prescriptionType === 'red' && (
                <div className="inline-flex items-center gap-1 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  <span>Tarja Vermelha (Sob Prescrição)</span>
                </div>
              )}

              {(product.laboratory || product.manufacturer || product.brand) && (
                <div className="text-[11px] font-extrabold text-rose-600 uppercase tracking-wider block">
                  Laboratório: {product.laboratory || product.manufacturer || product.brand}
                </div>
              )}

              <h2 className="font-extrabold text-slate-900 text-base sm:text-lg leading-snug">
                {product.name}
              </h2>

              {product.dosage && (
                <p className="text-xs text-slate-500 font-medium">
                  {product.dosage} {product.quantity ? `• ${product.quantity}` : ''}
                </p>
              )}

              {/* Price Display */}
              <div className="pt-1">
                {!isOutOfStock ? (
                  isConsultPrice ? (
                    <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 rounded-xl font-extrabold text-xs">
                      <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Preço Sob Consulta no Balcão</span>
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      <div className="flex items-baseline gap-2">
                        <span className="font-black text-rose-600 text-xl sm:text-2xl font-mono">
                          R$ {product.price.toFixed(2).replace('.', ',')}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-slate-400 line-through font-medium font-mono">
                            PMC R$ {referencePrice?.toFixed(2).replace('.', ',')}
                          </span>
                        )}
                      </div>
                      {hasDiscount && (
                        <p className="text-[11px] font-bold text-emerald-600">
                          Economia de R$ {unitSavings.toFixed(2).replace('.', ',')} por unidade
                        </p>
                      )}
                    </div>
                  )
                ) : (
                  <div className="inline-block bg-slate-100 text-slate-600 font-extrabold text-xs px-3 py-1.5 rounded-xl border border-slate-200">
                    Sem Estoque no Momento
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Active Offer Banner */}
          {product.isOffer && isOfferActive(product) && (
            <div className="bg-rose-50 border border-rose-200 p-2.5 rounded-2xl flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-rose-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{product.offerTag || 'OFERTA ESPECIAL DO APP'}</span>
              </span>
              {getOfferStatusDetails(product).text && (
                <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1 bg-white/80 px-2 py-0.5 rounded-lg border border-rose-100">
                  <Clock className="w-3 h-3 text-rose-600" />
                  <span>{getOfferStatusDetails(product).text}</span>
                </span>
              )}
            </div>
          )}

          {/* Prescription Alert Helper Notice */}
          {(product.prescriptionType === 'black' || product.prescriptionType === 'red_retention') && (
            <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-2xl flex items-start gap-2 text-[11px] text-amber-900">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Atenção:</strong> Este medicamento exige receita médica válida. Você poderá
                fazer o upload ou apresentar a receita durante a etapa de checkout.
              </span>
            </div>
          )}

          {/* Quantity Selector Section with Quick Preset Chips */}
          {!isOutOfStock && !isConsultPrice && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Selecione a Quantidade</span>
                <span className="text-[11px] font-medium text-slate-500">
                  Disponível em estoque: <strong>{product.stock} un</strong>
                </span>
              </div>

              {/* Stepper with Direct Input */}
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-white rounded-xl border border-slate-200 shadow-xs p-1">
                  <button
                    type="button"
                    onClick={handleDecrement}
                    disabled={quantity <= 1}
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 flex items-center justify-center font-bold text-slate-800 transition active:scale-95 cursor-pointer"
                    aria-label="Diminuir quantidade"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <input
                    type="number"
                    min={1}
                    max={product.stock}
                    value={quantity}
                    onChange={handleQuantityInputChange}
                    className="w-12 text-center font-black text-slate-900 text-sm font-mono focus:outline-none"
                    aria-label="Quantidade"
                  />

                  <button
                    type="button"
                    onClick={handleIncrement}
                    disabled={quantity >= product.stock}
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 flex items-center justify-center font-bold text-slate-800 transition active:scale-95 cursor-pointer"
                    aria-label="Aumentar quantidade"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Subtotal preview */}
                <div className="flex-1 text-right">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    Subtotal selecionado
                  </span>
                  <span className="font-black text-lg text-slate-900 font-mono">
                    R$ {totalPrice.toFixed(2).replace('.', ',')}
                  </span>
                  {totalSavings > 0 && (
                    <span className="text-[10px] font-extrabold text-emerald-600 block">
                      Economiza R$ {totalSavings.toFixed(2).replace('.', ',')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Informational Tabs */}
          <div className="space-y-2 pt-1">
            <div className="flex border-b border-slate-200 gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`pb-2 text-xs font-bold border-b-2 transition cursor-pointer ${
                  activeTab === 'overview'
                    ? 'border-rose-600 text-rose-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                Indicação & Descrição
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('technical')}
                className={`pb-2 text-xs font-bold border-b-2 transition cursor-pointer ${
                  activeTab === 'technical'
                    ? 'border-rose-600 text-rose-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                Ficha Técnica / MS
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('safety')}
                className={`pb-2 text-xs font-bold border-b-2 transition cursor-pointer ${
                  activeTab === 'safety'
                    ? 'border-rose-600 text-rose-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                Garantia & Entrega
              </button>
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-2 text-xs text-slate-700 leading-relaxed bg-slate-50/60 p-3 rounded-2xl border border-slate-100">
                <p>{product.description || 'Produto de alta qualidade disponível em nossa drogaria.'}</p>
                {product.activeIngredient && (
                  <p className="text-slate-500 pt-1">
                    <strong>Princípio Ativo:</strong> {product.activeIngredient}
                  </p>
                )}
              </div>
            )}

            {activeTab === 'technical' && (
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-200">
                {product.ean && (
                  <div>
                    <span className="text-slate-400 font-medium block text-[10px]">Cód. EAN</span>
                    <span className="font-mono font-bold text-slate-800">{product.ean}</span>
                  </div>
                )}
                {product.ms &&
                  product.ms.trim().toUpperCase() !== 'ISENTO' &&
                  !product.ms.trim().toUpperCase().includes('ISENTO') && (
                    <div>
                      <span className="text-slate-400 font-medium block text-[10px]">Registro MS</span>
                      <span className="font-bold text-slate-800">{product.ms}</span>
                    </div>
                  )}
                {product.manufacturer && (
                  <div>
                    <span className="text-slate-400 font-medium block text-[10px]">Fabricante</span>
                    <span className="font-bold text-slate-800">{product.manufacturer}</span>
                  </div>
                )}
                {product.laboratory && (
                  <div>
                    <span className="text-slate-400 font-medium block text-[10px]">Laboratório</span>
                    <span className="font-bold text-slate-800">{product.laboratory}</span>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'safety' && (
              <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Origem 100% garantida com procedência farmacêutica.</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span>Entrega rápida ou retirada imediata no balcão sem taxas extras.</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="p-4 bg-white border-t border-slate-200 shrink-0 shadow-lg space-y-2">
          {isOutOfStock ? (
            <div className="bg-slate-100 text-slate-500 p-3 rounded-2xl text-center font-bold text-xs">
              Produto temporariamente indisponível no estoque
            </div>
          ) : isConsultPrice ? (
            <button
              type="button"
              onClick={handleAdd}
              className="w-full h-12 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-amber-600/20 active:scale-98 transition text-sm cursor-pointer"
            >
              <HelpCircle className="w-5 h-5" />
              <span>Consultar Preço no Balcão</span>
            </button>
          ) : addedSuccess ? (
            /* Post-Add Confirmation State */
            <div className="flex items-center gap-2 animate-fadeIn">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-12 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl font-extrabold flex items-center justify-center gap-1.5 transition text-xs sm:text-sm cursor-pointer"
              >
                <span>Continuar Comprando</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenCart) onOpenCart();
                }}
                className="flex-1 h-12 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20 active:scale-98 transition text-xs sm:text-sm cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Ir para o Carrinho</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* Main Add CTA */
            <button
              type="button"
              onClick={handleAdd}
              className="w-full h-12 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-rose-600/25 active:scale-98 transition text-sm sm:text-base cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>
                Adicionar {quantity > 1 ? `${quantity} un • ` : '• '}R${' '}
                {totalPrice.toFixed(2).replace('.', ',')}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

