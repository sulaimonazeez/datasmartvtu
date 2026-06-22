import React from "react";
import { motion } from "framer-motion";
import { Bell } from "lucide-react";
import { getGreeting } from "./dashboardConstants.jsx";

/**
 * The orange hero band: avatar, greeting, and notification bell.
 * Pulled out of Dashboard.jsx so the wallet card's overlap math
 * (see WalletCard's wrapper) has a single, isolated thing to clear —
 * easier to reason about than when it was buried in one 400-line file.
 */
const HeroHeader = ({ firstName, notifCount, onAvatarClick, onBellClick }) => (
  <div
    style={{
      background: "linear-gradient(135deg, var(--primary) 0%, #C2410C 100%)",
      padding: "1.1rem 1.25rem 4.5rem",
      position: "relative",
      overflow: "hidden",
    }}
  >
    {/* Decorative circles — purely visual */}
    <div style={{ position: "absolute", top: "-60%", right: "-15%", width: 260, height: 260, background: "rgba(255,255,255,0.07)", borderRadius: "50%", pointerEvents: "none" }} />
    <div style={{ position: "absolute", bottom: "-40%", left: "-10%", width: 180, height: 180, background: "rgba(255,255,255,0.05)", borderRadius: "50%", pointerEvents: "none" }} />

    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: 480, margin: "0 auto", position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <motion.div
          whileTap={{ scale: 0.9 }}
          onClick={onAvatarClick}
          style={{
            width: 42, height: 42, borderRadius: "50%",
            background: "rgba(255,255,255,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", border: "2px solid rgba(255,255,255,0.45)",
            color: "#fff", fontWeight: 800, fontSize: "1rem",
            fontFamily: "var(--font-display)", userSelect: "none",
          }}
        >
          {firstName?.[0]?.toUpperCase()}
        </motion.div>
        <div>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.72rem" }}>{getGreeting()} 👋</p>
          <p style={{ color: "#fff", fontWeight: 700, fontSize: "0.95rem", fontFamily: "var(--font-display)" }}>{firstName}</p>
        </div>
      </div>

      <motion.button
        whileTap={{ scale: 0.88 }}
        onClick={onBellClick}
        aria-label="Notifications"
        style={{
          width: 42, height: 42, borderRadius: "50%",
          background: "rgba(255,255,255,0.2)", border: "none",
          cursor: "pointer", display: "flex", alignItems: "center",
          justifyContent: "center", color: "#fff", position: "relative",
        }}
      >
        <Bell size={18} />
        {notifCount > 0 && (
          <span
            style={{
              position: "absolute", top: 2, right: 2,
              minWidth: 16, height: 16, padding: "0 3px",
              borderRadius: "999px",
              background: "#FCD34D",
              border: "1.5px solid rgba(194,65,12,0.8)",
              color: "#7C2D12",
              fontSize: "0.6rem", fontWeight: 800,
              display: "flex", alignItems: "center", justifyContent: "center",
              lineHeight: 1,
            }}
          >
            {notifCount > 9 ? "9+" : notifCount}
          </span>
        )}
      </motion.button>
    </div>
  </div>
);

export default HeroHeader;
