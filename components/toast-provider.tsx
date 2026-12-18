"use client";

import { createContext, useContext, useRef, useState } from "react";
import { CheckCircle, Info, WarningCircle, X } from "@phosphor-icons/react";

const icons = { success: CheckCircle, error: WarningCircle, info: Info };
type Variant = keyof typeof icons;
type Toast = { id: number; title: string; description?: string; variant: Variant };
type ToastApi = Record<Variant, (title: string, description?: string) => void>;
const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const dismiss = (id: number) => setToasts((current) => current.filter((item) => item.id !== id));
  const push = (variant: Variant) => (title: string, description?: string) => {
    const id = nextId.current++;
    setToasts((current) => [...current.slice(-2), { id, title, description, variant }]);
    window.setTimeout(() => dismiss(id), 4500);
  };
  return (
    <ToastContext.Provider value={{ success: push("success"), error: push("error"), info: push("info") }}>
      {children}
      <div className="notifications" aria-live="polite">
        {toasts.map(({ id, title, description, variant }) => {
          const Icon = icons[variant];
          return (
            <div key={id} className="panel notification">
              <Icon size={22} aria-hidden />
              <div>
                <strong>{title}</strong>
                {description && <p>{description}</p>}
              </div>
              <button className="icon-button" onClick={() => dismiss(id)} aria-label="Dismiss notification">
                <X />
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
  if (!context) throw new Error("Missing ToastProvider");
  return context;
}
