// src/pages/AdminTransactions.jsx
//
// Admin Transactions view — redesigned with the panel's new signature
// element (StatusStrip) and a table treatment that reads like a ledger:
// monospace numerics for amounts/references, and a left-border color
// accent per row instead of a pill-only status indicator, so scanning
// down the table for trouble is a peripheral-vision task, not a reading one.

import React, { useEffect, useState } from "react";
import NavBar from "../admin/navbar.jsx";
import StatusStrip from "../admin/StatusStrip.jsx";
import { AlertTriangle, RefreshCw, Mail, Phone, Pencil, X, CheckCircle2 } from "lucide-react";
import { getAllTransactions, updateTransaction } from "../api/transactionsAdminApi.js";

const STATUS_OPTIONS = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Processing", value: "processing" },
  { label: "Reconciling", value: "reconciling" },
  { label: "Success", value: "success" },
  { label: "Failed", value: "failed" },
  { label: "Reversed", value: "reversed" },
];

const STATUS_COLORS = {
  pending: "#94a3b8",
  processing: "#38bdf8",
  reconciling: "#fbbf24",
  success: "#34d399",
  failed: "#f87171",
  reversed: "#fbbf24",
};

const fmt = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;
const fmtDate = (d) => new Date(d).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" });
const mono = { fontFamily: "'JetBrains Mono', monospace" };

const thStyle = { padding: "0.7rem 1rem", textAlign: "left", fontSize: "0.66rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "rgba(148,163,184,0.5)" };
const tdStyle = { padding: "0.65rem 1rem" };

/* ── Edit Modal ── */
const EditModal = ({ tx, onClose, onSaved }) => {
  const [status, setStatus] = useState(tx.status);
  const [message, setMessage] = useState(tx.message || "");
  const [refundApplied, setRefundApplied] = useState(!!tx.refundApplied);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    setSaving(true); setError("");
    try {
      const res = await updateTransaction(tx.id, { status, message, refundApplied });
      setSuccess(true);
      setTimeout(() => { onSaved(res.transaction); onClose(); }, 900);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally { setSaving(false); }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem", fontFamily: "'Inter', sans-serif" }}>
      <div style={{ background: "#13131f", border: "1px solid rgba(99,102,241,0.25)", borderRadius: 18, width: "100%", maxWidth: 460, boxShadow: "0 24px 64px rgba(0,0,0,0.6)", overflow: "hidden" }}>

        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(99,102,241,0.06)" }}>
          <div>
            <p style={{ fontWeight: 700, fontSize: "0.95rem", color: "#f1f5f9", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Edit Transaction</p>
            <p style={{ ...mono, fontSize: "0.7rem", color: "rgba(148,163,184,0.5)", marginTop: "0.1rem" }}>{tx.reference}</p>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "50%", width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "rgba(148,163,184,0.7)" }}>
            <X size={14} />
          </button>
        </div>

        <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          {error && (
            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "0.65rem 0.875rem", color: "#f87171", fontSize: "0.82rem" }}>
              {error}
            </div>
          )}

          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: "0.75rem 1rem", fontSize: "0.78rem", color: "rgba(203,213,225,0.85)" }}>
            <p><strong>Customer:</strong> {tx.customer?.name || "—"} {tx.customer?.email ? `(${tx.customer.email})` : ""}</p>
            <p style={{ marginTop: 4 }}><strong>Amount:</strong> <span style={mono}>{fmt(tx.amount)}</span> · <strong>Service:</strong> {tx.serviceType}</p>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "rgba(148,163,184,0.7)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "0.4rem" }}>
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ width: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "0.7rem 0.875rem", color: "#e2e8f0", fontSize: "0.85rem", outline: "none" }}
            >
              {STATUS_OPTIONS.filter((o) => o.value).map((o) => (
                <option key={o.value} value={o.value} style={{ background: "#13131f" }}>{o.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "rgba(148,163,184,0.7)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "0.4rem" }}>
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              style={{ width: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "0.7rem 0.875rem", color: "#e2e8f0", fontSize: "0.85rem", outline: "none", resize: "vertical", fontFamily: "inherit" }}
            />
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.82rem", color: "#cbd5e1", cursor: "pointer" }}>
            <input type="checkbox" checked={refundApplied} onChange={(e) => setRefundApplied(e.target.checked)} style={{ accentColor: "#6366f1", cursor: "pointer" }} />
            Refund applied
          </label>
        </div>

        <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: "0.6rem", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "0.6rem 1.1rem", borderRadius: 8, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(148,163,184,0.8)", fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving || success} style={{
            padding: "0.6rem 1.25rem", borderRadius: 8, border: "none", cursor: saving || success ? "default" : "pointer",
            background: success ? "rgba(16,185,129,0.8)" : "linear-gradient(135deg,#6366f1,#8b5cf6)",
            color: "#fff", fontSize: "0.82rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.4rem",
            boxShadow: "0 4px 14px rgba(99,102,241,0.35)", opacity: saving ? 0.7 : 1,
          }}>
            {success ? <><CheckCircle2 size={14} />Saved!</> : saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getAllTransactions({ page, limit, status: status || undefined })
      .then((data) => {
        if (cancelled) return;
        setTransactions(data.transactions || []);
        setTotal(data.total || 0);
      })
      .catch(console.error)
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [page, limit, status]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const revenueToday = transactions
    .filter((t) => t.status === "success" && new Date(t.createdAt).toDateString() === new Date().toDateString())
    .reduce((sum, t) => sum + (t.amount || 0), 0);
  const failedCount = transactions.filter((t) => t.status === "failed").length;

  const handleSaved = (updatedTx) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === updatedTx._id ? { ...t, status: updatedTx.status, message: updatedTx.message, refundApplied: updatedTx.refundApplied } : t))
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A12", fontFamily: "'Inter', sans-serif" }}>
      <NavBar />
      <StatusStrip revenueToday={revenueToday} txToday={total} failedCount={failedCount} />

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "2rem 1.5rem" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "#f1f5f9", margin: "0 0 0.3rem" }}>
              Transactions
            </h1>
            <p style={{ color: "rgba(148,163,184,0.6)", fontSize: "0.85rem" }}>
              All purchases with customer contact info — click Edit to update status or add notes
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "0.25rem" }}>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => { setStatus(opt.value); setPage(1); }}
                style={{
                  border: "none", cursor: "pointer", padding: "0.4rem 0.8rem", borderRadius: 7,
                  fontSize: "0.75rem", fontWeight: 700,
                  background: status === opt.value ? "rgba(99,102,241,0.18)" : "transparent",
                  color: status === opt.value ? "#a5b4fc" : "rgba(148,163,184,0.6)",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "4rem", color: "rgba(99,102,241,0.6)", gap: "0.6rem" }}>
            <RefreshCw size={18} style={{ animation: "spin 1s linear infinite" }} />
            <span style={{ fontSize: "0.88rem" }}>Loading transactions…</span>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : transactions.length === 0 ? (
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "3rem", textAlign: "center" }}>
            <AlertTriangle size={28} style={{ color: "rgba(148,163,184,0.4)", marginBottom: "0.75rem" }} />
            <p style={{ fontSize: "0.85rem", color: "rgba(148,163,184,0.55)" }}>No transactions found</p>
          </div>
        ) : (
          <>
            <div style={{ overflowX: "auto", borderRadius: 14, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.02)" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem", color: "#cbd5e1" }}>
                <thead style={{ background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                  <tr>
                    <th style={{ ...thStyle, width: 4, padding: 0 }}></th>
                    <th style={thStyle}>Date</th>
                    <th style={thStyle}>Customer</th>
                    <th style={thStyle}>Contact</th>
                    <th style={thStyle}>Service</th>
                    <th style={{ ...thStyle, textAlign: "right" }}>Amount</th>
                    <th style={thStyle}>Status</th>
                    <th style={thStyle}>Reference</th>
                    <th style={{ ...thStyle, textAlign: "center" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => {
                    const accent = STATUS_COLORS[t.status] || "#6366f1";
                    return (
                      <tr key={t.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                        <td style={{ padding: 0, background: accent, width: 4 }}></td>
                        <td style={{ ...tdStyle, ...mono, fontSize: "0.74rem", color: "rgba(148,163,184,0.7)" }}>{fmtDate(t.createdAt)}</td>
                        <td style={tdStyle}>
                          {t.customer ? t.customer.name || "—" : <span style={{ color: "rgba(148,163,184,0.4)" }}>User deleted</span>}
                        </td>
                        <td style={tdStyle}>
                          {t.customer ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                              {t.customer.email && (
                                <a href={`mailto:${t.customer.email}`} style={{ display: "flex", alignItems: "center", gap: 4, color: "#a5b4fc", textDecoration: "none", fontSize: "0.75rem" }}>
                                  <Mail size={12} /> {t.customer.email}
                                </a>
                              )}
                              {t.customer.phone && (
                                <a href={`tel:${t.customer.phone}`} style={{ display: "flex", alignItems: "center", gap: 4, color: "rgba(148,163,184,0.7)", textDecoration: "none", fontSize: "0.75rem" }}>
                                  <Phone size={12} /> {t.customer.phone}
                                </a>
                              )}
                            </div>
                          ) : "—"}
                        </td>
                        <td style={{ ...tdStyle, textTransform: "capitalize" }}>{t.serviceType}</td>
                        <td style={{ ...tdStyle, ...mono, textAlign: "right", fontWeight: 700 }}>{fmt(t.amount)}</td>
                        <td style={tdStyle}>
                          <span style={{
                            padding: "0.2rem 0.55rem", borderRadius: 6, fontSize: "0.7rem", fontWeight: 700,
                            background: `${accent}18`, color: accent, textTransform: "capitalize",
                          }}>
                            {t.status}
                          </span>
                          {t.refundApplied && (
                            <span style={{ marginLeft: 6, fontSize: "0.68rem", color: "#34d399" }}>↩ refunded</span>
                          )}
                        </td>
                        <td style={{ ...tdStyle, ...mono, fontSize: "0.72rem", color: "rgba(148,163,184,0.5)" }}>{t.reference}</td>
                        <td style={{ ...tdStyle, textAlign: "center" }}>
                          <button
                            onClick={() => setEditing(t)}
                            style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", padding: "0.32rem 0.65rem", borderRadius: 6, background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.28)", color: "#a5b4fc", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}
                          >
                            <Pencil size={11} /> Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem" }}>
              <p style={{ ...mono, fontSize: "0.75rem", color: "rgba(148,163,184,0.5)" }}>
                {page} / {totalPages} · {total} total
              </p>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} style={{ padding: "0.4rem 0.9rem", borderRadius: 8, fontSize: "0.75rem", fontWeight: 700, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", color: page <= 1 ? "rgba(148,163,184,0.3)" : "#cbd5e1", cursor: page <= 1 ? "default" : "pointer" }}>
                  Previous
                </button>
                <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} style={{ padding: "0.4rem 0.9rem", borderRadius: 8, fontSize: "0.75rem", fontWeight: 700, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", color: page >= totalPages ? "rgba(148,163,184,0.3)" : "#cbd5e1", cursor: page >= totalPages ? "default" : "pointer" }}>
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {editing && (
        <EditModal tx={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />
      )}
    </div>
  );
};

export default AdminTransactions;
