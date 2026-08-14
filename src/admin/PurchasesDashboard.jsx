import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "./navbar.jsx";
import axiosInstance from "../api/utilities.jsx";
import {
  ArrowLeft, RefreshCw, Search, Copy, Check, X,
  TrendingUp, AlertTriangle, Clock, CheckCircle2, XCircle, Wallet,
} from "lucide-react";

const naira = (n) =>
  "₦" + Number(n || 0).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtDate = (d) =>
  new Date(d).toLocaleString("en-NG", {
    timeZone: "Africa/Lagos", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });

const STATUS_STYLE = {
  success:     { bg: "rgba(16,185,129,0.12)",  border: "rgba(16,185,129,0.3)",  text: "#34d399" },
  failed:      { bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.3)",   text: "#f87171" },
  pending:     { bg: "rgba(240,165,0,0.12)",   border: "rgba(240,165,0,0.3)",   text: "#F0A500" },
  processing:  { bg: "rgba(240,165,0,0.12)",   border: "rgba(240,165,0,0.3)",   text: "#F0A500" },
  reconciling: { bg: "rgba(99,102,241,0.12)",  border: "rgba(99,102,241,0.3)",  text: "#a5b4fc" },
  reversed:    { bg: "rgba(148,163,184,0.12)", border: "rgba(148,163,184,0.3)", text: "#94a3b8" },
};

const StatCard = ({ icon: Icon, label, value, accent, highlight }) => (
  <div style={{
    background: highlight ? "rgba(239,68,68,0.06)" : "rgba(255,255,255,0.02)",
    border: `1px solid ${highlight ? "rgba(239,68,68,0.25)" : "rgba(255,255,255,0.07)"}`,
    borderRadius: 14, padding: "1rem 1.1rem", flex: "1 1 160px", minWidth: 160,
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
      <Icon size={14} style={{ color: accent }} />
      <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "rgba(148,163,184,0.7)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {label}
      </span>
    </div>
    <div style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "#f1f5f9" }}>
      {value}
    </div>
  </div>
);

const StatusBadge = ({ status, needsReview }) => {
  const style = STATUS_STYLE[status] || STATUS_STYLE.reversed;
  if (needsReview) {
    return (
      <span style={{
        display: "inline-flex", alignItems: "center", gap: "0.3rem",
        padding: "0.3rem 0.6rem", borderRadius: 999, fontSize: "0.7rem", fontWeight: 700,
        background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171",
      }}>
        <AlertTriangle size={11} /> Needs Review
      </span>
    );
  }
  return (
    <span style={{
      display: "inline-block", padding: "0.3rem 0.6rem", borderRadius: 999,
      fontSize: "0.7rem", fontWeight: 700, textTransform: "capitalize",
      background: style.bg, border: `1px solid ${style.border}`, color: style.text,
    }}>
      {status}
    </span>
  );
};

const CopyRef = ({ value }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      style={{
        display: "inline-flex", alignItems: "center", gap: "0.3rem", background: "none", border: "none",
        cursor: "pointer", color: copied ? "#34d399" : "rgba(148,163,184,0.6)", fontSize: "0.7rem", fontFamily: "monospace", padding: 0,
      }}
      title={value}
    >
      {value?.length > 18 ? value.slice(0, 18) + "…" : value}
      {copied ? <Check size={11} /> : <Copy size={11} />}
    </button>
  );
};

const SelectFilter = ({ value, onChange, options, placeholder }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    style={{
      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 10, padding: "0.55rem 0.8rem", color: "#e2e8f0", fontSize: "0.8rem", outline: "none",
    }}
  >
    <option value="">{placeholder}</option>
    {options.map((o) => <option key={o} value={o}>{o}</option>)}
  </select>
);

const EditModal = ({ purchase, onClose, onSaved }) => {
  const [status, setStatus] = useState(purchase.status);
  const [message, setMessage] = useState(purchase.message || "");
  const [refundApplied, setRefundApplied] = useState(purchase.refundApplied);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    setSaving(true); setError("");
    try {
      const res = await axiosInstance.put(`/api/admin/purchases/${purchase._id}`, { status, message, refundApplied });
      onSaved(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally { setSaving(false); }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem", fontFamily: "'Inter',sans-serif",
    }}>
      <div style={{
        background: "#13131f", border: "1px solid rgba(99,102,241,0.25)", borderRadius: 18,
        width: "100%", maxWidth: 480, boxShadow: "0 24px 64px rgba(0,0,0,0.6)", overflow: "hidden",
      }}>
        <div style={{
          padding: "1.25rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(99,102,241,0.06)",
        }}>
          <div>
            <p style={{ fontWeight: 700, fontSize: "0.95rem", color: "#f1f5f9", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Edit Transaction</p>
            <p style={{ fontSize: "0.7rem", color: "rgba(148,163,184,0.5)", marginTop: "0.1rem" }}>{purchase.reference}</p>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "50%", width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "rgba(148,163,184,0.7)" }}>
            <X size={14} />
          </button>
        </div>

        <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "0.65rem 0.875rem", color: "#f87171", fontSize: "0.82rem" }}>{error}</div>}

          <div style={{
            background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "0.85rem 1rem",
            fontSize: "0.8rem", color: "rgba(226,232,240,0.85)", lineHeight: 1.6,
          }}>
            <div><strong>Customer:</strong> {purchase.customerName} ({purchase.customerEmail})</div>
            <div><strong>Amount:</strong> {naira(purchase.amount)} · <strong>Service:</strong> {purchase.serviceType}</div>
            <div><strong>Balance:</strong> {naira(purchase.balanceBefore)} → {naira(purchase.balanceAfter)} · <strong>Now:</strong> {naira(purchase.currentBalance)}</div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "rgba(148,163,184,0.7)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "0.4rem" }}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "0.7rem 0.875rem", color: "#e2e8f0", fontSize: "0.85rem", outline: "none" }}>
              {["pending", "processing", "reconciling", "success", "failed", "reversed"].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "rgba(148,163,184,0.7)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "0.4rem" }}>Message</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} style={{ width: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "0.7rem 0.875rem", color: "#e2e8f0", fontSize: "0.85rem", outline: "none", resize: "vertical", fontFamily: "inherit" }} />
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.85rem", color: "#e2e8f0" }}>
            <input type="checkbox" checked={refundApplied} onChange={(e) => setRefundApplied(e.target.checked)} />
            Refund applied
          </label>
        </div>

        <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: "0.6rem", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "0.6rem 1.1rem", borderRadius: 8, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(148,163,184,0.8)", fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ padding: "0.6rem 1.25rem", borderRadius: 8, border: "none", cursor: saving ? "default" : "pointer", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: "0.82rem", fontWeight: 700, opacity: saving ? 0.7 : 1 }}>
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

const PurchasesDashboard = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({});
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");
  const [needsReviewOnly, setNeedsReviewOnly] = useState(false);
  const [editingRow, setEditingRow] = useState(null);

  const fetchData = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/api/admin/purchases/dashboard", {
        params: {
          page, limit: 25,
          status: statusFilter || undefined,
          serviceType: serviceFilter || undefined,
          search: search || undefined,
          needsReview: needsReviewOnly ? "true" : undefined,
        },
      });
      setRows(res.data.data);
      setStats(res.data.stats);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  }, [search, statusFilter, serviceFilter, needsReviewOnly]);

  useEffect(() => {
    const t = setTimeout(() => fetchData(1), 350); // debounce search
    return () => clearTimeout(t);
  }, [fetchData]);

  return (
    <div style={{ minHeight: "100vh", background: "#08080f", fontFamily: "'Inter',sans-serif" }}>
      <NavBar />
      <div style={{ maxWidth: 1300, margin: "0 auto", padding: "2rem 1.5rem" }}>

        <button onClick={() => navigate("/admin")} style={{ display: "flex", alignItems: "center", gap: "0.4rem", background: "none", border: "none", cursor: "pointer", color: "rgba(148,163,184,0.5)", fontSize: "0.78rem", fontWeight: 600, padding: 0, marginBottom: "0.75rem" }}>
          <ArrowLeft size={13} /> Back to Dashboard
        </button>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem", flexWrap: "wrap", gap: "0.75rem" }}>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "#f1f5f9", margin: 0 }}>Purchases</h1>
          <button onClick={() => fetchData(pagination.page)} style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.55rem 1rem", borderRadius: 8, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(148,163,184,0.7)", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}>
            <RefreshCw size={13} style={loading ? { animation: "spin 1s linear infinite" } : {}} /> Refresh
          </button>
        </div>

        {/* Stat cards */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", marginBottom: "1.5rem" }}>
          <StatCard icon={TrendingUp} label="Total Transactions" value={stats.totalTransactions ?? "—"} accent="#a5b4fc" />
          <StatCard icon={CheckCircle2} label="Successful" value={stats.successCount ?? "—"} accent="#34d399" />
          <StatCard icon={Clock} label="Pending" value={stats.pendingCount ?? "—"} accent="#F0A500" />
          <StatCard icon={XCircle} label="Failed" value={stats.failedCount ?? "—"} accent="#f87171" />
          <StatCard icon={Wallet} label="Total Volume" value={naira(stats.totalVolume)} accent="#34d399" />
          <StatCard icon={AlertTriangle} label="Needs Review" value={stats.needsReviewCount ?? "—"} accent="#f87171" highlight={stats.needsReviewCount > 0} />
        </div>

        {/* Filter bar */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginBottom: "1.25rem", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1 1 240px" }}>
            <Search size={13} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "rgba(148,163,184,0.4)" }} />
            <input
              placeholder="Search name, email, phone, reference…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "0.55rem 0.8rem 0.55rem 2rem", color: "#e2e8f0", fontSize: "0.82rem", outline: "none" }}
            />
          </div>
          <SelectFilter value={statusFilter} onChange={setStatusFilter} placeholder="All statuses" options={["pending", "processing", "reconciling", "success", "failed", "reversed"]} />
          <SelectFilter value={serviceFilter} onChange={setServiceFilter} placeholder="All services" options={["data", "airtime", "cable", "electricity", "exam"]} />
          <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.8rem", color: "#f87171", cursor: "pointer", padding: "0.55rem 0.8rem", borderRadius: 10, border: "1px solid rgba(239,68,68,0.25)", background: needsReviewOnly ? "rgba(239,68,68,0.1)" : "transparent" }}>
            <input type="checkbox" checked={needsReviewOnly} onChange={(e) => setNeedsReviewOnly(e.target.checked)} />
            Needs Review only
          </label>
        </div>

        {/* Table */}
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, overflow: "hidden", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" }}>
          {loading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "4rem", color: "rgba(99,102,241,0.6)", gap: "0.6rem" }}>
              <RefreshCw size={18} style={{ animation: "spin 1s linear infinite" }} />
              <span style={{ fontSize: "0.88rem" }}>Loading…</span>
            </div>
          ) : rows.length === 0 ? (
            <div style={{ padding: "4rem", textAlign: "center", color: "rgba(148,163,184,0.5)", fontSize: "0.88rem" }}>No transactions match these filters.</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                    {["Customer", "Service", "Amount", "Balance Before → After", "Now", "Status", "Reference", "Date", ""].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "0.75rem 1rem", color: "rgba(148,163,184,0.6)", fontWeight: 700, fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const needsReview = (r.message || "").toUpperCase().includes("NEEDS MANUAL REVIEW");
                    return (
                      <tr key={r._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", background: needsReview ? "rgba(239,68,68,0.04)" : "transparent" }}>
                        <td style={{ padding: "0.75rem 1rem" }}>
                          <div style={{ color: "#e2e8f0", fontWeight: 600 }}>{r.customerName || "—"}</div>
                          <div style={{ color: "rgba(148,163,184,0.5)", fontSize: "0.72rem" }}>{r.customerEmail}</div>
                          <div style={{ color: "rgba(148,163,184,0.5)", fontSize: "0.72rem" }}>{r.customerPhone}</div>
                        </td>
                        <td style={{ padding: "0.75rem 1rem", color: "#cbd5e1", textTransform: "capitalize" }}>{r.serviceType}</td>
                        <td style={{ padding: "0.75rem 1rem", color: "#f1f5f9", fontWeight: 700 }}>{naira(r.amount)}</td>
                        <td style={{ padding: "0.75rem 1rem", color: "#94a3b8", whiteSpace: "nowrap" }}>{naira(r.balanceBefore)} → {naira(r.balanceAfter)}</td>
                        <td style={{ padding: "0.75rem 1rem", color: "#34d399", fontWeight: 600 }}>{naira(r.currentBalance)}</td>
                        <td style={{ padding: "0.75rem 1rem" }}><StatusBadge status={r.status} needsReview={needsReview} /></td>
                        <td style={{ padding: "0.75rem 1rem" }}><CopyRef value={r.reference} /></td>
                        <td style={{ padding: "0.75rem 1rem", color: "rgba(148,163,184,0.6)", whiteSpace: "nowrap" }}>{fmtDate(r.createdAt)}</td>
                        <td style={{ padding: "0.75rem 1rem" }}>
                          <button onClick={() => setEditingRow(r)} style={{ padding: "0.35rem 0.7rem", borderRadius: 7, background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)", color: "#a5b4fc", fontSize: "0.72rem", fontWeight: 600, cursor: "pointer" }}>Edit</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && rows.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.85rem 1.25rem", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <span style={{ fontSize: "0.75rem", color: "rgba(148,163,184,0.5)" }}>
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} total
              </span>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <button disabled={pagination.page <= 1} onClick={() => fetchData(pagination.page - 1)} style={{ padding: "0.4rem 0.8rem", borderRadius: 7, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: pagination.page <= 1 ? "rgba(148,163,184,0.3)" : "#e2e8f0", fontSize: "0.75rem", cursor: pagination.page <= 1 ? "default" : "pointer" }}>Previous</button>
                <button disabled={pagination.page >= pagination.totalPages} onClick={() => fetchData(pagination.page + 1)} style={{ padding: "0.4rem 0.8rem", borderRadius: 7, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: pagination.page >= pagination.totalPages ? "rgba(148,163,184,0.3)" : "#e2e8f0", fontSize: "0.75rem", cursor: pagination.page >= pagination.totalPages ? "default" : "pointer" }}>Next</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {editingRow && (
        <EditModal
          purchase={editingRow}
          onClose={() => setEditingRow(null)}
          onSaved={(updated) => {
            setRows((prev) => prev.map((r) => r._id === updated._id ? { ...r, ...updated } : r));
            setEditingRow(null);
          }}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default PurchasesDashboard;
