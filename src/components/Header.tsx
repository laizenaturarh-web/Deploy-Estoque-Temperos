import React from 'react';
import { 
  Package, 
  Plus, 
  History, 
  Tags, 
  Download
} from 'lucide-react';

interface HeaderProps {
  onNewProduct: () => void;
  onOpenHistory: () => void;
  onOpenCategories: () => void;
  onExportCSV: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onNewProduct,
  onOpenHistory,
  onOpenCategories,
  onExportCSV,
}) => {
  return (
    <header className="bg-[#0F172A] border-b border-slate-800 text-white sticky top-0 z-30 shadow-sm backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Brand */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                Estoque Pro
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Gestão de inventário, saldos e estoque mínimo
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 justify-start md:justify-end">
          <button
            id="btn-open-history"
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#1E293B] hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700/60 transition-colors whitespace-nowrap cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-slate-400" />
            <span>Movimentações</span>
          </button>

          <button
            id="btn-open-categories"
            onClick={onOpenCategories}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#1E293B] hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700/60 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Tags className="w-3.5 h-3.5 text-slate-400" />
            <span>Categorias</span>
          </button>

          <button
            id="btn-export-csv"
            onClick={onExportCSV}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#1E293B] hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700/60 transition-colors whitespace-nowrap cursor-pointer"
            title="Exportar inventário para CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button
            id="btn-new-product"
            onClick={onNewProduct}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-all active:scale-98 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Novo Produto</span>
          </button>
        </div>

      </div>
    </header>
  );
};
