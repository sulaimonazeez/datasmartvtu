// src/pages/history.jsx
import SEO from "../components/ui/seo.jsx";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ArrowLeft, Search, Wifi, Phone, Tv, Zap, GraduationCap,
  CheckCircle2, XCircle, Clock, TrendingDown, Copy, Check,
  ArrowDownLeft, ArrowUpRight, Filter, Download, Wallet
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axiosInstance from "../api/utilities.jsx";
import { BottomNav } from "../components/dashboard/BottomNav.jsx";

const SERVICE_META = {
  data:        { icon: <Wifi size={18}/>,          label: "Data Bundle",  bg: "bg-blue-50",   color: "text-blue-600",   dot: "#2563EB" },
  airtime:     { icon: <Phone size={18}/>,         label: "Airtime",      bg: "bg-green-50",  color: "text-green-600",  dot: "#16A34A" },
  cable:       { icon: <Tv size={18}/>,            label: "Cable TV",     bg: "bg-purple-50", color: "text-purple-600", dot: "#7C3AED" },
  electricity: { icon: <Zap size={18}/>,           label: "Electricity",  bg: "bg-yellow-50", color: "text-yellow-600", dot: "#D97706" },
  exam:        { icon: <GraduationCap size={18}/>, label: "Exam Pin",     bg: "bg-red-50",    color: "text-red-600",    dot: "#DC2626" },
};

const STATUS_META = {
  success: { label: "Success", icon: <CheckCircle2 size={12}/>, cls: "badge-success" },
  failed:  { label: "Failed",  icon: <XCircle size={12}/>,      cls: "badge-error"   },
  pending: { label: "Pending", icon: <Clock size={12}/>,        cls: "badge-pending" },
};

const FILTERS = ["All", "Data", "Airtime", "Cable", "Electricity", "Exam"];

const Skeleton = () => (
  <div style={{
    display: "flex", gap: "0.875rem", padding: "1rem",
    background: "var(--bg2)", borderRadius: "var(--r)",
    marginBottom: "0.5rem",
  }}>
    <div className="skeleton" style={{ width: 44, height: 44, borderRadius: "var(--r)", flexShrink: 0 }}/>
    <div style={{ flex: 1 }}>
      <div className="skeleton" style={{ height: 14, width: "55%", marginBottom: 8 }}/>
      <div className="skeleton" style={{ height: 11, width: "35%" }}/>
    </div>
    <div style={{ textAlign: "right" }}>
      <div className="skeleton" style={{ height: 14, width: 60, marginBottom: 8, marginLeft: "auto" }}/>
      <div className="skeleton" style={{ height: 18, width: 56, marginLeft: "auto", borderRadius: 100 }}/>
    </div>
  </div>
);

// Copy-to-clipboard hook
const useCopy = (timeout = 2000) => {
  const [copied, setCopied] = useState(false);
  const copy = useCallback((text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), timeout);
    });
  }, [timeout]);
  return [copied, copy];
};

// ── Purchase Detail Sheet ────────────────────────────────────
const DetailSheet = ({ tx, onClose }) => {
  const [copied, copy] = useCopy();
  const [downloading, setDownloading] = useState(false);
  if (!tx) return null;
  const meta   = SERVICE_META[tx.type] || SERVICE_META.data;
  const status = STATUS_META[tx.status] || STATUS_META.pending;
  const formatDate = (d) => d.toLocaleDateString("en-NG", {
    day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  const downloadReceipt = async () => {
    setDownloading(true);
    try {
      const res = await axiosInstance.get(`/api/transaction/${tx.id}/receipt`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `PayStar-Receipt-${tx.reference || tx.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Receipt download failed:", err);
      alert("Could not download receipt. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-sheet"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: 480 }}
      >
        <div style={{ width: 40, height: 4, background: "var(--border)", borderRadius: 2, margin: "0 auto 1.25rem" }} />

        <div style={{ display: "flex", alignItems: "center", gap: "0.875rem", marginBottom: "1.5rem" }}>
          <div className={`tx-icon ${meta.bg} ${meta.color}`} style={{ width: 52, height: 52, borderRadius: "var(--r-lg)", flexShrink: 0 }}>
            {meta.icon}
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, fontSize: "1.05rem", fontFamily: "var(--font-display)", color: "var(--text)", marginBottom: "0.2rem" }}>
              {meta.label}
            </p>
            <span className={`badge ${status.cls}`}>{status.icon} {status.label}</span>
          </div>
          <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.4rem", color: "var(--text)", flexShrink: 0 }}>
            ₦{Number(tx.amount).toLocaleString()}
          </p>
        </div>

        <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "var(--r-lg)", overflow: "hidden", marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.875rem 1rem", borderBottom: "1px solid var(--border)" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--text3)", fontWeight: 500 }}>Reference</span>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{
                fontSize: "0.75rem", fontWeight: 600, color: "var(--text)",
                fontFamily: "monospace", letterSpacing: "0.03em",
                maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {tx.reference || "—"}
              </span>
              {tx.reference && (
                <button
                  onClick={() => copy(tx.reference)}
                  style={{
                    background: copied ? "var(--success-bg)" : "var(--bg3)",
                    border: "none", borderRadius: "6px", width: 28, height: 28,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", color: copied ? "var(--success)" : "var(--text3)",
                    flexShrink: 0, transition: "all 0.2s",
                  }}
                  title="Copy reference"
                >
                  {copied ? <Check size={12}/> : <Copy size={12}/>}
                </button>
              )}
            </div>
          </div>

          {[
            { label: "Date",    value: formatDate(tx.date) },
            { label: "Status",  value: tx.status?.toUpperCase() },
            { label: "Message", value: tx.message || "—" },
          ].map((row, i, arr) => (
            <div
              key={row.label}
              style={{
                display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                padding: "0.875rem 1rem",
                borderBottom: i < arr.length - 1 ? "1px solid var(--border)" : "none",
              }}
            >
              <span style={{ fontSize: "0.8rem", color: "var(--text3)", fontWeight: 500, flexShrink: 0 }}>{row.label}</span>
              <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text)", maxWidth: "58%", textAlign: "right", wordBreak: "break-word" }}>
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {tx.status === "success" && (
          <button
            className="btn btn-primary"
            style={{ width: "100%", justifyContent: "center", marginBottom: "0.75rem" }}
            onClick={downloadReceipt}
            disabled={downloading}
          >
            {downloading ? <><span className="spinner" /> Downloading...</> : <><Download size={16} style={{ marginRight: 6 }} /> Download Receipt</>}
          </button>
        )}

        <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "center" }} onClick={onClose}>
          Close
        </button>
      </motion.div>
    </motion.div>
  );
};

// ── Wallet Funding Detail Sheet ──────────────────────────────
const FundingDetailSheet = ({ funding, onClose }) => {
  const [copied, copy] = useCopy();
  if (!funding) return null;
  const formatDate = (d) => d.toLocaleDateString("en-NG", {
    day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-sheet"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: 480 }}
      >
        <div style={{ width: 40, height: 4, background: "var(--border)", borderRadius: 2, margin: "0 auto 1.25rem" }} />

        <div style={{ display: "flex", alignItems: "center", gap: "0.875rem", marginBottom: "1.5rem" }}>
          <div className="tx-icon bg-green-50 text-green-600" style={{ width: 52, height: 52, borderRadius: "var(--r-lg)", flexShrink: 0 }}>
            <ArrowDownLeft size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, fontSize: "1.05rem", fontFamily: "var(--font-display)", color: "var(--text)", marginBottom: "0.2rem" }}>
              Wallet Funding
            </p>
            <span className="badge badge-success">
              <CheckCircle2 size={12}/> Credited
            </span>
          </div>
          <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.4rem", color: "var(--success)", flexShrink: 0 }}>
            +₦{Number(funding.settleAmount).toLocaleString()}
          </p>
        </div>

        <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "var(--r-lg)", overflow: "hidden", marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.875rem 1rem", borderBottom: "1px solid var(--border)" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--text3)", fontWeight: 500 }}>Reference</span>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{
                fontSize: "0.75rem", fontWeight: 600, color: "var(--text)",
                fontFamily: "monospace", letterSpacing: "0.03em",
                maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {funding.reference || "—"}
              </span>
              {funding.reference && (
                <button
                  onClick={() => copy(funding.reference)}
                  style={{
                    background: copied ? "var(--success-bg)" : "var(--bg3)",
                    border: "none", borderRadius: "6px", width: 28, height: 28,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", color: copied ? "var(--success)" : "var(--text3)",
                    flexShrink: 0, transition: "all 0.2s",
                  }}
                  title="Copy reference"
                >
                  {copied ? <Check size={12}/> : <Copy size={12}/>}
                </button>
              )}
            </div>
          </div>

          {[
            { label: "Date",         value: formatDate(funding.date) },
            { label: "Amount Paid",  value: `₦${Number(funding.fundAmount).toLocaleString()}` },
            { label: "Fees",         value: `₦${Number(funding.fees).toLocaleString()}` },
            { label: "Amount Credited", value: `₦${Number(funding.settleAmount).toLocaleString()}` },
            { label: "Description", value: funding.description || "—" },
          ].map((row, i, arr) => (
            <div
              key={row.label}
              style={{
                display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                padding: "0.875rem 1rem",
                borderBottom: i < arr.length - 1 ? "1px solid var(--border)" : "none",
              }}
            >
              <span style={{ fontSize: "0.8rem", color: "var(--text3)", fontWeight: 500, flexShrink: 0 }}>{row.label}</span>
              <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text)", maxWidth: "58%", textAlign: "right", wordBreak: "break-word" }}>
                {row.value}
              </span>
            </div>
          ))}
        </div>

        <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "center" }} onClick={onClose}>
          Close
        </button>
      </motion.div>
    </motion.div>
  );
};

// ── Main Page ─────────────────────────────────────────────────
const TransactionHistory = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState("purchases"); // "purchases" | "funding"

  const [txs, setTxs]                 = useState([]);
  const [txLoading, setTxLoading]     = useState(true);
  const [txLoaded, setTxLoaded]       = useState(false);

  const [fundings, setFundings]       = useState([]);
  const [fundingLoading, setFundingLoading] = useState(false);
  const [fundingLoaded, setFundingLoaded]   = useState(false);

  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState("All");
  const [selected, setSelected] = useState(null);
  const [selectedFunding, setSelectedFunding] = useState(null);

  // Load purchases on mount (existing behavior, unchanged)
  useEffect(() => {
    axiosInstance.get("/api/transaction").then(res => {
      const mapped = (res.data?.transactions || []).map(t => ({
        id:        t._id,
        type:      t.serviceType || "data",
        status:    t.status || "pending",
        message:   t.message || "",
        amount:    t.responseData?.amount ?? t.responseData?.transactionAmount ?? t.amount ?? 0,
        reference: t.reference,
        date:      new Date(t.createdAt),
        raw:       t,
      }));
      setTxs(mapped);
    }).catch(console.error).finally(() => { setTxLoading(false); setTxLoaded(true); });
  }, []);

  // Lazy-load funding history only when the tab is first opened
  useEffect(() => {
    if (tab !== "funding" || fundingLoaded) return;
    setFundingLoading(true);
    axiosInstance.get("/api/wallet-funding/history").then(res => {
      const mapped = (res.data?.fundings || []).map(f => ({
        id:           f._id,
        fundAmount:   f.fund_amount,
        settleAmount: f.settle_amount,
        fees:         f.fees,
        reference:    f.transaction_reference,
        description:  f.description,
        date:         new Date(f.createdAt),
      }));
      setFundings(mapped);
    }).catch(console.error).finally(() => { setFundingLoading(false); setFundingLoaded(true); });
  }, [tab, fundingLoaded]);

  const filtered = useMemo(() => {
    return txs.filter(t => {
      const matchFilter = filter === "All" || t.type?.toLowerCase() === filter.toLowerCase();
      const matchSearch = !search ||
        t.reference?.toLowerCase().includes(search.toLowerCase()) ||
        t.type?.toLowerCase().includes(search.toLowerCase()) ||
        t.message?.toLowerCase().includes(search.toLowerCase());
      return matchFilter && matchSearch;
    });
  }, [txs, filter, search]);

  const filteredFundings = useMemo(() => {
    if (!search) return fundings;
    return fundings.filter(f =>
      f.reference?.toLowerCase().includes(search.toLowerCase()) ||
      f.description?.toLowerCase().includes(search.toLowerCase())
    );
  }, [fundings, search]);

  const stats = useMemo(() => ({
    total:   txs.length,
    success: txs.filter(t => t.status === "success").length,
    spent:   txs.filter(t => t.status === "success").reduce((acc, t) => acc + Number(t.amount || 0), 0),
  }), [txs]);

  const fundingStats = useMemo(() => ({
    total:  fundings.length,
    funded: fundings.reduce((acc, f) => acc + Number(f.settleAmount || 0), 0),
  }), [fundings]);

  const formatDate = (d) => d.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

  const grouped = useMemo(() => {
    const groups = {};
    filtered.forEach(t => {
      const key = formatDate(t.date);
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });
    return groups;
  }, [filtered]);

  const groupedFundings = useMemo(() => {
    const groups = {};
    filteredFundings.forEach(f => {
      const key = formatDate(f.date);
      if (!groups[key]) groups[key] = [];
      groups[key].push(f);
    });
    return groups;
  }, [filteredFundings]);

  return (
    <>
      <SEO
        title="Transaction History | PayStar VTU Nigeria"
        description="View all your PayStar transactions — data, airtime, cable TV, electricity, exam pins and wallet funding."
        canonical="https://paystar.com.ng/history"
        noIndex={true}
      />
      <div style={{ minHeight: "100vh", background: "var(--bg)", paddingBottom: 80 }}>

        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}
          >
            <ArrowLeft size={20}/>
          </button>
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem" }}>
              History
            </p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>
              {tab === "purchases"
                ? (txLoading ? "Loading…" : `${txs.length} transactions`)
                : (fundingLoading ? "Loading…" : `${fundings.length} fundings`)}
            </p>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem" }}>

          {/* Tab Toggle */}
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem",
            marginBottom: "1.25rem", background: "var(--bg2)", padding: "0.3rem",
            borderRadius: "var(--r)", border: "1px solid var(--border)",
          }}>
            <button
              onClick={() => { setTab("purchases"); setSearch(""); }}
              style={{
                padding: "0.55rem", borderRadius: "var(--r-sm)", border: "none",
                background: tab === "purchases" ? "var(--primary)" : "transparent",
                color: tab === "purchases" ? "#fff" : "var(--text2)",
                fontWeight: 700, fontSize: "0.82rem", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem",
                transition: "all 0.2s",
              }}
            >
              <ArrowUpRight size={14} /> Purchases
            </button>
            <button
              onClick={() => { setTab("funding"); setSearch(""); }}
              style={{
                padding: "0.55rem", borderRadius: "var(--r-sm)", border: "none",
                background: tab === "funding" ? "var(--primary)" : "transparent",
                color: tab === "funding" ? "#fff" : "var(--text2)",
                fontWeight: 700, fontSize: "0.82rem", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem",
                transition: "all 0.2s",
              }}
            >
              <Wallet size={14} /> Wallet Funding
            </button>
          </div>

          {/* ── PURCHASES TAB ─────────────────────────────────── */}
          {tab === "purchases" && (
            <>
              {!txLoading && txs.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.6rem", marginBottom: "1.25rem" }}>
                  {[
                    { label: "Total", value: stats.total, color: "var(--text)", icon: <Filter size={14}/> },
                    { label: "Successful", value: stats.success, color: "var(--success)", icon: <CheckCircle2 size={14}/> },
                    { label: "Total Spent", value: `₦${Number(stats.spent).toLocaleString()}`, color: "var(--primary-dark)", icon: <ArrowUpRight size={14}/> },
                  ].map(s => (
                    <div key={s.label} style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "0.875rem", textAlign: "center" }}>
                      <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem", color: s.color }}>{s.value}</p>
                      <p style={{ fontSize: "0.65rem", color: "var(--text3)", marginTop: "0.15rem" }}>{s.label}</p>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ position: "relative", marginBottom: "1rem" }}>
                <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text3)" }} />
                <input
                  className="input"
                  style={{ paddingLeft: 40 }}
                  placeholder="Search by type, reference…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", gap: "0.4rem", overflowX: "auto", paddingBottom: "0.5rem", marginBottom: "1.25rem" }}>
                {FILTERS.map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    style={{
                      padding: "0.4rem 1rem", borderRadius: 100,
                      border: filter === f ? "1.5px solid var(--primary)" : "1.5px solid var(--border)",
                      background: filter === f ? "var(--primary-dim)" : "var(--bg2)",
                      color: filter === f ? "var(--primary-dark)" : "var(--text2)",
                      fontWeight: filter === f ? 700 : 400,
                      fontSize: "0.75rem", cursor: "pointer",
                      whiteSpace: "nowrap", transition: "all 0.2s", flexShrink: 0,
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {txLoading ? (
                Array.from({ length: 8 }).map((_, i) => <Skeleton key={i}/>)
              ) : Object.keys(grouped).length === 0 ? (
                <div style={{ textAlign: "center", padding: "4rem 0", color: "var(--text3)" }}>
                  <TrendingDown size={40} style={{ margin: "0 auto 0.75rem", opacity: 0.3, display: "block" }}/>
                  <p style={{ fontWeight: 600, color: "var(--text2)", marginBottom: "0.25rem" }}>No transactions found</p>
                  <p style={{ fontSize: "0.82rem" }}>Try a different filter or search term</p>
                </div>
              ) : Object.entries(grouped).map(([date, items]) => (
                <div key={date} style={{ marginBottom: "1.25rem" }}>
                  <p style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                    {date}
                  </p>
                  {items.map(tx => {
                    const meta   = SERVICE_META[tx.type] || SERVICE_META.data;
                    const status = STATUS_META[tx.status] || STATUS_META.pending;
                    return (
                      <motion.div
                        key={tx.id}
                        className="tx-row"
                        style={{ marginBottom: "0.5rem", cursor: "pointer" }}
                        onClick={() => setSelected(tx)}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className={`tx-icon ${meta.bg} ${meta.color}`}>{meta.icon}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--text)", marginBottom: "0.15rem" }}>{meta.label}</p>
                          <p style={{ fontSize: "0.72rem", color: "var(--text3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {tx.reference?.slice(-14) || "—"}
                          </p>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <p style={{ fontWeight: 700, fontSize: "0.92rem", color: tx.status === "success" ? "var(--text)" : "var(--error)", marginBottom: "0.2rem" }}>
                            {tx.status === "success" ? "-" : ""}₦{Number(tx.amount).toLocaleString()}
                          </p>
                          <span className={`badge ${status.cls}`} style={{ fontSize: "0.6rem" }}>{status.icon} {status.label}</span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ))}
            </>
          )}

          {/* ── WALLET FUNDING TAB ────────────────────────────── */}
          {tab === "funding" && (
            <>
              {!fundingLoading && fundings.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem", marginBottom: "1.25rem" }}>
                  <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "0.875rem", textAlign: "center" }}>
                    <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem", color: "var(--text)" }}>{fundingStats.total}</p>
                    <p style={{ fontSize: "0.65rem", color: "var(--text3)", marginTop: "0.15rem" }}>Total Fundings</p>
                  </div>
                  <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "0.875rem", textAlign: "center" }}>
                    <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem", color: "var(--success)" }}>
                      ₦{Number(fundingStats.funded).toLocaleString()}
                    </p>
                    <p style={{ fontSize: "0.65rem", color: "var(--text3)", marginTop: "0.15rem" }}>Total Credited</p>
                  </div>
                </div>
              )}

              <div style={{ position: "relative", marginBottom: "1.25rem" }}>
                <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text3)" }} />
                <input
                  className="input"
                  style={{ paddingLeft: 40 }}
                  placeholder="Search by reference, description…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              {fundingLoading ? (
                Array.from({ length: 6 }).map((_, i) => <Skeleton key={i}/>)
              ) : Object.keys(groupedFundings).length === 0 ? (
                <div style={{ textAlign: "center", padding: "4rem 0", color: "var(--text3)" }}>
                  <Wallet size={40} style={{ margin: "0 auto 0.75rem", opacity: 0.3, display: "block" }}/>
                  <p style={{ fontWeight: 600, color: "var(--text2)", marginBottom: "0.25rem" }}>No wallet funding yet</p>
                  <p style={{ fontSize: "0.82rem" }}>Fund your wallet to see a record here.</p>
                </div>
              ) : Object.entries(groupedFundings).map(([date, items]) => (
                <div key={date} style={{ marginBottom: "1.25rem" }}>
                  <p style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                    {date}
                  </p>
                  {items.map(f => (
                    <motion.div
                      key={f.id}
                      className="tx-row"
                      style={{ marginBottom: "0.5rem", cursor: "pointer" }}
                      onClick={() => setSelectedFunding(f)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <div className="tx-icon bg-green-50 text-green-600"><ArrowDownLeft size={18} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--text)", marginBottom: "0.15rem" }}>Wallet Funding</p>
                        <p style={{ fontSize: "0.72rem", color: "var(--text3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {f.reference?.slice(-14) || "—"}
                        </p>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <p style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--success)", marginBottom: "0.2rem" }}>
                          +₦{Number(f.settleAmount).toLocaleString()}
                        </p>
                        <span className="badge badge-success" style={{ fontSize: "0.6rem" }}>
                          <CheckCircle2 size={10}/> Credited
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ))}
            </>
          )}
        </div>

        <AnimatePresence>
          {selected && <DetailSheet tx={selected} onClose={() => setSelected(null)} />}
          {selectedFunding && <FundingDetailSheet funding={selectedFunding} onClose={() => setSelectedFunding(null)} />}
        </AnimatePresence>

        <BottomNav active="history" />
      </div>
    </>
  );
};

export default TransactionHistory;