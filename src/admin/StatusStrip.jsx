// src/admin/StatusStrip.jsx
//
// The signature element of the admin panel: a sticky, plain-language
// pulse of the system's health. Not a KPI card grid — a single line,
// like a teller's daily log, that answers "is everything okay right
// now" at a glance, with each segment clickable straight into the
// relevant filtered view.

import React from "react";
import { useNavigate } from "react-router-dom";

const fmt = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;

const Segment = ({ label, value, color, onClick }) => (
  <button
    onClick={onClick}
    disabled={!onClick}
    style={{
      display: "flex", alignItems: "baseline", gap: "0.4rem",
      background: "none", border: "none", cursor: onClick ? "pointer" : "default",
      padding: "0.3rem 0.7rem", borderRadius: 8,
      transition: "background 0.15s",
    }}
    onMouseEnter={(e) => onClick && (e.currentTarget.style.background = "rgba(255,255,255,0.04)")}
    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
  >
    <span style={{
      fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: "0.88rem",
      color: color || "#e2e8f0",
    }}>
      {value}
    </span>
    <span style={{ fontSize: "0.72rem", color: "rgba(148,163,184,0.55)", fontWeight: 500 }}>
      {label}
    </span>
  </button>
);

const StatusStrip = ({ revenueToday, txToday, failedCount, flaggedCount, live = true }) => {
  const navigate = useNavigate();

  return (
    <div style={{
      position: "sticky", top: 62, zIndex: 90,
      background: "rgba(13,13,20,0.92)", backdropFilter: "blur(10px)",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      padding: "0.55rem 1.5rem",
      display: "flex", alignItems: "center", gap: "0.25rem", flexWrap: "wrap",
      fontFamily: "'Inter', sans-serif",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.7rem", marginRight: "0.25rem" }}>
        <span style={{
          width: 7, height: 7, borderRadius: "50%",
          background: live ? "#22c55e" : "#64748b",
          boxShadow: live ? "0 0 0 3px rgba(34,197,94,0.18)" : "none",
        }} />
        <span style={{ fontSize: "0.72rem", fontWeight: 700, color: live ? "#4ade80" : "rgba(148,163,184,0.6)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          {live ? "Live" : "Offline"}
        </span>
      </div>

      <div style={{ width: 1, height: 16, background: "rgba(255,255,255,0.08)" }} />

      <Segment label="today" value={fmt(revenueToday)} onClick={() => navigate("/admin/analytics")} />
      <Segment label="transactions" value={txToday ?? "—"} onClick={() => navigate("/admin/Transaction")} />

      {failedCount > 0 && (
        <Segment
          label="failed"
          value={failedCount}
          color="#f87171"
          onClick={() => navigate("/admin/Transaction?status=failed")}
        />
      )}

      {flaggedCount > 0 && (
        <Segment
          label={`flagged referral${flaggedCount !== 1 ? "s" : ""}`}
          value={flaggedCount}
          color="#fbbf24"
          onClick={() => navigate("/admin/referrals")}
        />
      )}
    </div>
  );
};

export default StatusStrip;
