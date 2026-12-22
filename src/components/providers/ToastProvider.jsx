"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const STYLES = {
  success:
    "border-emerald-500/30 bg-surface text-text [&_.icon]:text-emerald-600 dark:[&_.icon]:text-emerald-400",
  error:
    "border-rose-500/30 bg-surface text-text [&_.icon]:text-rose-600 dark:[&_.icon]:text-rose-400",
  info: "border-brand/40 bg-surface text-text [&_.icon]:text-brand-strong",
};

// A tiny global toast system: call toast("Saved!") or toast("Failed", "error")
// from any client component.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const removeToast = useCallback((id) => {
    setToasts((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message, type = "success", duration = 4200) => {
      counter.current += 1;
      const id = counter.current;
      setToasts((previous) => [...previous, { id, message, type }]);
      setTimeout(() => removeToast(id), duration);
      return id;
    },
    [removeToast],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[min(92vw,380px)] flex-col gap-2.5"
      >
        {toasts.map((item) => {
          const Icon = ICONS[item.type] || Info;
          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex animate-scale-in items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-lift ${STYLES[item.type] || STYLES.info}`}
            >
              <Icon className="icon mt-0.5 h-5 w-5 shrink-0" />
              <p className="flex-1 text-sm font-medium leading-relaxed">
                {item.message}
              </p>
              <button
                type="button"
                onClick={() => removeToast(item.id)}
                className="rounded-full p-1 text-muted transition-colors hover:bg-surface-2 hover:text-text"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return context;
}
