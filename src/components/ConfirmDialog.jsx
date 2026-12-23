import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onCancel, isDestructive = false }) {
  if (!message && !title) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 bg-[#14151f] border border-white/10 rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-5">
        <div className="flex items-start gap-3 mb-4">
          <div className={`mt-0.5 p-2 rounded-lg shrink-0 ${isDestructive ? 'bg-red-500/10 text-red-400' : 'bg-violet-500/10 text-violet-400'}`}>
            <AlertTriangle size={18} />
          </div>
          <div className="flex-1 min-w-0">
            {title && <h3 className="text-sm font-semibold text-white mb-1">{title}</h3>}
            <p className="text-xs text-slate-400 leading-relaxed">{message}</p>
          </div>
          <button onClick={onCancel} className="p-1 text-slate-500 hover:text-white transition-colors rounded-md hover:bg-white/5 shrink-0">
            <X size={15} />
          </button>
        </div>
        <div className="flex gap-2 justify-end">
          <button
            onClick={onCancel}
            className="px-3 py-1.5 text-xs text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg transition-all"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${isDestructive ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-violet-600 hover:bg-violet-500 text-white'}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
