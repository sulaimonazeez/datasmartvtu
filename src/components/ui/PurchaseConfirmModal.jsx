/**
 * PurchaseConfirmModal
 *
 * Shows a bottom sheet summary before the user enters their PIN.
 * Appears between "Buy" button and PIN modal.
 *
 * Props:
 *   open       — boolean
 *   onConfirm  — () => void  (proceed to PIN)
 *   onCancel   — () => void  (go back to edit)
 *   details    — { type, network, phone, plan, amount }
 */

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, Phone, Wifi, DollarSign, AlertTriangle } from "lucide-react";

const PurchaseConfirmModal = ({ open, onConfirm, onCancel, details }) => {
  if (!details) return null;

  const { type, network, phone, plan, amount } = details;

  const rows = [
    { label: "Service",   value: type },
    { label: "Network",   value: network?.toUpperCase() },
    { label: "Phone",     value: phone },
    ...(plan   ? [{ label: "Plan",   value: plan }]              : []),
    ...(amount ? [{ label: "Amount", value: `₦${Number(amount).toLocaleString()}` }] : []),
  ].filter(r => r.value);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed", inset: 0, zIndex: 300,
            display: "flex", alignItems: "flex-end", justifyContent: "center",
            fontFamily: "var(--font-body)",
          }}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            style={{
              position: "absolute", inset: 0,
              background: "rgba(0,0,0,0.55)",
              backdropFilter: "blur(6px)",
            }}
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={e => e.stopPropagation()}
            style={{
              position: "relative", zIndex: 10,
              width: "100%", maxWidth: 480,
              background: "var(--bg2)",
              borderRadius: "24px 24px 0 0",
              boxShadow: "0 -12px 48px rgba(0,0,0,0.2)",
              overflow: "hidden",
              borderTop: "1px solid var(--border)",
            }}
          >
            {/* Top bar */}
            <div style={{ height: 4, background: "linear-gradient(90deg, var(--primary), #FFD166)" }} />

            <div style={{ padding: "1.5rem 1.75rem 2rem" }}>
              {/* Handle */}
              <div style={{
                width: 40, height: 4, background: "var(--border)",
                borderRadius: 4, margin: "0 auto 1.25rem",
              }} />

              {/* Close */}
              <button
                onClick={onCancel}
                style={{
                  position: "absolute", top: "1.25rem", right: "1.25rem",
                  background: "var(--bg3)", border: "none", borderRadius: "50%",
                  width: 32, height: 32, display: "flex",
                  alignItems: "center", justifyContent: "center",
                  cursor: "pointer", color: "var(--text2)",
                }}
              >
                <X size={15} />
              </button>

              {/* Title */}
              <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
                <div style={{
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  width: 56, height: 56, borderRadius: "50%",
                  background: "var(--primary-dim)",
                  border: "2px solid var(--border2)",
                  marginBottom: "0.875rem",
                }}>
                  <CheckCircle2 size={26} style={{ color: "var(--primary)" }} />
                </div>
                <h2 style={{
                  fontFamily: "var(--font-display)", fontWeight: 800,
                  fontSize: "1.15rem", color: "var(--text)", margin: "0 0 0.25rem",
                }}>
                  Confirm Purchase
                </h2>
                <p style={{ fontSize: "0.82rem", color: "var(--text3)", margin: 0 }}>
                  Please verify the details below before proceeding
                </p>
              </div>

              {/* Details card */}
              <div style={{
                background: "var(--bg)", border: "1.5px solid var(--border)",
                borderRadius: "var(--r-lg)", overflow: "hidden",
                marginBottom: "1.25rem",
              }}>
                {rows.map((row, i) => (
                  <div
                    key={row.label}
                    style={{
                      display: "flex", justifyContent: "space-between",
                      alignItems: "center", padding: "0.875rem 1.1rem",
                      borderBottom: i < rows.length - 1 ? "1px solid var(--border)" : "none",
                    }}
                  >
                    <span style={{ fontSize: "0.82rem", color: "var(--text3)", fontWeight: 500 }}>
                      {row.label}
                    </span>
                    <span style={{
                      fontSize: "0.88rem", fontWeight: 700, color: "var(--text)",
                      fontFamily: row.label === "Phone" ? "monospace" : "inherit",
                      letterSpacing: row.label === "Phone" ? "0.05em" : "normal",
                    }}>
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Warning */}
              <div style={{
                display: "flex", alignItems: "flex-start", gap: "0.6rem",
                background: "#FFFBEB", border: "1.5px solid #FDE68A",
                borderRadius: "var(--r-lg)", padding: "0.85rem 1rem",
                marginBottom: "1.5rem",
              }}>
                <AlertTriangle size={15} style={{ color: "#D97706", marginTop: 2, flexShrink: 0 }} />
                <p style={{ fontSize: "0.78rem", color: "#92400E", lineHeight: 1.6, margin: 0 }}>
                  Make sure the phone number is correct. Data delivered to a wrong number cannot be reversed.
                </p>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button
                  onClick={onCancel}
                  className="btn btn-ghost"
                  style={{ flex: 1, justifyContent: "center" }}
                >
                  Edit
                </button>
                <motion.button
                  onClick={onConfirm}
                  whileHover={{ translateY: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn btn-primary"
                  style={{ flex: 2, justifyContent: "center" }}
                >
                  <CheckCircle2 size={16} /> Confirm & Enter PIN
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PurchaseConfirmModal;
