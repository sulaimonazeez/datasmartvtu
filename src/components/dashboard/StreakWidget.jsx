import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Flame, Gift, Sparkles } from "lucide-react";

const StreakWidget = ({ streak }) => {
  const navigate = useNavigate();
  if (!streak) return null;

  const { current_streak = 0, streak_target = 7, pending_rewards = 0, min_purchase_amount = 400 } = streak;
  const pct = Math.min(100, (current_streak / streak_target) * 100);
  const days = Array.from({ length: streak_target }, (_, i) => i < current_streak);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      style={{
        marginTop: "1.5rem",
        background: "linear-gradient(135deg, #1C1917 0%, #3F1D0F 100%)",
        borderRadius: "var(--r-xl)",
        padding: "1.25rem 1.25rem 1.4rem",
        position: "relative",
        overflow: "hidden",
        boxShadow: "0 4px 24px rgba(249,115,22,0.18)",
      }}
    >
      {/* ambient glow */}
      <motion.div
        animate={{ opacity: [0.4, 0.75, 0.4], scale: [1, 1.15, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute", top: -30, right: -30,
          width: 140, height: 140, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(249,115,22,0.5), transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem", position: "relative" }}>
        <motion.div
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          style={{
            width: 46, height: 46, borderRadius: "var(--r)",
            background: "rgba(249,115,22,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}
        >
          <Flame size={22} style={{ color: "#FB923C" }} />
        </motion.div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.95rem", color: "#fff", marginBottom: "0.1rem" }}>
            {current_streak} day{current_streak === 1 ? "" : "s"} streak
          </p>
          <p style={{ fontSize: "0.74rem", color: "rgba(255,255,255,0.65)" }}>
            Spend ₦{min_purchase_amount}+ today to keep it alive
          </p>
        </div>
      </div>

      {/* day pips */}
      <div style={{ display: "flex", gap: "0.35rem", marginBottom: "0.9rem" }}>
        {days.map((filled, i) => (
          <motion.div
            key={i}
            initial={{ scaleY: 0.3, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            style={{
              flex: 1, height: 8, borderRadius: 999,
              background: filled ? "linear-gradient(90deg, #F97316, #FB923C)" : "rgba(255,255,255,0.12)",
            }}
          />
        ))}
      </div>

      <p style={{
        fontSize: "0.73rem", color: "rgba(255,255,255,0.75)",
        marginBottom: "0.9rem", lineHeight: 1.4,
      }}>
        {pending_rewards > 0
          ? "You've unlocked free 300MB data — claim it below 🎉"
          : `Complete ${streak_target} days in a row to unlock free 300MB data.`}
      </p>

      {pending_rewards > 0 && (
        <motion.button
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.15 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { navigator.vibrate?.(10); navigate("/streak/claim"); }}
          style={{
            width: "100%",
            background: "#fff",
            border: "none",
            borderRadius: "var(--r-sm)",
            padding: "0.7rem 0.75rem",
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: "0.45rem",
            color: "#C2410C",
            fontSize: "0.82rem", fontWeight: 800,
            position: "relative",
          }}
        >
          <motion.span
            animate={{ rotate: [0, -12, 12, -8, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2 }}
            style={{ display: "inline-flex" }}
          >
            <Gift size={15} />
          </motion.span>
          Claim your free 300MB!
          <motion.span
            animate={{ opacity: [0, 1, 0], scale: [0.8, 1.3, 0.8] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            style={{ position: "absolute", right: 12, display: "inline-flex", color: "#F97316" }}
          >
            <Sparkles size={13} />
          </motion.span>
        </motion.button>
      )}
    </motion.div>
  );
};

export default StreakWidget;
