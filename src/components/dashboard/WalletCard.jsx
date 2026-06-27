import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Plus, History, TrendingUp } from "lucide-react";
import { useCountUp } from "../../hooks/useCountUp.js";
import { Shimmer } from "./Shimmer.jsx";
import { formatBalance } from "./dashboardConstants.jsx";

/**
 * Wallet balance card. Sits in normal document flow and is pulled up
 * over the hero with a fixed negative margin (see Dashboard.jsx) —
 * NOT absolutely positioned, so its real height never causes layout
 * shift or overlap regardless of how the balance/commission text wraps.
 */
const WalletCard = ({
  balance,
  commission,
  loading,
  balanceVisible,
  onToggleVisible,
  onAddMoney,
  onHistory,
}) => {
  // CRITICAL: pass balance directly — do NOT coalesce null to 0 here.
  // useCountUp has a null-reset guard that immediately zeros its internal
  // state when it receives null, preventing User A's balance from animating
  // on User B's screen. Using `balance ?? 0` destroys that guard by hiding
  // the null before the hook ever sees it.
  const animatedBalance = useCountUp(balance, { duration: 700 });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      style={{
        background: "var(--bg2)",
        borderRadius: "var(--r-xl)",
        padding: "1.5rem",
        boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        border: "1px solid var(--border)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.15rem" }}>
        <p style={{ fontSize: "0.75rem", color: "var(--text3)", fontWeight: 500 }}>Wallet Balance</p>
        <button
          onClick={onToggleVisible}
          aria-label={balanceVisible ? "Hide balance" : "Show balance"}
          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text3)", padding: "2px", display: "flex", alignItems: "center" }}
        >
          {balanceVisible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      {loading ? (
        <Shimmer style={{ height: 36, width: "65%", marginBottom: 4 }} />
      ) : (
        <AnimatePresence mode="wait">
          <motion.p
            key={balanceVisible ? "vis" : "hid"}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              fontFamily: "var(--font-display)", fontSize: "2.1rem",
              fontWeight: 800, color: "var(--text)",
              letterSpacing: "-0.03em", lineHeight: 1.15,
              fontVariantNumeric: "tabular-nums", // digits don't jitter sideways while counting up
            }}
          >
            {balanceVisible ? formatBalance(animatedBalance) : "₦ ••••••"}
          </motion.p>
        </AnimatePresence>
      )}

      {loading ? (
        <Shimmer style={{ height: 14, width: "40%", marginTop: 8, marginBottom: 20 }} />
      ) : (
        <p style={{ fontSize: "0.75rem", color: "var(--text3)", marginTop: "0.2rem", marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
          <TrendingUp size={11} style={{ color: "var(--success)" }} />
          Commission: ₦{Number(commission).toLocaleString()}
        </p>
      )}

      <div style={{ display: "flex", gap: "0.75rem" }}>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => { navigator.vibrate?.(8); onAddMoney(); }}
          className="btn btn-primary btn-sm"
          style={{ flex: 1, justifyContent: "center" }}
        >
          <Plus size={14} /> Add Money
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => { navigator.vibrate?.(8); onHistory(); }}
          className="btn btn-ghost btn-sm"
          style={{ flex: 1, justifyContent: "center" }}
        >
          <History size={14} /> History
        </motion.button>
      </div>
    </motion.div>
  );
};

export default WalletCard;
