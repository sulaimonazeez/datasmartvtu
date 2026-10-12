// src/admin/giveaway/GiveawayManagement.jsx
//
// Complete admin giveaway management page.
// Covers: campaign list, create form, edit form, activate/deactivate,
// per-campaign analytics with fulfillment breakdown and fraud signals.

import React, { useState, useEffect, useCallback } from "react";
import {
  Gift, Plus, Edit3, BarChart3, CheckCircle, XCircle,
  Loader2, AlertCircle, ChevronRight, Users, Zap,
  ArrowLeft, RefreshCw, Phone, Wifi, Wallet, Shield,
  TrendingUp, Clock,
} from "lucide-react";
import NavBar from "../navbar.jsx";
import {
  adminCreateCampaign,
  adminEditCampaign,
  adminListCampaigns,
  adminActivateCampaign,
  adminDeactivateCampaign,
  adminGetAnalytics,
} from "../../api/giveawayApi.js";
import axiosInstance from "../../api/utilities.jsx";

// ── Constants ─────────────────────────────────────────────────────────────

const REWARD_TYPES = [
  { value: "WALLET_CREDIT", label: "Wallet Credit", icon: Wallet, color: "#6366f1", desc: "Credit ₦ directly to user's DataSmart wallet" },
  { value: "AIRTIME",       label: "Airtime",       icon: Phone,  color: "#F97316", desc: "Deliver airtime to a phone number the user provides" },
  { value: "DATA",          label: "Data Bundle",   icon: Wifi,   color: "#06b6d4", desc: "Deliver a data plan the user selects at claim" },
];

const NETWORKS = ["MTN", "Airtel", "Glo", "9mobile"];

// ── Helpers ───────────────────────────────────────────────────────────────

const fmt = (n) =>
  `₦${Number(n || 0).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-NG", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

const toLocalDatetimeValue = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
};

const statusBadge = (status) => status === "active"
  ? { label: "Active",   color: "#22c55e", bg: "rgba(34,197,94,0.1)" }
  : { label: "Inactive", color: "#94a3b8", bg: "rgba(148,163,184,0.1)" };

const rewardIcon = (type) => {
  if (type === "AIRTIME") return <Phone size={14} />;
  if (type === "DATA")    return <Wifi size={14} />;
  return                         <Wallet size={14} />;
};

// ── Shared styles ─────────────────────────────────────────────────────────

const S = {
  card: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 14,
    padding: "1.5rem",
  },
  label: {
    fontSize: "0.78rem", fontWeight: 600,
    color: "rgba(148,163,184,0.8)",
    display: "block", marginBottom: "0.4rem",
  },
  input: {
    width: "100%", boxSizing: "border-box",
    background: "rgba(255,255,255,0.04)",
    border: "1.5px solid rgba(255,255,255,0.08)",
    borderRadius: 10, padding: "0.65rem 0.875rem",
    color: "#f1f5f9", fontSize: "0.88rem",
    fontFamily: "'Inter',sans-serif",
    outline: "none",
  },
  textarea: {
    width: "100%", boxSizing: "border-box",
    background: "rgba(255,255,255,0.04)",
    border: "1.5px solid rgba(255,255,255,0.08)",
    borderRadius: 10, padding: "0.65rem 0.875rem",
    color: "#f1f5f9", fontSize: "0.88rem",
    fontFamily: "'Inter',sans-serif",
    outline: "none", resize: "vertical", minHeight: 80,
  },
  select: {
    width: "100%", boxSizing: "border-box",
    background: "rgba(255,255,255,0.04)",
    border: "1.5px solid rgba(255,255,255,0.08)",
    borderRadius: 10, padding: "0.65rem 0.875rem",
    color: "#f1f5f9", fontSize: "0.88rem",
    fontFamily: "'Inter',sans-serif",
    outline: "none",
  },
  btnPrimary: {
    background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
    color: "#fff", border: "none", borderRadius: 10,
    padding: "0.65rem 1.25rem", fontWeight: 700, fontSize: "0.85rem",
    cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem",
    fontFamily: "'Inter',sans-serif",
  },
  btnGhost: {
    background: "rgba(255,255,255,0.04)",
    color: "#94a3b8", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 10, padding: "0.65rem 1.25rem",
    fontWeight: 600, fontSize: "0.82rem",
    cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem",
    fontFamily: "'Inter',sans-serif",
  },
  btnSuccess: {
    background: "rgba(34,197,94,0.12)",
    color: "#22c55e", border: "1px solid rgba(34,197,94,0.2)",
    borderRadius: 8, padding: "0.4rem 0.75rem",
    fontWeight: 700, fontSize: "0.75rem",
    cursor: "pointer", display: "flex", alignItems: "center", gap: "0.35rem",
    fontFamily: "'Inter',sans-serif",
  },
  btnDanger: {
    background: "rgba(239,68,68,0.1)",
    color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)",
    borderRadius: 8, padding: "0.4rem 0.75rem",
    fontWeight: 700, fontSize: "0.75rem",
    cursor: "pointer", display: "flex", alignItems: "center", gap: "0.35rem",
    fontFamily: "'Inter',sans-serif",
  },
};

// ── Campaign Form (create & edit) ─────────────────────────────────────────

const emptyForm = {
  title: "", description: "",
  reward_type: "WALLET_CREDIT",
  reward_amount: "", total_winners: "",
  start_time: "", end_time: "",
  status: "inactive",
  data_plan: { service_id: "", network: "MTN", label: "" },
};

const CampaignForm = ({ initial, onSave, onCancel, saving }) => {
  const [form, setForm] = useState(initial || emptyForm);

  const set = (key, val) => setForm((p) => ({ ...p, [key]: val }));
  const setDataPlan = (key, val) =>
    setForm((p) => ({ ...p, data_plan: { ...p.data_plan, [key]: val } }));

  const handleSubmit = () => {
    if (!form.title || !form.description || !form.reward_amount ||
        !form.total_winners || !form.start_time || !form.end_time) {
      alert("Please fill in all required fields.");
      return;
    }
    if (form.reward_type === "DATA") {
      if (!form.data_plan.service_id || !form.data_plan.label || !form.data_plan.network) {
        alert("For DATA reward type, service ID, network, and plan label are required.");
        return;
      }
    }
    onSave(form);
  };

  const selectedType = REWARD_TYPES.find((t) => t.value === form.reward_type);

  return (
    <div>
      {/* Reward type selector */}
      <div style={{ marginBottom: "1.5rem" }}>
        <label style={S.label}>Reward Type *</label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.75rem" }}>
          {REWARD_TYPES.map((t) => {
            const Icon = t.icon;
            const active = form.reward_type === t.value;
            return (
              <button
                key={t.value}
                onClick={() => set("reward_type", t.value)}
                style={{
                  border: active ? `2px solid ${t.color}` : "1.5px solid rgba(255,255,255,0.08)",
                  borderRadius: 12, padding: "0.875rem 0.5rem",
                  background: active ? `${t.color}15` : "rgba(255,255,255,0.03)",
                  cursor: "pointer", textAlign: "center",
                  transition: "all 0.15s",
                }}
              >
                <Icon size={20} style={{ color: active ? t.color : "#64748b", marginBottom: 6 }} />
                <p style={{ fontSize: "0.75rem", fontWeight: 700, color: active ? t.color : "#94a3b8" }}>
                  {t.label}
                </p>
                <p style={{ fontSize: "0.65rem", color: "#64748b", marginTop: 3, lineHeight: 1.3 }}>
                  {t.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gap: "1rem" }}>
        {/* Title */}
        <div>
          <label style={S.label}>Campaign Title *</label>
          <input
            style={S.input} value={form.title}
            placeholder="e.g. Weekend Data Giveaway"
            onChange={(e) => set("title", e.target.value)}
          />
        </div>

        {/* Description */}
        <div>
          <label style={S.label}>Description *</label>
          <textarea
            style={S.textarea} value={form.description}
            placeholder="Tell users what this giveaway is about..."
            onChange={(e) => set("description", e.target.value)}
          />
        </div>

        {/* Reward amount */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <div>
            <label style={S.label}>
              {form.reward_type === "DATA" ? "Plan Value (₦) *" : "Reward Amount (₦) *"}
            </label>
            <input
              style={S.input} type="number" min="1"
              value={form.reward_amount}
              placeholder="e.g. 500"
              onChange={(e) => set("reward_amount", e.target.value)}
            />
          </div>
          <div>
            <label style={S.label}>Total Winners *</label>
            <input
              style={S.input} type="number" min="1"
              value={form.total_winners}
              placeholder="e.g. 100"
              onChange={(e) => set("total_winners", e.target.value)}
            />
          </div>
        </div>

        {/* DATA plan fields */}
        {form.reward_type === "DATA" && (
          <div style={{
            background: "rgba(6,182,212,0.06)", borderRadius: 12,
            border: "1px solid rgba(6,182,212,0.15)", padding: "1rem",
          }}>
            <p style={{ fontSize: "0.8rem", fontWeight: 700, color: "#06b6d4", marginBottom: "0.875rem" }}>
              Data Plan Configuration
            </p>
            <div style={{ display: "grid", gap: "0.75rem" }}>
              <div>
                <label style={S.label}>Inlomax Service ID *</label>
                <input
                  style={S.input} value={form.data_plan.service_id}
                  placeholder="e.g. 1234 (from DataPlan collection)"
                  onChange={(e) => setDataPlan("service_id", e.target.value)}
                />
                <p style={{ fontSize: "0.7rem", color: "#64748b", marginTop: 4 }}>
                  Find the serviceID in /admin/DataPlanned in the model browser.
                </p>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={S.label}>Network *</label>
                  <select
                    style={S.select} value={form.data_plan.network}
                    onChange={(e) => setDataPlan("network", e.target.value)}
                  >
                    {NETWORKS.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <label style={S.label}>Plan Label *</label>
                  <input
                    style={S.input} value={form.data_plan.label}
                    placeholder="e.g. 1GB MTN Gifting"
                    onChange={(e) => setDataPlan("label", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Time range */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <div>
            <label style={S.label}>Start Time *</label>
            <input
              style={S.input} type="datetime-local"
              value={toLocalDatetimeValue(form.start_time) || form.start_time}
              onChange={(e) => set("start_time", e.target.value)}
            />
          </div>
          <div>
            <label style={S.label}>End Time *</label>
            <input
              style={S.input} type="datetime-local"
              value={toLocalDatetimeValue(form.end_time) || form.end_time}
              onChange={(e) => set("end_time", e.target.value)}
            />
          </div>
        </div>

        {/* Status */}
        <div>
          <label style={S.label}>Initial Status</label>
          <select
            style={S.select} value={form.status}
            onChange={(e) => set("status", e.target.value)}
          >
            <option value="inactive">Inactive (launch manually later)</option>
            <option value="active">Active (launch immediately)</option>
          </select>
          <p style={{ fontSize: "0.7rem", color: "#64748b", marginTop: 4 }}>
            Only one campaign can be active at a time.
          </p>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
        <button onClick={handleSubmit} disabled={saving} style={{ ...S.btnPrimary, flex: 1, justifyContent: "center" }}>
          {saving ? <><Loader2 size={14} style={{ animation: "spin 0.8s linear infinite" }} /> Saving…</> : <><CheckCircle size={14} /> Save Campaign</>}
        </button>
        <button onClick={onCancel} disabled={saving} style={S.btnGhost}>
          Cancel
        </button>
      </div>
    </div>
  );
};

// ── Analytics panel ───────────────────────────────────────────────────────

const AnalyticsPanel = ({ campaignId, onBack }) => {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  useEffect(() => {
    adminGetAnalytics(campaignId)
      .then(setData)
      .catch(() => setError("Failed to load analytics."))
      .finally(() => setLoading(false));
  }, [campaignId]);

  if (loading) return (
    <div style={{ textAlign: "center", padding: "3rem", color: "#6366f1" }}>
      <Loader2 size={24} style={{ animation: "spin 0.8s linear infinite" }} />
      <p style={{ marginTop: 8, fontSize: "0.83rem", color: "#64748b" }}>Loading analytics…</p>
    </div>
  );

  if (error) return (
    <div style={{ textAlign: "center", padding: "2rem", color: "#ef4444" }}>
      <AlertCircle size={22} />
      <p style={{ marginTop: 8 }}>{error}</p>
    </div>
  );

    const { campaign, stats = {}, fraud = {}, recentClaims = [] } = data;
    const fb = stats.fulfillmentBreakdown || {};
    const suspiciousIps = fraud.suspicious_ips || [];

  return (
    <div>
      <button onClick={onBack} style={{ ...S.btnGhost, marginBottom: "1.5rem" }}>
        <ArrowLeft size={14} /> Back to campaigns
      </button>

      <h2 style={{ color: "#f1f5f9", fontWeight: 800, fontSize: "1.1rem", marginBottom: 4 }}>
        {campaign.title}
      </h2>
      <p style={{ color: "#64748b", fontSize: "0.8rem", marginBottom: "1.5rem" }}>
        {formatDate(campaign.start_time)} → {formatDate(campaign.end_time)}
      </p>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "0.875rem", marginBottom: "1.5rem" }}>
        {[
          { label: "Total Claims", value: stats.totalClaims.toLocaleString(), color: "#6366f1" },
          { label: "Total Disbursed", value: fmt(stats.total_disbursed), color: "#22c55e" },
          { label: "Slots Remaining", value: stats.slots_remaining.toLocaleString(), color: "#F97316" },
          { label: "Completion", value: `${stats.completion_pct}%`, color: "#06b6d4" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ ...S.card }}>
            <p style={{ fontSize: "0.72rem", color: "#64748b", marginBottom: 4 }}>{label}</p>
            <p style={{ fontSize: "1.3rem", fontWeight: 800, color, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Fulfillment breakdown */}
      <div style={{ ...S.card, marginBottom: "1.25rem" }}>
        <h3 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: "0.85rem", marginBottom: "1rem" }}>
          Fulfillment Status
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.75rem" }}>
          {[
            { key: "delivered", label: "Delivered", color: "#22c55e" },
            { key: "pending",   label: "Pending",   color: "#F59E0B" },
            { key: "failed",    label: "Failed",    color: "#ef4444" },
          ].map(({ key, label, color }) => (
            <div key={key} style={{ textAlign: "center", padding: "0.75rem", background: `${color}0D`, borderRadius: 10, border: `1px solid ${color}25` }}>
              <p style={{ fontSize: "1.4rem", fontWeight: 800, color, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                {fb[key] || 0}
              </p>
              <p style={{ fontSize: "0.7rem", color: "#94a3b8", marginTop: 2 }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Fraud signals */}
      {suspiciousIps.length > 0 && (
        <div style={{ ...S.card, marginBottom: "1.25rem", borderColor: "rgba(239,68,68,0.2)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.875rem" }}>
            <Shield size={16} style={{ color: "#ef4444" }} />
            <h3 style={{ color: "#ef4444", fontWeight: 700, fontSize: "0.85rem" }}>
              Suspicious IPs ({suspiciousIps.length})
            </h3>
          </div>
          <p style={{ fontSize: "0.75rem", color: "#64748b", marginBottom: "0.75rem" }}>
            These IPs submitted more than one claim. May indicate shared WiFi or abuse.
          </p>
          {suspiciousIps.slice(0, 8).map(({ _id: ip, count }) => (
            <div key={ip} style={{ display: "flex", justifyContent: "space-between", padding: "0.4rem 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <span style={{ fontSize: "0.8rem", color: "#94a3b8", fontFamily: "monospace" }}>{ip}</span>
              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#ef4444" }}>{count} claims</span>
            </div>
          ))}
        </div>
      )}

      {/* Recent claims table */}
      <div style={S.card}>
        <h3 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: "0.85rem", marginBottom: "1rem" }}>
          Recent Claims ({recentClaims.length})
        </h3>
        {recentClaims.length === 0 ? (
          <p style={{ color: "#64748b", fontSize: "0.82rem" }}>No claims yet.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                  {["User", "Phone", "Amount", "Status", "Date"].map((h) => (
                    <th key={h} style={{ textAlign: "left", padding: "0.4rem 0.5rem", color: "#64748b", fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentClaims.map((c) => (
                  <tr key={c._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <td style={{ padding: "0.5rem", color: "#f1f5f9" }}>
                      {c.user?.firstName} {c.user?.lastName}
                      <div style={{ fontSize: "0.7rem", color: "#64748b" }}>{c.user?.email}</div>
                    </td>
                    <td style={{ padding: "0.5rem", color: "#94a3b8" }}>{c.phone_number || "—"}</td>
                    <td style={{ padding: "0.5rem", color: "#22c55e", fontWeight: 700 }}>{fmt(c.amount_credited)}</td>
                    <td style={{ padding: "0.5rem" }}>
                      <span style={{
                        fontSize: "0.68rem", fontWeight: 700, borderRadius: 100, padding: "0.15rem 0.5rem",
                        background: c.fulfillment_status === "delivered" ? "rgba(34,197,94,0.1)" : c.fulfillment_status === "pending" ? "rgba(245,158,11,0.1)" : "rgba(239,68,68,0.1)",
                        color: c.fulfillment_status === "delivered" ? "#22c55e" : c.fulfillment_status === "pending" ? "#F59E0B" : "#ef4444",
                      }}>
                        {c.fulfillment_status || "delivered"}
                      </span>
                    </td>
                    <td style={{ padding: "0.5rem", color: "#64748b" }}>{formatDate(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Campaign list row ─────────────────────────────────────────────────────

const CampaignRow = ({ campaign, onEdit, onToggle, onAnalytics, toggling }) => {
  const badge = statusBadge(campaign.status);
  const rewardType = REWARD_TYPES.find((t) => t.value === campaign.reward_type) || REWARD_TYPES[0];

  return (
    <div style={{
      ...S.card, marginBottom: "0.875rem",
      borderColor: campaign.status === "active" ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.07)",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: "0.875rem", flexWrap: "wrap" }}>
        {/* Icon */}
        <div style={{
          width: 42, height: 42, borderRadius: 10, flexShrink: 0,
          background: `${rewardType.color}18`,
          border: `1px solid ${rewardType.color}30`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <rewardType.icon size={18} style={{ color: rewardType.color }} />
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: 4 }}>
            <span style={{
              fontSize: "0.9rem", fontWeight: 700, color: "#f1f5f9",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {campaign.title}
            </span>
            <span style={{
              fontSize: "0.65rem", fontWeight: 700, borderRadius: 100,
              padding: "0.15rem 0.5rem", background: badge.bg, color: badge.color,
            }}>
              {badge.label}
            </span>
            <span style={{
              fontSize: "0.65rem", fontWeight: 700, borderRadius: 100,
              padding: "0.15rem 0.5rem",
              background: `${rewardType.color}15`, color: rewardType.color,
            }}>
              {rewardType.label}
            </span>
          </div>

          <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", fontSize: "0.76rem", color: "#64748b" }}>
            <span><strong style={{ color: "#94a3b8" }}>{fmt(campaign.reward_amount)}</strong> reward</span>
            <span><strong style={{ color: "#94a3b8" }}>{campaign.claimed_count}</strong>/{campaign.total_winners} claimed</span>
            <span>Ends {formatDate(campaign.end_time)}</span>
          </div>

          {campaign.reward_type === "DATA" && campaign.data_plan?.label && (
            <p style={{ fontSize: "0.72rem", color: "#06b6d4", marginTop: 4 }}>
              Plan: {campaign.data_plan.label} · {campaign.data_plan.network}
            </p>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0, alignItems: "center" }}>
          <button onClick={() => onAnalytics(campaign._id)} style={S.btnGhost} title="Analytics">
            <BarChart3 size={13} />
          </button>
          <button onClick={() => onEdit(campaign)} style={S.btnGhost} title="Edit">
            <Edit3 size={13} />
          </button>
          {campaign.status === "active" ? (
            <button
              onClick={() => onToggle(campaign._id, "deactivate")}
              disabled={toggling === campaign._id}
              style={S.btnDanger}
            >
              {toggling === campaign._id
                ? <Loader2 size={12} style={{ animation: "spin 0.8s linear infinite" }} />
                : <XCircle size={12} />}
              Deactivate
            </button>
          ) : (
            <button
              onClick={() => onToggle(campaign._id, "activate")}
              disabled={toggling === campaign._id}
              style={S.btnSuccess}
            >
              {toggling === campaign._id
                ? <Loader2 size={12} style={{ animation: "spin 0.8s linear infinite" }} />
                : <CheckCircle size={12} />}
              Activate
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────

const GiveawayManagement = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [page, setPage]           = useState(1);
  const [total, setTotal]         = useState(0);

  // Panel state: "list" | "create" | "edit" | "analytics"
  const [panel, setPanel]         = useState("list");
  const [editing, setEditing]     = useState(null);
  const [analyticsId, setAnalyticsId] = useState(null);
  const [saving, setSaving]       = useState(false);
  const [toggling, setToggling]   = useState(null);

  const loadCampaigns = useCallback(async (p = 1) => {
    setLoading(true); setError(null);
    try {
      const data = await adminListCampaigns(p);
      setCampaigns(data.campaigns || []);
      setTotal(data.total || 0);
      setPage(p);
    } catch {
      setError("Failed to load campaigns.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCampaigns(); }, [loadCampaigns]);

  const handleSave = async (form) => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        reward_amount: Number(form.reward_amount),
        total_winners: Number(form.total_winners),
        start_time:    new Date(form.start_time).toISOString(),
        end_time:      new Date(form.end_time).toISOString(),
      };
      if (form.reward_type !== "DATA") delete payload.data_plan;

      if (editing) {
        await adminEditCampaign(editing._id, payload);
      } else {
        await adminCreateCampaign(payload);
      }
      await loadCampaigns(page);
      setPanel("list");
      setEditing(null);
    } catch (err) {
      alert(err?.response?.data?.message || "Save failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id, action) => {
    setToggling(id);
    try {
      if (action === "activate") await adminActivateCampaign(id);
      else                       await adminDeactivateCampaign(id);
      await loadCampaigns(page);
    } catch (err) {
      alert(err?.response?.data?.message || "Action failed.");
    } finally {
      setToggling(null);
    }
  };

  const openEdit = (campaign) => {
    setEditing(campaign);
    setPanel("edit");
  };

  const openAnalytics = (id) => {
    setAnalyticsId(id);
    setPanel("analytics");
  };

  // ── Render ─────────────────────────────────────────────────────────────

  const activeCampaign = campaigns.find((c) => c.status === "active");

  return (
    <div style={{ minHeight: "100vh", background: "#08080f", fontFamily: "'Inter',sans-serif" }}>
      <NavBar />

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "2rem 1.5rem" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: 4 }}>
              <Gift size={20} style={{ color: "#F97316" }} />
              <h1 style={{
                fontFamily: "'Plus Jakarta Sans',sans-serif",
                fontWeight: 800, fontSize: "1.4rem", color: "#f1f5f9", margin: 0,
              }}>
                Giveaway Management
              </h1>
            </div>
            <p style={{ color: "rgba(148,163,184,0.6)", fontSize: "0.82rem" }}>
              {total} campaign{total !== 1 ? "s" : ""} total
              {activeCampaign ? ` · 1 active` : " · none active"}
            </p>
          </div>

          {panel === "list" && (
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button onClick={() => loadCampaigns(page)} style={S.btnGhost}>
                <RefreshCw size={13} />
              </button>
              <button onClick={() => { setEditing(null); setPanel("create"); }} style={S.btnPrimary}>
                <Plus size={14} /> New Campaign
              </button>
            </div>
          )}
        </div>

        {/* Active campaign callout */}
        {panel === "list" && activeCampaign && (
          <div style={{
            ...S.card, marginBottom: "1.5rem",
            borderColor: "rgba(34,197,94,0.3)",
            background: "rgba(34,197,94,0.05)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#22c55e" }}>Active Campaign</span>
            </div>
            <p style={{ color: "#f1f5f9", fontWeight: 700, marginTop: 4 }}>{activeCampaign.title}</p>
            <p style={{ color: "#64748b", fontSize: "0.78rem", marginTop: 2 }}>
              {activeCampaign.claimed_count}/{activeCampaign.total_winners} slots claimed
              · Ends {formatDate(activeCampaign.end_time)}
            </p>
          </div>
        )}

        {/* Panel: Create */}
        {panel === "create" && (
          <div style={S.card}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.5rem" }}>
              <Plus size={16} style={{ color: "#6366f1" }} />
              <h2 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: "1rem", margin: 0 }}>
                Create Campaign
              </h2>
            </div>
            <CampaignForm
              initial={emptyForm}
              onSave={handleSave}
              onCancel={() => setPanel("list")}
              saving={saving}
            />
          </div>
        )}

        {/* Panel: Edit */}
        {panel === "edit" && editing && (
          <div style={S.card}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.5rem" }}>
              <Edit3 size={16} style={{ color: "#6366f1" }} />
              <h2 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: "1rem", margin: 0 }}>
                Edit Campaign
              </h2>
            </div>
            <CampaignForm
              initial={{
                ...editing,
                start_time: toLocalDatetimeValue(editing.start_time),
                end_time:   toLocalDatetimeValue(editing.end_time),
                data_plan:  editing.data_plan || { service_id: "", network: "MTN", label: "" },
              }}
              onSave={handleSave}
              onCancel={() => { setEditing(null); setPanel("list"); }}
              saving={saving}
            />
          </div>
        )}

        {/* Panel: Analytics */}
        {panel === "analytics" && analyticsId && (
          <AnalyticsPanel
            campaignId={analyticsId}
            onBack={() => { setAnalyticsId(null); setPanel("list"); }}
          />
        )}

        {/* Panel: List */}
        {panel === "list" && (
          <>
            {loading ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "#6366f1" }}>
                <Loader2 size={24} style={{ animation: "spin 0.8s linear infinite" }} />
                <p style={{ marginTop: 8, fontSize: "0.82rem", color: "#64748b" }}>Loading campaigns…</p>
              </div>
            ) : error ? (
              <div style={{ textAlign: "center", padding: "2rem", color: "#ef4444" }}>
                <AlertCircle size={22} />
                <p style={{ marginTop: 8 }}>{error}</p>
                <button onClick={() => loadCampaigns()} style={{ ...S.btnGhost, margin: "1rem auto 0" }}>
                  <RefreshCw size={13} /> Retry
                </button>
              </div>
            ) : campaigns.length === 0 ? (
              <div style={{ ...S.card, textAlign: "center", padding: "3rem" }}>
                <Gift size={32} style={{ color: "#334155", marginBottom: 12 }} />
                <p style={{ color: "#64748b", fontWeight: 600 }}>No campaigns yet</p>
                <p style={{ color: "#475569", fontSize: "0.8rem", marginTop: 4 }}>
                  Create your first giveaway campaign to get started.
                </p>
              </div>
            ) : (
              <>
                {campaigns.map((c) => (
                  <CampaignRow
                    key={c._id}
                    campaign={c}
                    onEdit={openEdit}
                    onToggle={handleToggle}
                    onAnalytics={openAnalytics}
                    toggling={toggling}
                  />
                ))}

                {/* Pagination */}
                {total > 20 && (
                  <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", marginTop: "1rem" }}>
                    <button
                      onClick={() => loadCampaigns(page - 1)}
                      disabled={page <= 1}
                      style={S.btnGhost}
                    >
                      Prev
                    </button>
                    <span style={{ color: "#64748b", fontSize: "0.82rem", alignSelf: "center" }}>
                      Page {page} of {Math.ceil(total / 20)}
                    </span>
                    <button
                      onClick={() => loadCampaigns(page + 1)}
                      disabled={page >= Math.ceil(total / 20)}
                      style={S.btnGhost}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default GiveawayManagement;
