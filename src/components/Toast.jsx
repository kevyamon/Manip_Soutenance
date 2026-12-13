import React, { useEffect } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(onDismiss, 3400);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  const Icon = isSuccess ? CheckCircle2 : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md"
    >
      <div
        className={`flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-raised ${
          isSuccess
            ? 'bg-labo-700 border-labo-600 text-ink-inverted'
            : 'bg-pasteur-800 border-pasteur-700 text-ink-inverted'
        }`}
      >
        <Icon className="w-5 h-5 shrink-0" />
        <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fermer la notification"
          className="p-1 rounded-lg hover:bg-surface-card/15 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
