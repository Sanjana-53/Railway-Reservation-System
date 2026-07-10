import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../utils/cn";

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur p-5", className)}>
      {children}
    </div>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  const variants: Record<string, string> = {
    primary: "bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-lg shadow-emerald-500/20",
    secondary: "bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700",
    ghost: "bg-transparent hover:bg-slate-800 text-slate-200",
    danger: "bg-rose-600 hover:bg-rose-500 text-white",
  };
  return (
    <button
      {...rest}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm transition disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        className
      )}
    >
      {children}
    </button>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  const { label, error, className, ...rest } = props;
  return (
    <label className="block">
      {label && <span className="text-xs font-medium text-slate-400 mb-1 block">{label}</span>}
      <input
        {...rest}
        className={cn(
          "w-full rounded-xl bg-slate-950/60 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 transition",
          error && "border-rose-500/70 focus:border-rose-500",
          className
        )}
      />
      {error && <span className="text-xs text-rose-400 mt-1 block">{error}</span>}
    </label>
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  const { label, className, children, ...rest } = props;
  return (
    <label className="block">
      {label && <span className="text-xs font-medium text-slate-400 mb-1 block">{label}</span>}
      <select
        {...rest}
        className={cn(
          "w-full rounded-xl bg-slate-950/60 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 transition",
          className
        )}
      >
        {children}
      </select>
    </label>
  );
}

export function Badge({ status }: { status: "CONFIRMED" | "WAITING" | "CANCELLED" | string }) {
  const map: Record<string, string> = {
    CONFIRMED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    WAITING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    CANCELLED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    admin: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    user: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", map[status] || "bg-slate-700 text-slate-200 border-slate-600")}>
      {status}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  const sizes: Record<string, string> = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className={cn("w-full rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl", sizes[size])} onClick={(e) => e.stopPropagation()}>
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
            <h3 className="text-base font-semibold text-slate-100">{title}</h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon?: React.ReactNode; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      {icon && <div className="mb-4 text-slate-500">{icon}</div>}
      <h3 className="text-base font-semibold text-slate-200">{title}</h3>
      {description && <p className="text-sm text-slate-500 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-14 w-full" />
      ))}
    </div>
  );
}

export function Toast({ message, type = "info", onClose }: { message: string; type?: "info" | "success" | "error"; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3200);
    return () => clearTimeout(t);
  }, [onClose]);
  const color = type === "success" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
    : type === "error" ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
    : "border-sky-500/40 bg-sky-500/10 text-sky-200";
  return (
    <div className={cn("fixed bottom-6 right-6 z-[60] rounded-xl border px-4 py-3 text-sm shadow-xl animate-fade-in", color)}>
      {message}
    </div>
  );
}

// Tiny toast bus
type ToastItem = { id: number; message: string; type: "info" | "success" | "error" };
let toastId = 0;
let toastSubs: ((t: ToastItem) => void)[] = [];
export function pushToast(message: string, type: "info" | "success" | "error" = "info") {
  const t: ToastItem = { id: ++toastId, message, type };
  toastSubs.forEach((s) => s(t));
}
export function useToasts() {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  React.useEffect(() => {
    const sub = (t: ToastItem) => setItems((arr) => [...arr, t]);
    toastSubs.push(sub);
    return () => {
      toastSubs = toastSubs.filter((x) => x !== sub);
    };
  }, []);
  const dismiss = (id: number) => setItems((arr) => arr.filter((x) => x.id !== id));
  return { items, dismiss };
}
