// src/components/dashboard/GiveawayModal.jsx
//
// One-time modal that appears on the dashboard when there's an active
// giveaway campaign the user hasn't claimed or dismissed yet.
//
// Dismissal is stored in localStorage keyed by campaign ID so:
//   - Dismissing once = never shows again for THAT campaign
//   - New campaign = modal appears fresh automatically
//   - Already claimed = modal never shows

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, X, Clock, Users, Sparkles, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

// ── Helpers ───────────────────────────────────────────────────────────────

const fmt = (n) =>
  `₦${Number(n || 0).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

const timeLeft = (endTime) => {
  const diff = new Date(endTime).getTime() - Date.now();
  if (diff <= 0) return null;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 24) return `${Math.floor(h / 24)}d left`;
  if (h > 0)  return `${h}h ${m}m left`;
  return `${m}m left`;
};

const rewardLabel = (type, amount, campaign) => {
  if (type === "AIRTIME")       return `₦${Number(amount).toLocaleString()} Free Airtime`;
  if (type === "DATA")          return campaign?.data_plan?.label || "Free Data Bundle";
  return `₦${Number(amount).toLocaleString()} Wallet Credit`;
};

const rewardColor = (type) => {
  if (type === "AIRTIME") return "#F97316";
  if (type === "DATA")    return "#06b6d4";
  return "#6366f1";
};

const STORAGE_KEY = (id) => `paystar_giveaway_seen_${id}`;

// ── Component ─────────────────────────────────────────────────────────────

const GiveawayModal = ({ campaign, alreadyClaimed }) => {
  const navigate    = useNavigate();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!campaign) return;
    if (alreadyClaimed) return;

    // Don't show if user already dismissed this specific campaign
    const dismissed = localStorage.getItem(STORAGE_KEY(campaign._id));
    if (dismissed) return;

    // Delay 1.5s so dashboard loads first — feels natural, not aggressive
    const timer = setTimeout(() => setShow(true), 1500);
    return () => clearTimeout(timer);
  }, [campaign, alreadyClaimed]);

  const dismiss = () => {
    // Remember dismissal for this campaign
    if (campaign?._id) {
      localStorage.setItem(STORAGE_KEY(campaign._id), "1");
    }
    setShow(false);
  };

  const handleClaim = () => {
    dismiss();
    navigate("/giveaway");
  };

  if (!campaign) return null;

  const type      = campaign.reward_type || "WALLET_CREDIT";
  const color     = rewardColor(type);
  const remaining = Math.max((campaign.total_winners || 0) - (campaign.claimed_count || 0), 0);
  const pct       = campaign.total_winners > 0
    ? Math.min((campaign.claimed_count / campaign.total_winners) * 100, 100)
    : 0;
  const timeStr   = timeLeft(campaign.end_time);

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
            style={{
              position: "fixed", inset: 0, zIndex: 999,
              background: "rgba(0,0,0,0.55)",
              backdropFilter: "blur(4px)",
            }}
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, y: 80, scale: 0.95 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{   opacity: 0, y: 80,  scale: 0.95 }}
            transition={{ type: "spring", damping: 24, stiffness: 260 }}
            style={{
              position: "fixed",
              bottom: 0, left: 0, right: 0,
              zIndex: 1000,
              margin: "0 auto",
              maxWidth: 480,
              background: "var(--bg2)",
              borderRadius: "var(--r-xl) var(--r-xl) 0 0",
              overflow: "hidden",
              boxShadow: "0 -8px 40px rgba(0,0,0,0.3)",
            }}
          >
            {/* Top gradient accent */}
            <div style={{
              height: 5,
              background: `linear-gradient(90deg, ${color}, #FB923C, ${color})`,
            }} />

            {/* Dismiss button */}
            <button
              onClick={dismiss}
              style={{
                position: "absolute", top: 16, right: 16,
                width: 32, height: 32, borderRadius: "50%",
                background: "var(--bg3)", border: "none",
                cursor: "pointer", zIndex: 2,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <X size={15} style={{ color: "var(--text3)" }} />
            </button>

            <div style={{ padding: "1.25rem 1.5rem 2rem" }}>

              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.875rem", marginBottom: "1.25rem" }}>
                <div style={{
                  width: 52, height: 52, borderRadius: "var(--r)",
                  background: `linear-gradient(135deg, ${color}, #FB923C)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: `0 6px 20px ${color}40`,
                }}>
                  <Gift size={24} color="#fff" />
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.2rem" }}>
                    <span style={{
                      fontSize: "0.62rem", fontWeight: 800,
                      background: "var(--success-bg)", color: "var(--success)",
                      borderRadius: 100, padding: "0.15rem 0.5rem",
                      textTransform: "uppercase", letterSpacing: "0.06em",
                      display: "inline-flex", alignItems: "center", gap: 4,
                    }}>
                      <span style={{
                        width: 5, height: 5, borderRadius: "50%",
                        background: "var(--success)", display: "inline-block",
                        animation: "gw-pulse 2s infinite",
                      }} />
                      Live Now
                    </span>
                  </div>
                  <p style={{
                    fontFamily: "var(--font-display)", fontWeight: 800,
                    fontSize: "1.05rem", color: "var(--text)", lineHeight: 1.2,
                  }}>
                    {campaign.title}
                  </p>
                </div>
              </div>

              {/* Reward highlight */}
              <div style={{
                background: `${color}12`,
                border: `1.5px solid ${color}30`,
                borderRadius: "var(--r-lg)",
                padding: "1rem 1.25rem",
                marginBottom: "1.1rem",
                display: "flex", alignItems: "center", gap: "0.875rem",
              }}>
                <Sparkles size={20} style={{ color, flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: "0.72rem", color: "var(--text3)", fontWeight: 500 }}>
                    You could win
                  </p>
                  <p style={{
                    fontSize: "1.35rem", fontWeight: 800, color,
                    fontFamily: "var(--font-display)", lineHeight: 1.1,
                  }}>
                    {rewardLabel(type, campaign.reward_amount, campaign)}
                  </p>
                </div>
              </div>

              {/* Stats row */}
              <div style={{
                display: "grid", gridTemplateColumns: "1fr 1fr",
                gap: "0.625rem", marginBottom: "1.1rem",
              }}>
                <div style={{
                  background: "var(--bg3)", borderRadius: "var(--r)",
                  padding: "0.7rem 0.875rem",
                  display: "flex", alignItems: "center", gap: "0.5rem",
                }}>
                  <Users size={14} style={{ color: "var(--text3)", flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: "0.65rem", color: "var(--text3)" }}>Slots left</p>
                    <p style={{
                      fontSize: "0.9rem", fontWeight: 800,
                      color: remaining <= 10 ? "var(--error)" : "var(--text)",
                      fontFamily: "var(--font-display)",
                    }}>
                      {remaining.toLocaleString()}
                    </p>
                  </div>
                </div>

                {timeStr && (
                  <div style={{
                    background: "var(--bg3)", borderRadius: "var(--r)",
                    padding: "0.7rem 0.875rem",
                    display: "flex", alignItems: "center", gap: "0.5rem",
                  }}>
                    <Clock size={14} style={{ color: "var(--text3)", flexShrink: 0 }} />
                    <div>
                      <p style={{ fontSize: "0.65rem", color: "var(--text3)" }}>Ends in</p>
                      <p style={{
                        fontSize: "0.9rem", fontWeight: 800,
                        color: "var(--text)", fontFamily: "var(--font-display)",
                      }}>
                        {timeStr}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Progress bar */}
              <div style={{ marginBottom: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--text3)" }}>
                    {(campaign.claimed_count || 0).toLocaleString()} claimed
                  </span>
                  <span style={{ fontSize: "0.72rem", fontWeight: 700, color }}>
                    {Math.round(pct)}% filled
                  </span>
                </div>
                <div style={{ height: 6, background: "var(--bg3)", borderRadius: 100, overflow: "hidden" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
                    style={{
                      height: "100%", borderRadius: 100,
                      background: `linear-gradient(90deg, ${color}, #FB923C)`,
                    }}
                  />
                </div>
              </div>

              {/* CTA buttons */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleClaim}
                style={{
                  width: "100%",
                  padding: "0.95rem",
                  borderRadius: "var(--r-lg)",
                  border: "none",
                  background: `linear-gradient(135deg, ${color}, #FB923C)`,
                  color: "#fff",
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: "0.95rem",
                  cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                  boxShadow: `0 6px 20px ${color}40`,
                  marginBottom: "0.625rem",
                }}
              >
                <Gift size={16} />
                Claim My Reward
                <ChevronRight size={16} />
              </motion.button>

              <button
                onClick={dismiss}
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  borderRadius: "var(--r-lg)",
                  border: "none",
                  background: "none",
                  color: "var(--text3)",
                  fontSize: "0.83rem",
                  cursor: "pointer",
                  fontFamily: "var(--font-body)",
                }}
              >
                Maybe later
              </button>
            </div>
          </motion.div>

          <style>{`
            @keyframes gw-pulse {
              0%, 100% { opacity: 1; }
              50%       { opacity: 0.35; }
            }
          `}</style>
        </>
      )}
    </AnimatePresence>
  );
};

export default GiveawayModal;
