import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export function Toast({ toast, onClose }) {
  if (!toast) return null;
  const isError = toast.type === 'error';

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all bg-white border-slate-200">
      {isError ? (
        <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
      ) : (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
      )}
      <p className="text-sm font-medium text-slate-800">{toast.message}</p>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        aria-label="Close notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
