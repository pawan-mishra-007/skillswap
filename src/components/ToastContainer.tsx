import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useSkillSwapStore } from '../store/useSkillSwapStore';
import { cn } from '../utils/cn';

export function ToastContainer() {
  const toasts = useSkillSwapStore((s) => s.toasts);
  const dismissToast = useSkillSwapStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'pointer-events-auto flex items-start gap-3 rounded-[16px] border bg-white p-3.5 shadow-xl transition-all duration-200',
            toast.variant === 'success' && 'border-[#35B8F4]',
            toast.variant === 'error' && 'border-[#FF647C]',
            toast.variant === 'info' && 'border-[#7047EB]/40',
          )}
        >
          {toast.variant === 'success' && (
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E6F7FF] text-[#0B6794]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          )}
          {toast.variant === 'error' && (
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFEFF2] text-[#FF647C]">
              <AlertCircle className="h-4 w-4" />
            </div>
          )}
          {toast.variant === 'info' && (
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F1EDFF] text-[#7047EB]">
              <Info className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="font-heading text-sm font-bold text-[#24213D]">
              {toast.title}
            </p>
            {toast.description && (
              <p className="mt-0.5 text-xs leading-relaxed text-[#524E6E]">
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="rounded-lg p-1 text-[#524E6E] hover:bg-[#F1EDFF] hover:text-[#24213D]"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
