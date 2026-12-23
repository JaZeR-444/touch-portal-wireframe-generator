import React, { useState, useCallback } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const ICONS = { success: CheckCircle, error: AlertCircle, info: Info };
const COLORS = {
  success: 'bg-emerald-600/90 border-emerald-500/40',
  error:   'bg-red-600/90 border-red-500/40',
  info:    'bg-violet-600/90 border-violet-500/40',
};

export function useToastQueue() {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((msg, type = 'success', duration = 2500) => {
    const id = Math.random().toString(36).substr(2, 6);
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
    return id;
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return { toasts, showToast, dismissToast };
}

export default function ToastQueue({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[500] flex flex-col gap-2 items-center pointer-events-none">
      {toasts.map(({ id, msg, type = 'success' }) => {
        const Icon = ICONS[type] || CheckCircle;
        return (
          <div
            key={id}
            className={`flex items-center gap-2 px-4 py-2.5 backdrop-blur border text-white text-xs font-semibold rounded-xl shadow-xl animate-fade-in pointer-events-auto ${COLORS[type] || COLORS.success}`}
          >
            <Icon size={14} />
            <span>{msg}</span>
            <button onClick={() => onDismiss(id)} className="ml-1 opacity-60 hover:opacity-100 transition-opacity">
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
