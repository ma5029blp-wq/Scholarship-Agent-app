import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastNotice } from '../types/scholarship';

interface ToastContainerProps {
  toasts: ToastNotice[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const isSuccess = t.tone === 'success';
        const isWarn = t.tone === 'warning';
        const isError = t.tone === 'error';

        return (
          <div
            key={t.id}
            className={`animate-nav-fade rounded-xl border bg-white shadow-lg p-3.5 flex items-start gap-2.5 ${
              isError
                ? 'border-rose-200'
                : isWarn
                ? 'border-amber-200'
                : isSuccess
                ? 'border-emerald-200'
                : 'border-slate-200'
            }`}
          >
            {isError ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            ) : isWarn ? (
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            ) : isSuccess ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            )}

            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-slate-900">{t.title}</div>
              <div className="text-xs text-slate-600 mt-0.5 leading-snug">{t.message}</div>
            </div>

            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(t.id)}
              className="text-slate-400 hover:text-slate-700 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
