// src/pages/analytics.jsx
//
// User Analytics Dashboard — total spending, monthly spending chart,
// service-type breakdown (data vs airtime vs cable vs electricity),
// and a transaction status summary. Pulls from /api/analytics/* which
// is a pure read layer over the existing Purchase collection — no new
// backend state to reason about here, just rendering.

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { m } from "framer-motion";
import { ArrowLeft, Wifi, Phone, Tv, Zap, TrendingUp, CheckCircle2, XCircle, Clock } from "lucide-react";
import SEO from "../components/ui/seo.jsx";
import { BottomNav } from "../components/dashboard/BottomNav.jsx";
import { getMySummary, getMyMonthlySpending } from "../api/analyticsApi.js";

const SERVICE_META = {
  data:        { icon: <Wifi size={14} />,  label: "Data",        color: "#2563EB" },
  airtime:     { icon: <Phone size={14} />, label: "Airtime",     color: "#16A34A" },
  cable:       { icon: <Tv size={14} />,    label: "Cable TV",    color: "#9333EA" },
  electricity: { icon: <Zap size={14} />,   label: "Electricity", color: "#CA8A04" },
};

const RANGES = [3, 6, 12];

const fmt = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;

const Skeleton = ({ style }) => <div className="skeleton" style={style} />;

const AnalyticsPage = () => {
  const navigate = useNavigate();
  const [summary, setSummary]           = useState(null);
  const [monthly, setMonthly]           = useState([]);
  const [range, setRange]               = useState(6);
  const [loading, setLoading]           = useState(true);
  const [chartLoading, setChartLoading] = useState(true);

  useEffect(() => {
    getMySummary()
      .then(setSummary)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setChartLoading(true);
    getMyMonthlySpending(range)
      .then((res) => setMonthly(res.months || []))
      .catch(console.error)
      .finally(() => setChartLoading(false));
  }, [range]);

  const totalSpent  = summary?.totalSpent || 0;
  const totalTx     = summary?.totalTransactions || 0;
  const successTx   = summary?.byStatus?.success || 0;
  const successRate = totalTx ? Math.round((successTx / totalTx) * 100) : 0;

  const byServiceType = summary?.byServiceType || {};
  const serviceTotal  = Object.values(byServiceType).reduce((a, v) => a + (v.totalSpent || 0), 0);

  // ── Build conic-gradient stops for the donut ──
  let cursor = 0;
  const donutStops = Object.entries(byServiceType)
    .filter(([, v]) => v.totalSpent > 0)
    .map(([type, v]) => {
      const pct = serviceTotal ? (v.totalSpent / serviceTotal) * 100 : 0;
      const start = cursor;
      cursor += pct;
      return { type, start, end: cursor, color: SERVICE_META[type]?.color || "#A1A1AA" };
    });
  const gradient = donutStops.length
    ? `conic-gradient(${donutStops.map((s) => `${s.color} ${s.start}% ${s.end}%`).join(", ")})`
    : "conic-gradient(var(--border) 0% 100%)";

  const maxMonth = Math.max(1, ...monthly.map((m) => m.totalSpent));

  return (
    <>
      <SEO
        title="Spending Analytics | DataSmart"
        description="Track your DataSmart spending — monthly trends, transaction breakdowns and service usage."
        canonical="https://datasmart.com.ng/analytics"
        noIndex={true}
      />
      <div style={{ minHeight: "100vh", background: "var(--bg)", paddingBottom: 80 }}>

        {/* Header */}
        <div className="page-header">
          <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem" }}>Spending Analytics</p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>Your activity at a glance</p>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem" }}>

          {/* ── Summary cards ── */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.6rem", marginBottom: "1.5rem" }}>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} style={{ height: 70, borderRadius: "var(--r)" }} />)
            ) : (
              [
                { label: "Total Spent",   value: fmt(totalSpent),     color: "var(--primary)" },
                { label: "Transactions",  value: totalTx,             color: "var(--text)" },
                { label: "Success Rate",  value: `${successRate}%`,   color: "var(--success)" },
              ].map((s) => (
                <div key={s.label} style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "0.875rem", textAlign: "center" }}>
                  <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem", color: s.color }}>{s.value}</p>
                  <p style={{ fontSize: "0.66rem", color: "var(--text3)", marginTop: "0.15rem" }}>{s.label}</p>
                </div>
              ))
            )}
          </div>

          {/* ── Monthly spending chart ── */}
          <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r-lg)", padding: "1.1rem", marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.88rem", color: "var(--text)" }}>Monthly Spending</p>
              <div style={{ display: "flex", gap: "0.25rem", background: "var(--bg3)", borderRadius: 100, padding: "0.2rem" }}>
                {RANGES.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    style={{
                      border: "none", cursor: "pointer", padding: "0.3rem 0.6rem", borderRadius: 100,
                      fontSize: "0.68rem", fontWeight: 700,
                      background: range === r ? "var(--bg2)" : "transparent",
                      color: range === r ? "var(--primary)" : "var(--text3)",
                      boxShadow: range === r ? "var(--shadow-sm)" : "none",
                    }}
                  >
                    {r}M
                  </button>
                ))}
              </div>
            </div>

            {chartLoading ? (
              <Skeleton style={{ height: 140, borderRadius: "var(--r)" }} />
            ) : monthly.every((m) => m.totalSpent === 0) ? (
              <div style={{ textAlign: "center", padding: "2rem 0", color: "var(--text3)" }}>
                <TrendingUp size={28} style={{ margin: "0 auto 0.5rem", opacity: 0.35 }} />
                <p style={{ fontSize: "0.8rem" }}>No spending in this period yet</p>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "flex-end", gap: "0.5rem", height: 140 }}>
                {monthly.map((monthData, i) => {
                  const h = Math.max(4, (monthData.totalSpent / maxMonth) * 120);
                  const label = new Date(`${monthData.month}-01T00:00:00`).toLocaleDateString("en-NG", { month: "short" });
                  return (
                    <div key={monthData.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "0.4rem" }}>
                      <m.div
                        initial={{ height: 0 }}
                        animate={{ height: h }}
                        transition={{ delay: i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        style={{
                          width: "100%", maxWidth: 28, borderRadius: 6,
                          background: monthData.totalSpent > 0 ? "linear-gradient(180deg, var(--primary), var(--primary-dark))" : "var(--border)",
                        }}
                        title={fmt(monthData.totalSpent)}
                      />
                      <span style={{ fontSize: "0.62rem", color: "var(--text3)", fontWeight: 600 }}>{label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Service breakdown ── */}
          <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r-lg)", padding: "1.1rem", marginBottom: "1.5rem" }}>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.88rem", color: "var(--text)", marginBottom: "1rem" }}>Where Your Money Goes</p>

            {loading ? (
              <Skeleton style={{ height: 110, width: 110, borderRadius: "50%", margin: "0 auto" }} />
            ) : serviceTotal === 0 ? (
              <div style={{ textAlign: "center", padding: "1.5rem 0", color: "var(--text3)" }}>
                <p style={{ fontSize: "0.8rem" }}>No successful transactions yet</p>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                <div style={{ width: 110, height: 110, borderRadius: "50%", background: gradient, flexShrink: 0, position: "relative" }}>
                  <div style={{ position: "absolute", inset: 14, borderRadius: "50%", background: "var(--bg2)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.85rem", color: "var(--text)" }}>{fmt(serviceTotal)}</span>
                    <span style={{ fontSize: "0.58rem", color: "var(--text3)" }}>total</span>
                  </div>
                </div>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                  {Object.entries(byServiceType)
                    .filter(([, v]) => v.totalSpent > 0)
                    .sort((a, b) => b[1].totalSpent - a[1].totalSpent)
                    .map(([type, v]) => {
                      const meta = SERVICE_META[type] || { label: type, color: "#A1A1AA" };
                      const pct = serviceTotal ? Math.round((v.totalSpent / serviceTotal) * 100) : 0;
                      return (
                        <div key={type} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <span style={{ width: 8, height: 8, borderRadius: "50%", background: meta.color, flexShrink: 0 }} />
                          <span style={{ fontSize: "0.74rem", color: "var(--text2)", flex: 1 }}>{meta.label}</span>
                          <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--text)" }}>{pct}%</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          {/* ── Status breakdown ── */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.6rem" }}>
            {[
              { key: "success", label: "Success", icon: <CheckCircle2 size={14} />, color: "var(--success)", bg: "var(--success-bg)" },
              { key: "failed",  label: "Failed",  icon: <XCircle size={14} />,      color: "var(--error)",   bg: "var(--error-bg)" },
              { key: "pending", label: "Pending", icon: <Clock size={14} />,        color: "var(--pending)", bg: "var(--pending-bg)" },
            ].map((s) => (
              <div key={s.key} style={{ background: s.bg, borderRadius: "var(--r)", padding: "0.75rem", textAlign: "center" }}>
                <div style={{ color: s.color, display: "flex", justifyContent: "center", marginBottom: "0.35rem" }}>{s.icon}</div>
                <p style={{ fontWeight: 800, fontSize: "1rem", color: s.color, fontFamily: "var(--font-display)" }}>
                  {loading ? "—" : (summary?.byStatus?.[s.key] || 0)}
                </p>
                <p style={{ fontSize: "0.62rem", color: "var(--text3)", marginTop: 2 }}>{s.label}</p>
              </div>
            ))}
          </div>

        </div>

        <BottomNav active="home" />
      </div>
    </>
  );
};

export default AnalyticsPage;
