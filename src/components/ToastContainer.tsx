import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { ToastMessage } from '../types/wallpaper';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  position?: 'bottom-right' | 'top-right';
}

export function ToastContainer({
  toasts,
  onDismiss,
  position = 'bottom-right',
}: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className={`fixed right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none ${
        position === 'top-right' ? 'top-[76px]' : 'bottom-5'
      }`}
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-toast-in pointer-events-auto glass-dock rounded-xl px-4 py-3.5 flex items-start gap-3 text-left"
        >
          <div className="mt-0.5 shrink-0">
            {toast.type === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
            {toast.type === 'info' && <Info className="w-4 h-4 text-sky-400" />}
            {toast.type === 'error' && (
              <AlertCircle className="w-4 h-4 text-rose-400" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-zinc-100 leading-snug">
              {toast.title}
            </p>
            {toast.description && (
              <p className="text-[12px] text-zinc-400 mt-0.5 leading-relaxed font-mono-tech">
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="text-zinc-500 hover:text-zinc-200 transition-colors p-0.5 rounded"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
