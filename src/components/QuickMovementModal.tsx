import React, { useState } from 'react';
import { X, ArrowUpRight, ArrowDownRight, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Product, MovementType } from '../types';

interface QuickMovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  defaultType?: MovementType;
  onConfirm: (product: Product, type: MovementType, amount: number, reason: string) => Promise<void>;
}

export const QuickMovementModal: React.FC<QuickMovementModalProps> = ({
  isOpen,
  onClose,
  product,
  defaultType = 'IN',
  onConfirm,
}) => {
  if (!isOpen || !product) return null;

  const [type, setType] = useState<MovementType>(defaultType);
  const [amount, setAmount] = useState<number | ''>(1);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const currentQty = Number(product.quantity) || 0;
  const numAmount = amount === '' ? 0 : Number(amount);

  let previewQty = currentQty;
  if (type === 'IN') {
    previewQty = currentQty + numAmount;
  } else if (type === 'OUT') {
    previewQty = Math.max(0, currentQty - numAmount);
  } else if (type === 'ADJUST') {
    previewQty = Math.max(0, numAmount);
  }

  const isBelowMin = previewQty <= product.min_quantity && previewQty > 0;
  const isOutOfStock = previewQty === 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount === '' || Number(amount) <= 0 && type !== 'ADJUST') {
      setError('Informe uma quantidade maior que zero');
      return;
    }

    if (type === 'OUT' && Number(amount) > currentQty) {
      setError(`A quantidade de saída (${amount}) não pode ser maior que o saldo atual (${currentQty})`);
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirm(product, type, Number(amount), reason.trim());
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erro ao registrar movimentação');
    } finally {
      setIsSubmitting(false);
    }
  };

  const presetReasons = {
    IN: ['Compra de fornecedor', 'Devolução de cliente', 'Retorno de empréstimo', 'Entrada de produção'],
    OUT: ['Venda / Pedido entregue', 'Consumo / Uso interno', 'Avaria / Vencimento', 'Transferência'],
    ADJUST: ['Inventário físico periódico', 'Correção de contagem', 'Ajuste de sistema']
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-[#0F172A] border border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-[#0B1120]">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
              Movimentar Estoque
            </h2>
            <p className="text-[11px] text-slate-400 truncate max-w-xs sm:max-w-sm">
              {product.name} ({product.category})
            </p>
          </div>
          <button
            id="btn-close-movement-modal"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          
          {/* Movement Type Selector */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              id="btn-type-in"
              type="button"
              onClick={() => { setType('IN'); setError(''); }}
              className={`py-1.5 px-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                type === 'IN'
                  ? 'bg-emerald-600/25 border-emerald-500 text-emerald-400 ring-1 ring-emerald-500/30'
                  : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
              <span>Entrada (+)</span>
            </button>

            <button
              id="btn-type-out"
              type="button"
              onClick={() => { setType('OUT'); setError(''); }}
              className={`py-1.5 px-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                type === 'OUT'
                  ? 'bg-rose-600/25 border-rose-500 text-rose-400 ring-1 ring-rose-500/30'
                  : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <ArrowDownRight className="w-3.5 h-3.5 text-rose-400" />
              <span>Saída (-)</span>
            </button>

            <button
              id="btn-type-adjust"
              type="button"
              onClick={() => { setType('ADJUST'); setError(''); }}
              className={`py-1.5 px-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                type === 'ADJUST'
                  ? 'bg-blue-600/25 border-blue-500 text-blue-400 ring-1 ring-blue-500/30'
                  : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <RefreshCw className="w-3 h-3 text-blue-400" />
              <span>Ajustar (=)</span>
            </button>
          </div>

          {/* Amount Input & Preview Calculation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                {type === 'ADJUST' ? 'Nova Quantidade' : 'Quantidade'}
              </label>
              <div className="relative">
                <input
                  id="input-movement-amount"
                  type="number"
                  min={type === 'ADJUST' ? '0' : '1'}
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value === '' ? '' : Number(e.target.value));
                    setError('');
                  }}
                  className="w-full px-3 py-1.5 bg-[#0B1120] border border-slate-800 rounded-lg text-white font-mono font-bold text-base focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  autoFocus
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500">
                  {product.unit || 'un'}
                </span>
              </div>
            </div>

            {/* Live Calculated Balance */}
            <div className="p-2.5 rounded-lg bg-[#0B1120] border border-slate-800">
              <div className="text-[10px] text-slate-400 mb-0.5 flex justify-between">
                <span>Atual: <strong className="text-white font-mono">{currentQty}</strong></span>
                <span>Mín: <strong className="text-amber-400 font-mono">{product.min_quantity}</strong></span>
              </div>
              <div className="flex items-baseline justify-between pt-1 border-t border-slate-800">
                <span className="text-[11px] font-medium text-slate-300">Novo Saldo:</span>
                <span className={`text-base font-bold font-mono ${
                  isOutOfStock ? 'text-rose-400' : isBelowMin ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {previewQty} {product.unit || 'un'}
                </span>
              </div>
            </div>
          </div>

          {/* Status Warning Banner */}
          {isOutOfStock ? (
            <div className="p-2 rounded-lg bg-rose-950/40 border border-rose-800/50 text-rose-300 text-[11px] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>Atenção: O estoque ficará <strong>ZERADO (esgotado)</strong>.</span>
            </div>
          ) : isBelowMin ? (
            <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-800/50 text-amber-300 text-[11px] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Atenção: O novo saldo ficará ≤ à <strong>quantidade mínima ({product.min_quantity})</strong>.</span>
            </div>
          ) : (
            <div className="p-2 rounded-lg bg-emerald-950/30 border border-emerald-800/40 text-emerald-300 text-[11px] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Estoque seguro acima da quantidade mínima.</span>
            </div>
          )}

          {/* Motivo da Movimentação */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Motivo / Observação
            </label>
            <input
              id="input-movement-reason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex: Fornecedor ABC, Pedido 104, Venda balcão..."
              className="w-full px-3 py-1.5 bg-[#0B1120] border border-slate-800 rounded-lg text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />

            {/* Quick Reason Suggestions */}
            <div className="flex flex-wrap gap-1 mt-1.5">
              {presetReasons[type].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className="px-1.5 py-0.5 rounded bg-[#0B1120] hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-300 transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-[11px] text-rose-400 flex items-center gap-1 font-medium">
              <AlertTriangle className="w-3.5 h-3.5" /> {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-slate-800">
            <button
              id="btn-cancel-movement"
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
            >
              Cancelar
            </button>
            <button
              id="btn-confirm-movement"
              type="submit"
              disabled={isSubmitting}
              className={`px-4 py-1.5 rounded-lg text-white text-xs font-semibold shadow-sm transition-all cursor-pointer ${
                type === 'IN' 
                  ? 'bg-emerald-600 hover:bg-emerald-500' 
                  : type === 'OUT' 
                  ? 'bg-rose-600 hover:bg-rose-500' 
                  : 'bg-blue-600 hover:bg-blue-500'
              }`}
            >
              {isSubmitting ? 'Registrando...' : 'Confirmar Movimentação'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
