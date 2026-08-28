import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Product } from '../types';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  product: Product | null;
  isDeleting: boolean;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  product,
  isDeleting,
}) => {
  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-sm bg-[#0F172A] border border-slate-700 rounded-xl shadow-2xl p-4 overflow-hidden">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Excluir Produto</h3>
            <p className="text-[11px] text-slate-400">Esta ação removerá o item e seu histórico</p>
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-[#0B1120] border border-slate-800 mb-3.5">
          <div className="text-xs font-semibold text-white truncate">{product.name}</div>
          <div className="text-[11px] text-slate-400 mt-0.5 flex justify-between">
            <span>Categoria: {product.category}</span>
            <span>Saldo: <strong className="text-slate-200 font-mono">{product.quantity} {product.unit || 'un'}</strong></span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            id="btn-cancel-delete"
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            id="btn-confirm-delete"
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            {isDeleting ? 'Excluindo...' : 'Sim, Excluir'}
          </button>
        </div>
      </div>
    </div>
  );
};
