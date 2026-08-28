import React, { useState } from 'react';
import { X, History, ArrowUpRight, ArrowDownRight, RefreshCw, Filter, Search } from 'lucide-react';
import { InventoryLog, MovementType } from '../types';

interface MovementHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: InventoryLog[];
}

export const MovementHistoryModal: React.FC<MovementHistoryModalProps> = ({
  isOpen,
  onClose,
  logs,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filteredLogs = logs.filter((log) => {
    const matchesType = filterType === 'ALL' || log.type === filterType;
    const matchesSearch = 
      log.product_name.toLowerCase().includes(search.toLowerCase()) ||
      (log.reason && log.reason.toLowerCase().includes(search.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch {
      return isoString;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-[#0F172A] border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-[#0B1120] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Histórico de Movimentações</h2>
              <p className="text-[11px] text-slate-400">Audit log de entradas, saídas e balanços de estoque</p>
            </div>
          </div>
          <button
            id="btn-close-history-modal"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-3 border-b border-slate-800 bg-[#0B1120]/60 flex flex-col sm:flex-row gap-2.5 items-center justify-between shrink-0">
          {/* Search */}
          <div className="relative w-full sm:w-60">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por produto ou motivo..."
              className="w-full pl-8 pr-2.5 py-1 bg-[#0B1120] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Type filters */}
          <div className="flex items-center gap-1 w-full sm:w-auto overflow-x-auto">
            <button
              onClick={() => setFilterType('ALL')}
              className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                filterType === 'ALL'
                  ? 'bg-slate-700 text-white'
                  : 'bg-[#0B1120] text-slate-400 hover:bg-slate-800'
              }`}
            >
              Todos ({logs.length})
            </button>
            <button
              onClick={() => setFilterType('IN')}
              className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors flex items-center gap-1 ${
                filterType === 'IN'
                  ? 'bg-emerald-600/30 border border-emerald-500/50 text-emerald-300'
                  : 'bg-[#0B1120] text-slate-400 hover:bg-slate-800'
              }`}
            >
              <ArrowUpRight className="w-3 h-3 text-emerald-400" />
              <span>Entradas</span>
            </button>
            <button
              onClick={() => setFilterType('OUT')}
              className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors flex items-center gap-1 ${
                filterType === 'OUT'
                  ? 'bg-rose-600/30 border border-rose-500/50 text-rose-300'
                  : 'bg-[#0B1120] text-slate-400 hover:bg-slate-800'
              }`}
            >
              <ArrowDownRight className="w-3 h-3 text-rose-400" />
              <span>Saídas</span>
            </button>
            <button
              onClick={() => setFilterType('ADJUST')}
              className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors flex items-center gap-1 ${
                filterType === 'ADJUST'
                  ? 'bg-blue-600/30 border border-blue-500/50 text-blue-300'
                  : 'bg-[#0B1120] text-slate-400 hover:bg-slate-800'
              }`}
            >
              <RefreshCw className="w-3 h-3 text-blue-400" />
              <span>Ajustes</span>
            </button>
          </div>
        </div>

        {/* Logs Table / List */}
        <div className="flex-1 overflow-y-auto p-3 divide-y divide-slate-800/80">
          {filteredLogs.length === 0 ? (
            <div className="py-10 text-center text-slate-400 text-xs">
              Nenhuma movimentação encontrada com estes filtros.
            </div>
          ) : (
            filteredLogs.map((log) => {
              const isEntry = log.type === 'IN';
              const isExit = log.type === 'OUT';
              const isAdjust = log.type === 'ADJUST';

              return (
                <div key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className={`p-1.5 rounded-lg mt-0.5 ${
                      isEntry 
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                        : isExit 
                        ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30' 
                        : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                    }`}>
                      {isEntry && <ArrowUpRight className="w-3.5 h-3.5" />}
                      {isExit && <ArrowDownRight className="w-3.5 h-3.5" />}
                      {isAdjust && <RefreshCw className="w-3.5 h-3.5" />}
                    </div>

                    <div>
                      <div className="font-semibold text-white text-xs">
                        {log.product_name}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {log.reason || 'Sem observações'}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                        {formatDate(log.created_at)}
                      </div>
                    </div>
                  </div>

                  {/* Quantity stats */}
                  <div className="text-right shrink-0">
                    <div className={`text-xs font-bold font-mono ${
                      isEntry ? 'text-emerald-400' : isExit ? 'text-rose-400' : 'text-blue-400'
                    }`}>
                      {isEntry && `+${log.quantity_changed}`}
                      {isExit && `-${log.quantity_changed}`}
                      {isAdjust && `Alterado p/ ${log.new_quantity}`}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                      Saldo: {log.previous_quantity} → <strong className="text-white">{log.new_quantity}</strong>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-slate-800 bg-[#0B1120] text-right shrink-0">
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
