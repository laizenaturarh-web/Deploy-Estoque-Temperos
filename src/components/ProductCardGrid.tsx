import React from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Plus, 
  Minus, 
  Edit3, 
  Trash2, 
  Barcode, 
  MapPin 
} from 'lucide-react';
import { Product } from '../types';

interface ProductCardGridProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onQuickMovement: (product: Product, defaultType: 'IN' | 'OUT') => void;
}

export const ProductCardGrid: React.FC<ProductCardGridProps> = ({
  products,
  onEdit,
  onDelete,
  onQuickMovement,
}) => {
  const formatCurrency = (val?: number) => {
    if (val === undefined || val === null) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {products.map((product) => {
        const qty = Number(product.quantity) || 0;
        const minQty = Number(product.min_quantity) || 0;
        const isOutOfStock = qty === 0;
        const isLowStock = qty > 0 && qty <= minQty;

        return (
          <div 
            key={product.id}
            className={`p-3 rounded-xl border transition-all flex flex-col justify-between ${
              isOutOfStock 
                ? 'bg-rose-950/20 border-rose-900/40 hover:border-rose-700/60' 
                : isLowStock 
                ? 'bg-amber-950/20 border-amber-900/40 hover:border-amber-700/60' 
                : 'bg-[#0F172A] border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              {/* Header Badge & Category */}
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#1E293B] border border-slate-700/60 text-slate-300">
                  {product.category}
                </span>

                {isOutOfStock ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                    <XCircle className="w-2.5 h-2.5" /> Esgotado
                  </span>
                ) : isLowStock ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    <AlertTriangle className="w-2.5 h-2.5" /> Baixo
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Seguro
                  </span>
                )}
              </div>

              {/* Title & SKU */}
              <h3 className="text-sm font-bold text-white leading-snug">
                {product.name}
              </h3>

              <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-slate-400">
                {product.sku && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] bg-[#0B1120] px-1 py-0.2 rounded border border-slate-800">
                    <Barcode className="w-2.5 h-2.5 text-slate-500" /> {product.sku}
                  </span>
                )}
                {product.location && (
                  <span className="inline-flex items-center gap-0.5 text-[10px]">
                    <MapPin className="w-2.5 h-2.5 text-slate-500" /> {product.location}
                  </span>
                )}
              </div>

              {product.description && (
                <p className="text-[11px] text-slate-400 mt-1.5 line-clamp-2">
                  {product.description}
                </p>
              )}

              {/* Stock Quantity Highlight */}
              <div className="mt-3 p-2.5 rounded-lg bg-[#0B1120] border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400">Saldo Atual</div>
                  <div className={`text-lg font-bold font-mono ${
                    isOutOfStock ? 'text-rose-400' : isLowStock ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {qty} <span className="text-[11px] font-sans font-normal text-slate-400">{product.unit || 'un'}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] text-slate-400">Mínimo</div>
                  <div className="text-xs font-bold font-mono text-amber-400/90">
                    {minQty} <span className="text-[10px] font-sans font-normal text-slate-400">{product.unit || 'un'}</span>
                  </div>
                </div>
              </div>

              {product.price ? (
                <div className="mt-1.5 text-[11px] text-slate-400 flex justify-between font-mono">
                  <span className="font-sans">Preço Unit:</span>
                  <span className="font-semibold text-slate-200">{formatCurrency(product.price)}</span>
                </div>
              ) : null}
            </div>

            {/* Bottom Actions */}
            <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between">
              {/* Quick in/out */}
              <div className="flex items-center gap-0.5 bg-[#0B1120] p-0.5 rounded-lg border border-slate-800">
                <button
                  id={`btn-card-out-${product.id}`}
                  onClick={() => onQuickMovement(product, 'OUT')}
                  disabled={qty <= 0}
                  className="px-2 py-0.5 rounded text-xs font-semibold text-rose-400 hover:bg-rose-950/60 disabled:opacity-30 flex items-center gap-0.5 cursor-pointer"
                >
                  <Minus className="w-3 h-3" /> Saída
                </button>
                <button
                  id={`btn-card-in-${product.id}`}
                  onClick={() => onQuickMovement(product, 'IN')}
                  className="px-2 py-0.5 rounded text-xs font-semibold text-emerald-400 hover:bg-emerald-950/60 flex items-center gap-0.5 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Entrada
                </button>
              </div>

              {/* Edit / Delete */}
              <div className="flex items-center gap-0.5">
                <button
                  id={`btn-card-edit-${product.id}`}
                  onClick={() => onEdit(product)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
                  title="Editar produto"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  id={`btn-card-delete-${product.id}`}
                  onClick={() => onDelete(product)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                  title="Excluir produto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
