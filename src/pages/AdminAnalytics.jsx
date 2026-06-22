// src/pages/AdminAnalytics.jsx
//
// Admin Analytics Dashboard — platform-wide revenue overview, daily
// transaction volume, revenue by service type, and a top-spenders
// table. Pulls from /api/admin/analytics/*.

import React, { useEffect, useState } from "react";
import NavBar from "../admin/navbar.jsx";
import { TrendingUp, Users, CheckCircle2, Wallet, RefreshCw } from "lucide-react";
import { getRevenueOverview, getDailyVolume, getActiveUsers, getTopSpenders } from "../api/analyticsApi.js";

const SERVICE_COLORS = {
  data: "#6366f1",
  airtime: "#06b6d4",
  cable: "#8b5cf6",
  electricity: "#ec4899",
};

const RANGE_OPTIONS = [7, 30, 90];

const fmt = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;

const thStyle = { padding: "0.7rem 1rem", textAlign: "left", fontSize: "0.66rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "rgba(148,163,184,0.5)" };
const tdStyle = { padding: "0.65rem 1rem" };

const AdminAnalytics = () => {
  const [overview, setOverview]       = useState(null);
  const [daily, setDaily]             = useState([]);
  const [activeUsers, setActiveUsers] = useState(null);
  const [topSpenders, setTopSpenders] = useState([]);
  const [days, setDays]               = useState(30);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      getRevenueOverview(),
      getDailyVolume(days),
      getActiveUsers(days),
      getTopSpenders({ limit: 10 }),
    ])
      .then(([rev, vol, active, top]) => {
        if (cancelled) return;
        setOverview(rev);
        setDaily(vol.days || []);
        setActiveUsers(active);
        setTopSpenders(top.topUsers || []);
      })
      .catch(console.error)
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [days]);

  const byServiceType = overview?.byServiceType || {};
  const maxDay = Math.max(1, ...daily.map((d) => d.revenue));

  return (
    <div style={{ minHeight: "100vh", background: "#08080f", fontFamily: "'Inter', sans-serif" }}>
      <NavBar />
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "2rem 1.5rem" }}>

        {/* Heading */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "#f1f5f9", margin: "0 0 0.3rem" }}>
              Analytics & Revenue
            </h1>
            <p style={{ color: "rgba(148,163,184,0.6)", fontSize: "0.85rem" }}>
              Platform-wide revenue, transaction volume and top spenders
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.3rem", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "0.25rem" }}>
            {RANGE_OPTIONS.map((r) => (
              <button
                key={r}
                onClick={() => setDays(r)}
                style={{
                  border: "none", cursor: "pointer", padding: "0.4rem 0.8rem", borderRadius: 7,
                  fontSize: "0.75rem", fontWeight: 700,
                  background: days === r ? "rgba(99,102,241,0.18)" : "transparent",
                  color: days === r ? "#a5b4fc" : "rgba(148,163,184,0.6)",
                }}
              >
                {r}D
              </button>
            ))}
          </div>
        </div>

        {/* Stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          {[
            { label: "Total Revenue",          value: loading ? "—" : fmt(overview?.totalRevenue),               icon: Wallet,       color: "#6366f1" },
            { label: "Successful Tx",          value: loading ? "—" : (overview?.successfulTransactions ?? 0),   icon: CheckCircle2, color: "#06b6d4" },
            { label: "Success Rate",           value: loading ? "—" : `${overview?.successRate ?? 0}%`,          icon: TrendingUp,   color: "#8b5cf6" },
            { label: `Active Users (${days}d)`,value: loading ? "—" : (activeUsers?.activeUsers ?? 0),           icon: Users,        color: "#ec4899" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "1.1rem 1.25rem", display: "flex", alignItems: "center", gap: "0.875rem" }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, flexShrink: 0, background: `${color}18`, border: `1px solid ${color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div>
                <p style={{ fontSize: "1.3rem", fontWeight: 800, color: "#f1f5f9", fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1 }}>{value}</p>
                <p style={{ fontSize: "0.72rem", color: "rgba(148,163,184,0.55)", marginTop: "0.2rem" }}>{label}</p>
              </div>
            </div>
          ))}
        </div>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "4rem", color: "rgba(99,102,241,0.6)", gap: "0.6rem" }}>
            <RefreshCw size={18} style={{ animation: "spin 1s linear infinite" }} />
            <span style={{ fontSize: "0.88rem" }}>Loading analytics…</span>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>

              {/* Daily revenue chart */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "1.25rem" }}>
                <p style={{ fontWeight: 700, fontSize: "0.88rem", color: "#f1f5f9", marginBottom: "1rem", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                  Daily Revenue
                </p>
                {daily.every((d) => d.revenue === 0) ? (
                  <p style={{ fontSize: "0.8rem", color: "rgba(148,163,184,0.5)", textAlign: "center", padding: "2rem 0" }}>
                    No revenue in this period
                  </p>
                ) : (
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 160, overflowX: "auto" }}>
                    {daily.map((d) => {
                      const h = Math.max(3, (d.revenue / maxDay) * 140);
                      return (
                        <div
                          key={d.date}
                          title={`${d.date}: ${fmt(d.revenue)}`}
                          style={{
                            flex: "1 0 6px", minWidth: 6, height: h, borderRadius: 3,
                            background: d.revenue > 0 ? "linear-gradient(180deg, #818cf8, #6366f1)" : "rgba(255,255,255,0.06)",
                          }}
                        />
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Revenue by service type */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "1.25rem" }}>
                <p style={{ fontWeight: 700, fontSize: "0.88rem", color: "#f1f5f9", marginBottom: "1rem", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                  By Service
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  {Object.entries(byServiceType)
                    .filter(([, v]) => v.totalRevenue > 0)
                    .sort((a, b) => b[1].totalRevenue - a[1].totalRevenue)
                    .map(([type, v]) => {
                      const total = overview?.totalRevenue || 1;
                      const pct = Math.round((v.totalRevenue / total) * 100);
                      return (
                        <div key={type}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                            <span style={{ fontSize: "0.74rem", color: "#cbd5e1", textTransform: "capitalize" }}>{type}</span>
                            <span style={{ fontSize: "0.74rem", color: "rgba(148,163,184,0.6)" }}>{pct}%</span>
                          </div>
                          <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${pct}%`, borderRadius: 3, background: SERVICE_COLORS[type] || "#6366f1" }} />
                          </div>
                        </div>
                      );
                    })}
                  {Object.values(byServiceType).every((v) => !v.totalRevenue) && (
                    <p style={{ fontSize: "0.78rem", color: "rgba(148,163,184,0.5)" }}>No data yet</p>
                  )}
                </div>
              </div>
            </div>

            {/* Top spenders table */}
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "1.25rem" }}>
              <p style={{ fontWeight: 700, fontSize: "0.88rem", color: "#f1f5f9", marginBottom: "1rem", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                Top Spenders
              </p>
              {topSpenders.length === 0 ? (
                <p style={{ fontSize: "0.8rem", color: "rgba(148,163,184,0.5)", textAlign: "center", padding: "1.5rem 0" }}>
                  No transactions yet
                </p>
              ) : (
                <div style={{ overflowX: "auto", borderRadius: 10, border: "1px solid rgba(255,255,255,0.07)" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem", color: "#cbd5e1" }}>
                    <thead style={{ background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                      <tr>
                        <th style={thStyle}>#</th>
                        <th style={thStyle}>User</th>
                        <th style={thStyle}>Email</th>
                        <th style={{ ...thStyle, textAlign: "right" }}>Transactions</th>
                        <th style={{ ...thStyle, textAlign: "right" }}>Total Spent</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topSpenders.map((u, i) => (
                        <tr key={u.userId} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                          <td style={tdStyle}>{i + 1}</td>
                          <td style={tdStyle}>{u.firstName} {u.lastName}</td>
                          <td style={tdStyle}>{u.email}</td>
                          <td style={{ ...tdStyle, textAlign: "right" }}>{u.transactionCount}</td>
                          <td style={{ ...tdStyle, textAlign: "right", color: "#a5b4fc", fontWeight: 700 }}>{fmt(u.totalSpent)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminAnalytics;
