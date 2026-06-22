import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight, History } from "lucide-react";
import { ShimmerTxRow } from "./Shimmer.jsx";
import { txIcon, txBadge, txIconBg } from "./dashboardConstants.jsx";

const TransactionList = ({ loading, transactions, onRowClick }) => (
  <section style={{ marginTop: "1.5rem", marginBottom: "1rem" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
      <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.9rem", color: "var(--text)" }}>
        Recent Transactions
      </p>
      <Link to="/history" style={{ fontSize: "0.78rem", color: "var(--primary)", fontWeight: 600, textDecoration: "none", display: "flex", alignItems: "center", gap: "0.2rem" }}>
        See all <ChevronRight size={14} />
      </Link>
    </div>

    {loading ? (
      Array.from({ length: 3 }).map((_, i) => <ShimmerTxRow key={i} />)
    ) : transactions.length === 0 ? (
      <div style={{ textAlign: "center", padding: "2.5rem 0", color: "var(--text3)" }}>
        <History size={32} style={{ margin: "0 auto 0.5rem", opacity: 0.35, display: "block" }} />
        <p style={{ fontSize: "0.85rem", fontWeight: 500 }}>No transactions yet</p>
        <p style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>Make your first purchase to see it here</p>
      </div>
    ) : (
      transactions.map((tx, i) => (
        <motion.div
          key={tx._id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.05 + i * 0.05 }}
          className="tx-row"
          style={{ marginBottom: "0.5rem", cursor: "pointer" }}
          onClick={() => onRowClick(tx)}
        >
          <div className={`tx-icon ${txIconBg(tx.status)}`}>{txIcon(tx.serviceType)}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--text)", marginBottom: "0.1rem" }}>
              {tx.serviceType ? tx.serviceType.charAt(0).toUpperCase() + tx.serviceType.slice(1) : "Unknown"} Purchase
            </p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>
              {new Date(tx.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <p style={{ fontWeight: 700, color: tx.status === "success" ? "var(--text)" : "var(--error)", fontSize: "0.9rem", marginBottom: "0.15rem" }}>
              ₦{Number(tx.amount ?? 0).toLocaleString()}
            </p>
            <span className={`badge badge-${txBadge(tx.status)}`}>{tx.status}</span>
          </div>
        </motion.div>
      ))
    )}
  </section>
);

export default TransactionList;
