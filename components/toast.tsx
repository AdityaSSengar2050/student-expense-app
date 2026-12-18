'use client';

import { useEffect } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export type ToastMessage = {
  id: number;
  text: string;
  tone?: 'success' | 'info';
};

type ToastProps = {
  toast: ToastMessage | null;
  onDismiss: () => void;
};

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, 3200);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isInfo = toast.tone === 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-900 dark:text-gray-100 animate-fadeIn max-w-sm"
    >
      {isInfo ? (
        <Info className="h-4 w-4 text-primary-500 shrink-0" />
      ) : (
        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
      )}
      <span className="flex-1">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-0.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
