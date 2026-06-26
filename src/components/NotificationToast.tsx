import React, { useEffect } from "react";
import { CheckCircle2, XCircle, X } from "lucide-react";

interface NotificationToastProps {
  message: string;
  type?: "success" | "error";
  onClose: () => void;
  duration?: number;
}

export default function NotificationToast({
  message,
  type = "success",
  onClose,
  duration = 3000,
}: NotificationToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div
      className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border animate-in fade-in slide-in-from-top-4 duration-200 ${
        type === "success"
          ? "bg-emerald-50 border-emerald-200 text-emerald-800"
          : "bg-rose-50 border-rose-200 text-rose-800"
      }`}
      role="alert"
    >
      {type === "success" ? (
        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
      ) : (
        <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
      )}
      <span className="text-xs font-bold font-sans">{message}</span>
      <button
        onClick={onClose}
        className="p-0.5 hover:bg-black/5 rounded-md transition-colors text-slate-400 hover:text-slate-600"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
