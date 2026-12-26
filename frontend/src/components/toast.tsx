import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

type Variant = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  variant: Variant;
  message: string;
}

interface ToastContextType {
  show: (message: string, variant?: Variant) => void;
  toasts: ToastItem[];
}

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, variant: Variant = 'info') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, variant, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
  }, []);

  return (
    <ToastContext.Provider value={{ show, toasts }}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <Toast key={t.id} item={t} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function Toast({ item }: { item: ToastItem }) {
  const colors: Record<Variant, string> = {
    success: 'bg-sage/10 border-sage/30 text-sage-900',
    error: 'bg-terracotta/10 border-terracotta/30 text-terracotta-900',
    info: 'bg-charcoal/90 border-white/20 text-white',
  };
  return (
    <div
      className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded border text-sm shadow-lg backdrop-blur animate-in fade-in slide-in-from-right-4 duration-300 ${colors[item.variant]}`}
    >
      <span className="font-medium">{item.message}</span>
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
