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
  MapPin,
  ArrowUpDown,
  Layers
} from 'lucide-react';
import { Product } from '../types';

interface ProductTableProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onQuickMovement: (product: Product, defaultType: 'IN' | 'OUT') => void;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onToggleSort: (field: any) => void;
}

export const ProductTable: React.FC<ProductTableProps> = ({
  products,
  onEdit,
  onDelete,
  onQuickMovement,
  sortBy,
  sortOrder,
  onToggleSort,
}) => {
  const formatCurrency = (val?: number) => {
    if (val === undefined || val === null) return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, { bg: string; text: string; border: string }> = {
      'Informática': { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
      'Alimentos e Bebidas': { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
      'Papelaria': { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' },
      'Limpeza': { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/20' },
      'Ferramentas': { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20' },
      'Mobiliário': { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/20' },
    };
    return colors[category] || { bg: 'bg-slate-700/50', text: 'text-slate-300', border: 'border-slate-600/50' };
  };

  if (products.length === 0) {
    return (
      <div className="p-8 text-center bg-[#0F172A] rounded-xl border border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-[#1E293B] text-slate-400 flex items-center justify-center mx-auto mb-2.5">
          <Layers className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-semibold text-white">Nenhum produto encontrado</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
          Ajuste os filtros de busca ou cadastre um novo item no estoque.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0F172A] shadow-sm">
      <table className="w-full text-left text-xs text-slate-300">
        
        {/* Table Header */}
        <thead className="bg-[#0B1120] text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
          <tr>
            <th scope="col" className="py-2.5 px-3">
              Status
            </th>
            <th 
              scope="col" 
              onClick={() => onToggleSort('name')}
              className="py-2.5 px-3 cursor-pointer hover:text-white transition-colors"
            >
              <div className="flex items-center gap-1">
                <span>Produto / SKU</span>
                <ArrowUpDown className="w-3 h-3 text-slate-500" />
              </div>
            </th>
            <th 
              scope="col" 
              onClick={() => onToggleSort('category')}
              className="py-2.5 px-3 cursor-pointer hover:text-white transition-colors hidden md:table-cell"
            >
              <div className="flex items-center gap-1">
                <span>Categoria</span>
                <ArrowUpDown className="w-3 h-3 text-slate-500" />
              </div>
            </th>
            <th 
              scope="col" 
              onClick={() => onToggleSort('quantity')}
              className="py-2.5 px-3 cursor-pointer hover:text-white transition-colors"
            >
              <div className="flex items-center gap-1">
                <span>Saldo / Mínimo</span>
                <ArrowUpDown className="w-3 h-3 text-slate-500" />
              </div>
            </th>
            <th 
              scope="col" 
              onClick={() => onToggleSort('price')}
              className="py-2.5 px-3 cursor-pointer hover:text-white transition-colors hidden lg:table-cell"
            >
              <div className="flex items-center gap-1">
                <span>Preço Unit.</span>
                <ArrowUpDown className="w-3 h-3 text-slate-500" />
              </div>
            </th>
            <th scope="col" className="py-2.5 px-3 text-center">
              Ajuste
            </th>
            <th scope="col" className="py-2.5 px-3 text-right">
              Ações
            </th>
          </tr>
        </thead>

        {/* Table Body */}
        <tbody className="divide-y divide-slate-800/80">
          {products.map((product) => {
            const qty = Number(product.quantity) || 0;
            const minQty = Number(product.min_quantity) || 0;
            const isOutOfStock = qty === 0;
            const isLowStock = qty > 0 && qty <= minQty;
            const catColor = getCategoryColor(product.category);

            // Calculate percentage of safety stock
            const stockHealthPercent = minQty > 0 ? Math.min(100, Math.round((qty / minQty) * 100)) : 100;

            return (
              <tr 
                key={product.id}
                className="hover:bg-[#1E293B]/60 transition-colors group"
              >
                {/* 1. Status Indicator */}
                <td className="py-2 px-3 whitespace-nowrap">
                  {isOutOfStock ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                      <span>Esgotado</span>
                    </span>
                  ) : isLowStock ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping shrink-0" />
                      <span>Baixo</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      <span>Normal</span>
                    </span>
                  )}
                </td>

                {/* 2. Product Name, SKU & Details */}
                <td className="py-2 px-3">
                  <div className="font-semibold text-white group-hover:text-emerald-400 transition-colors flex items-center gap-2">
                    <span>{product.name}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px] text-slate-400">
                    {product.sku && (
                      <span className="inline-flex items-center gap-1 text-slate-300 font-mono bg-[#0B1120] px-1 py-0.2 rounded border border-slate-800 text-[10px]">
                        <Barcode className="w-2.5 h-2.5 text-slate-500" />
                        {product.sku}
                      </span>
                    )}
                    {product.location && (
                      <span className="inline-flex items-center gap-0.5 text-slate-400 text-[10px]">
                        <MapPin className="w-2.5 h-2.5 text-slate-500" />
                        {product.location}
                      </span>
                    )}
                    {/* Mobile category chip */}
                    <span className={`md:hidden px-1.5 py-0.2 rounded text-[9px] font-medium border ${catColor.bg} ${catColor.text} ${catColor.border}`}>
                      {product.category}
                    </span>
                  </div>
                  {product.description && (
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                      {product.description}
                    </p>
                  )}
                </td>

                {/* 3. Category */}
                <td className="py-2 px-3 hidden md:table-cell whitespace-nowrap">
                  <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium border ${catColor.bg} ${catColor.text} ${catColor.border}`}>
                    {product.category}
                  </span>
                </td>

                {/* 4. Quantity vs Minimum Quantity */}
                <td className="py-2 px-3 whitespace-nowrap">
                  <div className="flex items-baseline gap-1 font-mono">
                    <span className={`text-sm font-bold ${
                      isOutOfStock ? 'text-rose-400' : isLowStock ? 'text-amber-400' : 'text-white'
                    }`}>
                      {qty}
                    </span>
                    <span className="text-[11px] text-slate-400 font-sans">
                      / mín: <strong className="text-slate-300 font-mono">{minQty}</strong> {product.unit || 'un'}
                    </span>
                  </div>

                  {/* Stock Level Bar */}
                  <div className="w-24 bg-[#0B1120] rounded-full h-1 mt-1 overflow-hidden border border-slate-800">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        isOutOfStock 
                          ? 'w-0' 
                          : isLowStock 
                          ? 'bg-amber-500' 
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(isOutOfStock ? 0 : 8, stockHealthPercent))}%` }}
                    />
                  </div>
                </td>

                {/* 5. Price */}
                <td className="py-2 px-3 hidden lg:table-cell whitespace-nowrap">
                  <div className="text-slate-200 font-mono font-medium">
                    {formatCurrency(product.price)}
                  </div>
                  {product.price && product.price > 0 && qty > 0 ? (
                    <div className="text-[10px] text-slate-400 font-mono">
                      Total: {formatCurrency(product.price * qty)}
                    </div>
                  ) : null}
                </td>

                {/* 6. Quick In / Out Buttons */}
                <td className="py-2 px-3 whitespace-nowrap text-center">
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#0B1120] border border-slate-800">
                    <button
                      id={`btn-quick-out-${product.id}`}
                      onClick={() => onQuickMovement(product, 'OUT')}
                      disabled={qty <= 0}
                      title="Dar saída de estoque (-)"
                      className="p-1 rounded text-rose-400 hover:bg-rose-950/60 hover:text-rose-300 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>

                    <button
                      id={`btn-quick-in-${product.id}`}
                      onClick={() => onQuickMovement(product, 'IN')}
                      title="Dar entrada de estoque (+)"
                      className="p-1 rounded text-emerald-400 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>

                {/* 7. Edit / Delete Actions */}
                <td className="py-2 px-3 whitespace-nowrap text-right">
                  <div className="inline-flex items-center gap-0.5">
                    <button
                      id={`btn-edit-${product.id}`}
                      onClick={() => onEdit(product)}
                      title="Editar dados do produto"
                      className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      id={`btn-delete-${product.id}`}
                      onClick={() => onDelete(product)}
                      title="Excluir produto"
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>

              </tr>
            );
          })}
        </tbody>

      </table>
    </div>
  );
};
