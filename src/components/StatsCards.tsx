import React from 'react';
import { 
  Package, 
  Layers, 
  AlertTriangle, 
  XCircle, 
  DollarSign 
} from 'lucide-react';
import { Product, StockStatus } from '../types';

interface StatsCardsProps {
  products: Product[];
  currentStatusFilter: StockStatus;
  onSelectStatusFilter: (status: StockStatus) => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({
  products,
  currentStatusFilter,
  onSelectStatusFilter,
}) => {
  const totalProducts = products.length;
  const totalStockQuantity = products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
  
  const lowStockProducts = products.filter(
    p => p.quantity > 0 && p.quantity <= p.min_quantity
  );

  const outOfStockProducts = products.filter(
    p => p.quantity === 0
  );

  const totalValue = products.reduce(
    (sum, p) => sum + ((Number(p.quantity) || 0) * (Number(p.price) || 0)), 
    0
  );

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3 mb-4">
      
      {/* 1. Total de Produtos */}
      <div 
        id="card-stat-total"
        onClick={() => onSelectStatusFilter('all')}
        className={`p-3 rounded-lg border transition-all cursor-pointer ${
          currentStatusFilter === 'all'
            ? 'bg-[#1E293B] border-slate-500 ring-1 ring-slate-400/40'
            : 'bg-[#0F172A] hover:bg-[#1E293B]/70 border-slate-800'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400">Total Itens</span>
          <div className="p-1 rounded bg-blue-500/10 text-blue-400">
            <Package className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-xl font-bold font-mono text-white tracking-tight">{totalProducts}</span>
          <span className="text-[11px] text-slate-500">cadastros</span>
        </div>
        <div className="mt-0.5 text-[10px] text-slate-400">
          Catálogo geral
        </div>
      </div>

      {/* 2. Quantidade Total em Estoque */}
      <div 
        id="card-stat-volume"
        className="p-3 rounded-lg bg-[#0F172A] border border-slate-800"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400">Volume Físico</span>
          <div className="p-1 rounded bg-indigo-500/10 text-indigo-400">
            <Layers className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-xl font-bold font-mono text-white tracking-tight">{totalStockQuantity}</span>
          <span className="text-[11px] text-slate-500">unidades</span>
        </div>
        <div className="mt-0.5 text-[10px] text-slate-400">
          Soma de estoque
        </div>
      </div>

      {/* 3. Estoque Baixo / Atenção */}
      <div 
        id="card-stat-low"
        onClick={() => onSelectStatusFilter('low')}
        className={`p-3 rounded-lg border transition-all cursor-pointer ${
          currentStatusFilter === 'low'
            ? 'bg-amber-950/50 border-amber-500/80 ring-1 ring-amber-500/40'
            : 'bg-[#0F172A] hover:bg-amber-950/30 border-slate-800'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-amber-400">Estoque Baixo</span>
          <div className="p-1 rounded bg-amber-500/15 text-amber-400">
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-xl font-bold font-mono text-amber-400 tracking-tight">
            {lowStockProducts.length}
          </span>
          <span className="text-[11px] text-amber-400/70">itens</span>
        </div>
        <div className="mt-0.5 text-[10px] text-amber-400/90 font-medium">
          ≤ Qtd mínima
        </div>
      </div>

      {/* 4. Produtos Esgotados */}
      <div 
        id="card-stat-out"
        onClick={() => onSelectStatusFilter('out_of_stock')}
        className={`p-3 rounded-lg border transition-all cursor-pointer ${
          currentStatusFilter === 'out_of_stock'
            ? 'bg-rose-950/50 border-rose-500/80 ring-1 ring-rose-500/40'
            : 'bg-[#0F172A] hover:bg-rose-950/30 border-slate-800'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-rose-400">Esgotados</span>
          <div className="p-1 rounded bg-rose-500/15 text-rose-400">
            <XCircle className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-xl font-bold font-mono text-rose-400 tracking-tight">
            {outOfStockProducts.length}
          </span>
          <span className="text-[11px] text-rose-400/70">zerados</span>
        </div>
        <div className="mt-0.5 text-[10px] text-rose-400/90 font-medium">
          Reposição urgente
        </div>
      </div>

      {/* 5. Valor Estimado em Estoque */}
      <div 
        id="card-stat-value"
        className="col-span-2 sm:col-span-1 p-3 rounded-lg bg-[#0F172A] border border-slate-800"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-emerald-400">Patrimônio</span>
          <div className="p-1 rounded bg-emerald-500/10 text-emerald-400">
            <DollarSign className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="mt-1">
          <span className="text-lg font-bold font-mono text-emerald-400 tracking-tight">
            {formatCurrency(totalValue)}
          </span>
        </div>
        <div className="mt-0.5 text-[10px] text-slate-400">
          Valor imobilizado
        </div>
      </div>

    </div>
  );
};
