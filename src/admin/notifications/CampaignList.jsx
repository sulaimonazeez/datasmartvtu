// src/admin/notifications/CampaignList.jsx
import React from "react";
import { Plus, Copy, Trash2, Eye, Send, CalendarClock, Ban, RefreshCw } from "lucide-react";

const STATUS_COLORS = {
  draft:     "#94a3b8",
  scheduled: "#38bdf8",
  queued:    "#a78bfa",
  sending:   "#fbbf24",
  completed: "#34d399",
  failed:    "#f87171",
  cancelled: "#64748B",
};

const StatusBadge = ({ status }) => (
  <span style={{
    fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em",
    padding: "0.2rem 0.55rem", borderRadius: 999,
    background: `${STATUS_COLORS[status]}1a`, color: STATUS_COLORS[status],
    border: `1px solid ${STATUS_COLORS[status]}40`,
  }}>
    {status}
  </span>
);

const CampaignList = ({ campaigns, loading, onCreate, onEdit, onPreview, onDelete, onDuplicate, onSendNow, onCancel, onRefresh }) => (
  <div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
      <div>
        <h2 style={{ fontWeight: 800, fontSize: "1.2rem", color: "#f1f5f9", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Notification Center</h2>
        <p style={{ fontSize: "0.8rem", color: "rgba(148,163,184,0.6)" }}>Email campaigns &amp; in-app broadcasts — SMS/push ready for later</p>
      </div>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button onClick={onRefresh} style={iconBtn}><RefreshCw size={14} /></button>
        <button onClick={onCreate} style={{ ...iconBtn, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", paddingLeft: "0.9rem", paddingRight: "1rem", width: "auto" }}>
          <Plus size={14} /> New campaign
        </button>
      </div>
    </div>

    {loading ? (
      <div style={{ padding: "3rem", textAlign: "center", color: "rgba(148,163,184,0.5)" }}>Loading campaigns…</div>
    ) : campaigns.length === 0 ? (
      <div style={{ padding: "3rem", textAlign: "center", color: "rgba(148,163,184,0.5)", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: 14 }}>
        No campaigns yet — create your first one.
      </div>
    ) : (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
        {campaigns.map((c) => {
          const total = c.stats?.totalRecipients * (c.channels?.length || 1) || 0;
          const delivered = (c.stats?.sent || 0) + (c.stats?.skipped || 0);
          const pct = total ? Math.round((delivered / total) * 100) : 0;
          return (
            <div key={c._id} style={{
              background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 12, padding: "0.9rem 1.1rem", display: "flex", alignItems: "center", gap: "1rem",
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                  <span style={{ fontWeight: 700, color: "#e2e8f0", fontSize: "0.88rem" }}>{c.title}</span>
                  <StatusBadge status={c.status} />
                  {c.isRecurring && <span style={{ fontSize: "0.65rem", color: "#a5b4fc" }}>↻ daily {c.recurrence?.enabled ? "" : "(paused)"}</span>}
                </div>
                <p style={{ fontSize: "0.75rem", color: "rgba(148,163,184,0.6)" }}>
                  {c.channels?.join(", ")} · {c.audience?.segment} audience
                  {c.status !== "draft" && total > 0 && ` · ${delivered}/${total} delivered (${pct}%)`}
                  {c.stats?.failed > 0 && ` · ${c.stats.failed} failed`}
                </p>
              </div>

              <div style={{ display: "flex", gap: "0.35rem", flexShrink: 0 }}>
                <button title="Preview" onClick={() => onPreview(c)} style={iconBtn}><Eye size={13} /></button>
                {["draft", "scheduled"].includes(c.status) && (
                  <>
                    <button title="Edit" onClick={() => onEdit(c)} style={iconBtn}>Edit</button>
                    <button title="Send now" onClick={() => onSendNow(c)} style={iconBtn}><Send size={13} /></button>
                  </>
                )}
                {c.status === "scheduled" && (
                  <button title="Cancel" onClick={() => onCancel(c)} style={iconBtn}><Ban size={13} /></button>
                )}
                <button title="Duplicate" onClick={() => onDuplicate(c)} style={iconBtn}><Copy size={13} /></button>
                {c.status !== "sending" && (
                  <button title="Delete" onClick={() => onDelete(c)} style={{ ...iconBtn, color: "#f87171" }}><Trash2 size={13} /></button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);

const iconBtn = {
  display: "flex", alignItems: "center", gap: "0.3rem", justifyContent: "center",
  width: 34, height: 30, borderRadius: 8, fontSize: "0.72rem", fontWeight: 600,
  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
  color: "#cbd5e1", cursor: "pointer",
};

export default CampaignList;
