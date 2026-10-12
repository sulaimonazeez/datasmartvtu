// src/admin/main.jsx
//
// Main admin dashboard. Signature element: the daily-volume bars are
// hand-drawn SVG (no chart lib dependency) and double as a health
// read — a day with a visibly shorter "success" segment against a
// taller "total" bar is failed-transaction spikes, at a glance.

import React, { useEffect, useState } from "react";
import NavBar from "./navbar.jsx";
import MainUser from "./mainUser.jsx";
import ModelApp from "./modelApp.jsx";
import axiosInstance from "../api/utilities.jsx";
import { getRevenueOverview, getDailyVolume, getActiveUsers, getTopSpenders } from "../api/analyticsAdminApi.js";
import { getAllUsers } from "../api/usersAdminApi.js";
import { getAllTransactions } from "../api/transactionsAdminApi.js";
import { Loader2, TrendingUp, Users, Activity, AlertTriangle, Trophy } from "lucide-react";

const fmt = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;
const fmtShort = (n) => {
  n = Number(n || 0);
  if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `₦${(n / 1_000).toFixed(1)}K`;
  return fmt(n);
};

const styles = `
.md-wrap { min-height: 100vh; background: #0B0D12; font-family: 'Inter', system-ui, sans-serif; color: #EDEEF2; }
.md-main { max-width: 1200px; margin: 0 auto; padding: 2rem 1.5rem 4rem; }
.md-hero { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.75rem; }
.md-greeting { font-family: 'Space Grotesk','Inter',sans-serif; font-weight: 700; font-size: 1.65rem; margin: 0 0 0.3rem; }
.md-sub { color: #8891A3; font-size: 0.86rem; margin: 0; }
.md-live { display: flex; align-items: center; gap: 0.4rem; font-size: 0.75rem; font-weight: 700; color: #3FBF8F; text-transform: uppercase; letter-spacing: 0.06em; }
.md-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #3FBF8F; box-shadow: 0 0 0 3px rgba(63,191,143,0.18); }

.md-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.85rem; margin-bottom: 1.5rem; }
.md-kpi { background: #12141B; border: 1px solid #1E212B; border-radius: 14px; padding: 1.1rem 1.2rem; }
.md-kpi-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem; }
.md-kpi-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
.md-kpi-label { font-size: 0.7rem; color: #5B6272; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
.md-kpi-val { font-family: 'IBM Plex Mono', monospace; font-weight: 700; font-size: 1.4rem; }
.md-kpi-note { font-size: 0.72rem; color: #5B6272; margin-top: 0.25rem; }

.md-grid2 { display: grid; grid-template-columns: 1.6fr 1fr; gap: 0.9rem; margin-bottom: 2rem; }
.md-panel { background: #12141B; border: 1px solid #1E212B; border-radius: 14px; padding: 1.2rem 1.3rem; }
.md-panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.md-panel-title { font-family: 'Space Grotesk','Inter',sans-serif; font-weight: 700; font-size: 0.92rem; }
.md-panel-note { font-size: 0.72rem; color: #5B6272; }

.md-chart-scroll { overflow-x: auto; }
.md-bar-track { display: flex; align-items: flex-end; gap: 6px; height: 150px; min-width: 480px; }
.md-bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 22px; }
.md-bar { width: 100%; border-radius: 4px 4px 0 0; background: #1E212B; position: relative; }
.md-bar-fill { position: absolute; bottom: 0; left: 0; right: 0; border-radius: 4px 4px 0 0; background: #5B8DEF; }
.md-bar-label { font-size: 0.62rem; color: #5B6272; font-family: 'IBM Plex Mono',monospace; }

.md-spender { display: flex; align-items: center; justify-content: space-between; padding: 0.6rem 0; border-bottom: 1px solid #171921; }
.md-spender:last-child { border-bottom: none; }
.md-spender-name { font-size: 0.83rem; font-weight: 600; }
.md-spender-email { font-size: 0.72rem; color: #5B6272; }
.md-spender-amt { font-family: 'IBM Plex Mono',monospace; font-weight: 700; font-size: 0.85rem; color: #5B8DEF; text-align: right; }
.md-spender-rank { width: 20px; height: 20px; border-radius: 6px; background: #1E212B; display: flex; align-items: center; justify-content: center; font-size: 0.68rem; font-weight: 700; color: #8891A3; margin-right: 0.6rem; }

.md-loading { display: flex; align-items: center; justify-content: center; padding: 4rem; color: #5B6272; gap: 0.6rem; }
.md-spin { animation: md-spin 0.8s linear infinite; }
@keyframes md-spin { to { transform: rotate(360deg); } }

@media (max-width: 900px) {
  .md-kpis { grid-template-columns: repeat(2, 1fr); }
  .md-grid2 { grid-template-columns: 1fr; }
}
@media (max-width: 480px) {
  .md-kpis { grid-template-columns: 1fr; }
}
`;

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

const Main = () => {
  const [loading, setLoading] = useState(true);
  const [models, setModels] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [dailyVolume, setDailyVolume] = useState([]);
  const [activeUsers, setActiveUsers] = useState(null);
  const [totalUsers, setTotalUsers] = useState(null);
  const [failedCount, setFailedCount] = useState(null);
  const [topSpenders, setTopSpenders] = useState([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.allSettled([
      axiosInstance.get("/admin"),
      getRevenueOverview(),
      getDailyVolume(14),
      getActiveUsers(30),
      getAllUsers({ page: 1, limit: 1 }),
      getAllTransactions({ page: 1, limit: 1, status: "failed" }),
      getTopSpenders(5),
    ]).then(([modelsR, revR, volR, activeR, usersR, failedR, spendersR]) => {
      if (cancelled) return;
      if (modelsR.status === "fulfilled") setModels(modelsR.value.data.models || []);
      if (revR.status === "fulfilled") setRevenue(revR.value);
      if (volR.status === "fulfilled") setDailyVolume(volR.value.days || []);
      if (activeR.status === "fulfilled") setActiveUsers(activeR.value.activeUsers);
      if (usersR.status === "fulfilled") setTotalUsers(usersR.value.total);
      if (failedR.status === "fulfilled") setFailedCount(failedR.value.total);
      if (spendersR.status === "fulfilled") setTopSpenders(spendersR.value.topUsers || []);
      setLoading(false);
    });

    return () => { cancelled = true; };
  }, []);

  const maxVolume = Math.max(1, ...dailyVolume.map((d) => d.count));

  return (
    <div className="md-wrap">
      <style>{styles}</style>
      <NavBar />

      <div className="md-main">
        <div className="md-hero">
          <div>
            <h1 className="md-greeting">{greeting()}, Admin</h1>
            <p className="md-sub">Here's how DataSmart is doing right now.</p>
          </div>
          <span className="md-live"><span className="md-live-dot" />Live</span>
        </div>

        {loading ? (
          <div className="md-loading"><Loader2 size={20} className="md-spin" /><span>Loading dashboard…</span></div>
        ) : (
          <>
            <div className="md-kpis">
              <div className="md-kpi">
                <div className="md-kpi-top">
                  <span className="md-kpi-label">Revenue</span>
                  <div className="md-kpi-icon" style={{ background: "rgba(91,141,239,0.12)" }}><TrendingUp size={15} color="#5B8DEF" /></div>
                </div>
                <div className="md-kpi-val">{fmtShort(revenue?.totalRevenue)}</div>
                <div className="md-kpi-note">{revenue?.successRate ?? 0}% success rate</div>
              </div>

              <div className="md-kpi">
                <div className="md-kpi-top">
                  <span className="md-kpi-label">Users</span>
                  <div className="md-kpi-icon" style={{ background: "rgba(91,141,239,0.12)" }}><Users size={15} color="#5B8DEF" /></div>
                </div>
                <div className="md-kpi-val">{totalUsers ?? "—"}</div>
                <div className="md-kpi-note">registered accounts</div>
              </div>

              <div className="md-kpi">
                <div className="md-kpi-top">
                  <span className="md-kpi-label">Active (30d)</span>
                  <div className="md-kpi-icon" style={{ background: "rgba(63,191,143,0.12)" }}><Activity size={15} color="#3FBF8F" /></div>
                </div>
                <div className="md-kpi-val">{activeUsers ?? "—"}</div>
                <div className="md-kpi-note">transacted in last 30 days</div>
              </div>

              <div className="md-kpi">
                <div className="md-kpi-top">
                  <span className="md-kpi-label">Failed</span>
                  <div className="md-kpi-icon" style={{ background: "rgba(232,99,90,0.12)" }}><AlertTriangle size={15} color="#E8635A" /></div>
                </div>
                <div className="md-kpi-val" style={{ color: failedCount > 0 ? "#E8635A" : "#EDEEF2" }}>{failedCount ?? "—"}</div>
                <div className="md-kpi-note">failed transactions</div>
              </div>
            </div>

            <div className="md-grid2">
              <div className="md-panel">
                <div className="md-panel-head">
                  <span className="md-panel-title">Daily transaction volume</span>
                  <span className="md-panel-note">last 14 days</span>
                </div>
                <div className="md-chart-scroll">
                  <div className="md-bar-track">
                    {dailyVolume.map((d) => (
                      <div key={d.date} className="md-bar-col" title={`${d.date}: ${d.count} transactions, ${fmt(d.revenue)}`}>
                        <div className="md-bar" style={{ height: 110 }}>
                          <div className="md-bar-fill" style={{ height: `${(d.count / maxVolume) * 100}%` }} />
                        </div>
                        <span className="md-bar-label">{d.date.slice(8)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="md-panel">
                <div className="md-panel-head">
                  <span className="md-panel-title">Top spenders</span>
                  <Trophy size={14} color="#5B6272" />
                </div>
                {topSpenders.length === 0 ? (
                  <p style={{ fontSize: "0.8rem", color: "#5B6272" }}>No data yet.</p>
                ) : (
                  topSpenders.map((s, i) => (
                    <div key={s.userId} className="md-spender">
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <span className="md-spender-rank">{i + 1}</span>
                        <div>
                          <div className="md-spender-name">{`${s.firstName || ""} ${s.lastName || ""}`.trim() || "—"}</div>
                          <div className="md-spender-email">{s.email}</div>
                        </div>
                      </div>
                      <div className="md-spender-amt">{fmtShort(s.totalSpent)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <MainUser />
            <ModelApp data={models} />
          </>
        )}
      </div>
    </div>
  );
};

export default Main;
