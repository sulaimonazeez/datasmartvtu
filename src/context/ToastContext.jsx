import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { CheckCircle2, XCircle, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

let toastCount = 0;

const ICONS = {
  success: CheckCircle2,
  error:   XCircle,
  warning: AlertCircle,
  info:    Info,
};

const COLORS = {
  success: { border: "var(--success)", bg: "var(--success-bg)", text: "var(--success)" },
  error:   { border: "var(--error)",   bg: "var(--error-bg)",   text: "var(--error)"   },
  warning: { border: "var(--warning)", bg: "var(--warning-bg)", text: "var(--warning)" },
  info:    { border: "#3B82F6",        bg: "#EFF6FF",           text: "#2563EB"        },
};

const Toast = ({ id, type = "info", title, message, onRemove }) => {
  const col = COLORS[type] || COLORS.info;
  const Icon = ICONS[type] || Info;
  const [exiting, setExiting] = useState(false);

  const dismiss = useCallback(() => {
    setExiting(true);
    setTimeout(() => onRemove(id), 280);
  }, [id, onRemove]);

  useEffect(() => {
    const t = setTimeout(dismiss, 4500);
    return () => clearTimeout(t);
  }, [dismiss]);

  return (
    <div
      style={{
        background: "var(--bg2)",
        border: `1px solid var(--border)`,
        borderLeft: `4px solid ${col.border}`,
        borderRadius: "var(--r)",
        padding: "0.875rem 1rem",
        boxShadow: "var(--shadow-lg)",
        display: "flex",
        alignItems: "flex-start",
        gap: "0.75rem",
        minWidth: 280,
        maxWidth: 360,
        animation: exiting
          ? "toastSlideOut 0.28s ease forwards"
          : "toastSlideIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        pointerEvents: "all",
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: "var(--r-sm)",
          background: col.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={17} style={{ color: col.text }} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        {title && (
          <p style={{
            fontWeight: 700,
            fontSize: "0.85rem",
            color: "var(--text)",
            fontFamily: "var(--font-display)",
            marginBottom: message ? "0.15rem" : 0,
          }}>
            {title}
          </p>
        )}
        {message && (
          <p style={{ fontSize: "0.8rem", color: "var(--text2)", lineHeight: 1.45 }}>
            {message}
          </p>
        )}
      </div>

      <button
        onClick={dismiss}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "var(--text3)",
          padding: "2px",
          flexShrink: 0,
          display: "flex",
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = useCallback(({ type = "info", title, message }) => {
    const id = ++toastCount;
    setToasts(prev => [...prev.slice(-4), { id, type, title, message }]);
    return id;
  }, []);

  // Convenience methods
  toast.success = (title, message) => toast({ type: "success", title, message });
  toast.error   = (title, message) => toast({ type: "error",   title, message });
  toast.warning = (title, message) => toast({ type: "warning", title, message });
  toast.info    = (title, message) => toast({ type: "info",    title, message });

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        style={{
          position: "fixed",
          top: "1rem",
          right: "1rem",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
          pointerEvents: "none",
        }}
      >
        {toasts.map(t => (
          <Toast key={t.id} {...t} onRemove={remove} />
        ))}
      </div>
      <style>{`
        @keyframes toastSlideIn {
          from { opacity: 0; transform: translateX(24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes toastSlideOut {
          from { opacity: 1; transform: translateX(0); }
          to   { opacity: 0; transform: translateX(24px); }
        }
      `}</style>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};

export default ToastContext;
