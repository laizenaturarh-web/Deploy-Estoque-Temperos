import React from 'react';
import { X, Tags, Package, Layers } from 'lucide-react';
import { Product, CategorySummary } from '../types';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  categories: string[];
  onSelectCategory: (category: string) => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
  products,
  categories,
  onSelectCategory,
}) => {
  if (!isOpen) return null;

  const categorySummaries: CategorySummary[] = categories.map((cat) => {
    const matchingProducts = products.filter((p) => p.category === cat);
    const totalQty = matchingProducts.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
    return {
      name: cat,
      count: matchingProducts.length,
      totalQuantity: totalQty,
    };
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-[#0F172A] border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-[#0B1120]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Tags className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Categorias de Estoque</h2>
              <p className="text-[11px] text-slate-400">Distribuição de produtos e volume por categoria</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Categories List */}
        <div className="p-4 overflow-y-auto space-y-2">
          {categorySummaries.map((cat) => (
            <div
              key={cat.name}
              onClick={() => {
                onSelectCategory(cat.name);
                onClose();
              }}
              className="p-2.5 rounded-lg bg-[#0B1120] border border-slate-800 hover:border-slate-600 hover:bg-[#1E293B]/60 transition-all flex items-center justify-between cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded bg-[#0F172A] border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-purple-400 group-hover:bg-purple-500/10 transition-colors">
                  <Package className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white group-hover:text-purple-300 transition-colors">
                    {cat.name}
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {cat.count} {cat.count === 1 ? 'item cadastrado' : 'itens cadastrados'}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs font-bold font-mono text-slate-200">
                  {cat.totalQuantity} <span className="text-[10px] font-sans font-normal text-slate-400">unidades</span>
                </div>
                <span className="text-[10px] text-purple-400 font-medium group-hover:underline">
                  Filtrar catálogo →
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-slate-800 bg-[#0B1120] text-right">
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium cursor-pointer"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
