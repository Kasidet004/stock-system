import React, { createContext, useContext, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastInput {
  type?: ToastType;
  title: string;
  description?: string;
  durationMs?: number;
}

interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  durationMs: number;
}

interface ToastContextValue {
  showToast: (toast: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title, description, durationMs = 3500 }: ToastInput) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description, durationMs }]);
      if (durationMs > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, durationMs);
      }
    },
    [dismissToast],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none print:hidden">
            {toasts.map((toast) => {
              const accentClass =
                toast.type === 'success'
                  ? 'border-l-emerald-500'
                  : toast.type === 'error'
                  ? 'border-l-rose-500'
                  : 'border-l-sky-500';
              const iconBgClass =
                toast.type === 'success'
                  ? 'bg-emerald-50 text-emerald-600'
                  : toast.type === 'error'
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-sky-50 text-sky-600';

              const progressBarClass =
                toast.type === 'success'
                  ? 'bg-emerald-500/80'
                  : toast.type === 'error'
                  ? 'bg-rose-500/80'
                  : 'bg-sky-500/80';

              return (
                <div
                  key={toast.id}
                  role="status"
                  className={`relative overflow-hidden pointer-events-auto bg-white/95 backdrop-blur-md rounded-xl border border-slate-200/90 border-l-4 ${accentClass} shadow-xl ring-1 ring-slate-900/5 p-3.5 flex items-start gap-3 animate-toast-in`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${iconBgClass}`}>
                    {toast.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : toast.type === 'error' ? (
                      <AlertCircle className="w-4 h-4" />
                    ) : (
                      <Info className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-slate-900 leading-snug">{toast.title}</div>
                    {toast.description && (
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-snug break-words">
                        {toast.description}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissToast(toast.id)}
                    aria-label="Dismiss"
                    className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  {toast.durationMs > 0 && (
                    <div
                      className={`absolute bottom-0 left-0 right-0 h-[2.5px] ${progressBarClass} animate-toast-progress`}
                      style={{ animationDuration: `${toast.durationMs}ms` }}
                    />
                  )}
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return ctx;
}
