import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Copy, CheckCircle2 } from "lucide-react";

const ReferralBanner = ({ refCode, copied, onCopy }) => {
  if (!refCode) return null;

  return (
    <div
      style={{
        marginTop: "1.5rem",
        background: "linear-gradient(135deg, #FFF7ED, #FFF1D6)",
        border: "1px solid var(--border2)",
        borderRadius: "var(--r-lg)",
        padding: "1.1rem 1.25rem",
        display: "flex", alignItems: "center", gap: "0.875rem",
      }}
    >
      <div style={{ width: 44, height: 44, borderRadius: "var(--r)", background: "var(--primary-dim)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Sparkles size={20} style={{ color: "var(--primary-dark)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.85rem", color: "var(--text)", marginBottom: "0.15rem" }}>
          Earn ₦100 per referral
        </p>
        <p style={{ fontSize: "0.72rem", color: "var(--text2)", fontFamily: "monospace", letterSpacing: "0.06em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {refCode}
        </p>
      </div>
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => { navigator.vibrate?.(8); onCopy(); }}
        style={{
          background: copied ? "var(--success-bg)" : "var(--primary-dim)",
          border: `1px solid ${copied ? "#BBF7D0" : "var(--border2)"}`,
          borderRadius: "var(--r-sm)", padding: "0.5rem 0.75rem",
          cursor: "pointer", display: "flex", alignItems: "center", gap: "0.35rem",
          color: copied ? "var(--success)" : "var(--primary-dark)",
          fontSize: "0.75rem", fontWeight: 700, flexShrink: 0, transition: "all 0.2s",
        }}
      >
        {copied ? <><CheckCircle2 size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
      </motion.button>
    </div>
  );
};

export default ReferralBanner;
