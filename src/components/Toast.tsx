import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-1.5 max-w-xs w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto p-2.5 rounded-lg border shadow-lg flex items-start gap-2 transition-all animate-in slide-in-from-bottom-3 duration-150 ${
            t.type === 'success'
              ? 'bg-[#0F172A]/95 border-emerald-500/40 text-white'
              : t.type === 'error'
              ? 'bg-[#0F172A]/95 border-rose-500/40 text-white'
              : 'bg-[#0F172A]/95 border-blue-500/40 text-white'
          }`}
        >
          <div className="shrink-0 mt-0.5">
            {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            {t.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400" />}
            {t.type === 'info' && <Info className="w-4 h-4 text-blue-400" />}
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-white leading-tight">{t.title}</h4>
            {t.description && (
              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{t.description}</p>
            )}
          </div>

          <button
            onClick={() => onDismiss(t.id)}
            className="text-slate-500 hover:text-white p-0.5 rounded transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
