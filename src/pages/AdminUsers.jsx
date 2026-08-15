// src/pages/AdminUsers.jsx
//
// Redesign pass: flat surfaces, one accent color, no blur/gradient glow.
// Balance is the one "loud" element on the page (mono, bold, right-aligned)
// since that's the number admins are actually here to check and correct.
// Table on desktop, real stacked cards on mobile via CSS breakpoint —
// no horizontal table scroll on small screens.

import React, { useEffect, useState } from "react";
import NavBar from "../admin/navbar.jsx";
import { Search, Mail, Phone, SlidersHorizontal, X, Check, AlertTriangle, Loader2 } from "lucide-react";
import { getAllUsers, getUserById, adjustBalance, banUser, unbanUser } from "../api/usersAdminApi.js";

const fmt = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;
const fmtDate = (d) => new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

const styles = `
.au-wrap { min-height: 100vh; background: #0B0D12; font-family: 'Inter', system-ui, sans-serif; color: #EDEEF2; }
.au-main { max-width: 1080px; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
.au-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
.au-title { font-family: 'Space Grotesk', 'Inter', sans-serif; font-weight: 700; font-size: 1.4rem; margin: 0 0 0.25rem; }
.au-sub { color: #8891A3; font-size: 0.84rem; margin: 0; }
.au-search { position: relative; width: 260px; max-width: 100%; }
.au-search input { width: 100%; box-sizing: border-box; background: #12141B; border: 1px solid #1E212B; border-radius: 8px; padding: 0.55rem 0.8rem 0.55rem 2.1rem; color: #EDEEF2; font-size: 0.85rem; outline: none; }
.au-search input:focus { border-color: #5B8DEF; }
.au-search svg { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: #5B6272; }

.au-stats { display: flex; gap: 0.75rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
.au-stat { flex: 1; min-width: 140px; background: #12141B; border: 1px solid #1E212B; border-radius: 10px; padding: 0.75rem 1rem; }
.au-stat-label { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.06em; color: #5B6272; font-weight: 600; }
.au-stat-val { font-family: 'IBM Plex Mono', monospace; font-size: 1.05rem; font-weight: 700; margin-top: 0.2rem; color: #EDEEF2; }

.au-table-wrap { border: 1px solid #1E212B; border-radius: 12px; overflow: hidden; background: #12141B; }
.au-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
.au-table th { text-align: left; padding: 0.7rem 1rem; font-size: 0.66rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #5B6272; border-bottom: 1px solid #1E212B; }
.au-table td { padding: 0.75rem 1rem; border-bottom: 1px solid #171921; vertical-align: middle; }
.au-table tr:last-child td { border-bottom: none; }
.au-table tr:hover td { background: #14161F; }
.au-name { display: flex; align-items: center; gap: 0.5rem; font-weight: 600; }
.au-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.au-contact { display: flex; flex-direction: column; gap: 2px; }
.au-contact a { color: #8891A3; text-decoration: none; font-size: 0.78rem; display: flex; align-items: center; gap: 5px; }
.au-contact a:hover { color: #5B8DEF; }
.au-bal { font-family: 'IBM Plex Mono', monospace; font-weight: 700; font-size: 0.95rem; text-align: right; }
.au-comm { font-family: 'IBM Plex Mono', monospace; color: #8891A3; text-align: right; font-size: 0.82rem; }
.au-btn { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.4rem 0.75rem; border-radius: 7px; background: transparent; border: 1px solid #2A2E3A; color: #EDEEF2; font-size: 0.78rem; font-weight: 600; cursor: pointer; }
.au-btn:hover { border-color: #5B8DEF; color: #5B8DEF; }

.au-cards { display: none; flex-direction: column; gap: 0.6rem; }
.au-card { background: #12141B; border: 1px solid #1E212B; border-radius: 12px; padding: 0.9rem 1rem; }
.au-card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem; }
.au-card-bal { font-family: 'IBM Plex Mono', monospace; font-weight: 700; font-size: 1.05rem; }
.au-card-contact { display: flex; flex-direction: column; gap: 3px; margin-bottom: 0.7rem; }
.au-card-contact a { color: #8891A3; text-decoration: none; font-size: 0.8rem; display: flex; align-items: center; gap: 5px; }
.au-card-foot { display: flex; justify-content: space-between; align-items: center; }
.au-card-date { font-size: 0.74rem; color: #5B6272; font-family: 'IBM Plex Mono', monospace; }

.au-pager { display: flex; justify-content: space-between; align-items: center; margin-top: 1rem; }
.au-pager-info { font-family: 'IBM Plex Mono', monospace; font-size: 0.76rem; color: #5B6272; }
.au-pager-btns { display: flex; gap: 0.4rem; }
.au-pager-btns button { padding: 0.4rem 0.85rem; border-radius: 7px; font-size: 0.76rem; font-weight: 600; background: transparent; border: 1px solid #1E212B; color: #EDEEF2; cursor: pointer; }
.au-pager-btns button:disabled { color: #3A3F4C; cursor: default; }
.au-pager-btns button:not(:disabled):hover { border-color: #5B8DEF; }

.au-empty, .au-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 1rem; color: #5B6272; gap: 0.6rem; text-align: center; }
.au-spin { animation: au-spin 0.8s linear infinite; }
@keyframes au-spin { to { transform: rotate(360deg); } }

.au-modal-bg { position: fixed; inset: 0; z-index: 300; background: rgba(6,7,10,0.7); display: flex; align-items: center; justify-content: center; padding: 1.25rem; animation: au-fade 0.15s ease; }
@keyframes au-fade { from { opacity: 0; } to { opacity: 1; } }
.au-modal { background: #12141B; border: 1px solid #1E212B; border-radius: 14px; width: 100%; max-width: 420px; }
.au-modal-head { padding: 1.1rem 1.25rem; border-bottom: 1px solid #1E212B; display: flex; justify-content: space-between; align-items: center; }
.au-modal-body { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.9rem; }
.au-modal-foot { padding: 1rem 1.25rem; border-top: 1px solid #1E212B; display: flex; gap: 0.5rem; justify-content: flex-end; }
.au-label { display: block; font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #5B6272; margin-bottom: 0.4rem; }
.au-input, .au-textarea { width: 100%; box-sizing: border-box; background: #0B0D12; border: 1px solid #1E212B; border-radius: 8px; padding: 0.6rem 0.75rem; color: #EDEEF2; font-size: 0.85rem; outline: none; font-family: inherit; }
.au-input:focus, .au-textarea:focus { border-color: #5B8DEF; }
.au-segmented { display: flex; gap: 0.4rem; }
.au-seg-btn { flex: 1; padding: 0.55rem; border-radius: 8px; font-size: 0.8rem; font-weight: 700; cursor: pointer; border: 1px solid #1E212B; background: transparent; color: #8891A3; }
.au-seg-btn.active-credit { border-color: #3FBF8F; color: #3FBF8F; background: rgba(63,191,143,0.08); }
.au-seg-btn.active-debit { border-color: #E8635A; color: #E8635A; background: rgba(232,99,90,0.08); }
.au-primary-btn { padding: 0.6rem 1.1rem; border-radius: 8px; border: none; background: #5B8DEF; color: #06070A; font-size: 0.82rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 0.4rem; }
.au-primary-btn:disabled { opacity: 0.6; cursor: default; }
.au-ghost-btn { padding: 0.6rem 1rem; border-radius: 8px; border: 1px solid #1E212B; background: transparent; color: #8891A3; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
.au-error { background: rgba(232,99,90,0.08); border: 1px solid rgba(232,99,90,0.3); color: #E8635A; border-radius: 8px; padding: 0.6rem 0.8rem; font-size: 0.8rem; }
.au-history { max-height: 100px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
.au-history-row { display: flex; justify-content: space-between; gap: 8px; font-size: 0.72rem; color: #5B6272; }
.au-history-row span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

@media (max-width: 720px) {
  .au-table-wrap { display: none; }
  .au-cards { display: flex; }
  .au-head { flex-direction: column; align-items: stretch; }
  .au-search { width: 100%; }
}
`;

const AdjustModal = ({ user, onClose, onSaved }) => {
  const [direction, setDirection] = useState("credit");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [history, setHistory] = useState([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getUserById(user.id).then((d) => setHistory(d.recentAdjustments || [])).catch(() => {});
  }, [user.id]);

  const handleSave = async () => {
    const numeric = Number(amount);
    if (!numeric || numeric <= 0) return setError("Enter an amount greater than 0");
    if (!reason.trim()) return setError("A reason is required");

    setSaving(true); setError("");
    try {
      const signed = direction === "debit" ? -numeric : numeric;
      const res = await adjustBalance(user.id, { amount: signed, reason: reason.trim() });
      setSuccess(true);
      setTimeout(() => { onSaved(user.id, res.balance); onClose(); }, 700);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally { setSaving(false); }
  };

  return (
    <div className="au-modal-bg" onClick={onClose}>
      <div className="au-modal" onClick={(e) => e.stopPropagation()}>
        <div className="au-modal-head">
          <div>
            <p style={{ fontWeight: 700, fontSize: "0.95rem", fontFamily: "'Space Grotesk','Inter',sans-serif" }}>Adjust balance</p>
            <p style={{ fontSize: "0.75rem", color: "#5B6272", marginTop: 2 }}>{user.name || user.email}</p>
          </div>
          <button className="au-ghost-btn" style={{ padding: "0.35rem 0.5rem" }} onClick={onClose}><X size={14} /></button>
        </div>

        <div className="au-modal-body">
          {error && <div className="au-error">{error}</div>}

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "#8891A3" }}>
            <span>Current balance</span>
            <span style={{ fontFamily: "'IBM Plex Mono',monospace", color: "#EDEEF2", fontWeight: 700 }}>{fmt(user.balance)}</span>
          </div>

          <div className="au-segmented">
            <button className={`au-seg-btn ${direction === "credit" ? "active-credit" : ""}`} onClick={() => setDirection("credit")}>Credit</button>
            <button className={`au-seg-btn ${direction === "debit" ? "active-debit" : ""}`} onClick={() => setDirection("debit")}>Debit</button>
          </div>

          <div>
            <label className="au-label">Amount (₦)</label>
            <input className="au-input" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" style={{ fontFamily: "'IBM Plex Mono',monospace" }} />
          </div>

          <div>
            <label className="au-label">Reason (required)</label>
            <textarea className="au-textarea" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Webhook for ref PS-2f91a never arrived, manually crediting" />
          </div>

          {history.length > 0 && (
            <div>
              <label className="au-label">Recent adjustments</label>
              <div className="au-history">
                {history.map((h) => (
                  <div key={h._id} className="au-history-row">
                    <span>{h.reason}</span>
                    <span style={{ fontFamily: "'IBM Plex Mono',monospace", color: h.amount < 0 ? "#E8635A" : "#3FBF8F" }}>
                      {h.amount < 0 ? "" : "+"}{fmt(h.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="au-modal-foot">
          <button className="au-ghost-btn" onClick={onClose}>Cancel</button>
          <button className="au-primary-btn" onClick={handleSave} disabled={saving || success}>
            {success ? <><Check size={14} />Done</> : saving ? <><Loader2 size={14} className="au-spin" />Saving</> : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [adjusting, setAdjusting] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getAllUsers({ page, limit, q: q || undefined })
      .then((data) => { if (!cancelled) { setUsers(data.users || []); setTotal(data.total || 0); } })
      .catch(console.error)
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [page, limit, q]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const combinedBalance = users.reduce((s, u) => s + (u.balance || 0), 0);
  const activeCount = users.filter((u) => u.isActive).length;

  const handleAdjusted = (userId, newBalance) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, balance: newBalance } : u)));
  };

  const [banningId, setBanningId] = useState(null);
  const handleToggleBan = async (u) => {
    const willBan = u.isActive;
    if (willBan && !window.confirm(`Ban ${u.name || u.email}? They will not be able to log in.`)) return;
    setBanningId(u.id);
    try {
      if (willBan) {
        await banUser(u.id, "Banned via admin panel");
      } else {
        await unbanUser(u.id);
      }
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, isActive: !willBan } : x)));
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update ban status");
    } finally {
      setBanningId(null);
    }
  };

  return (
    <div className="au-wrap">
      <style>{styles}</style>
      <NavBar />
      <div className="au-main">
        <div className="au-head">
          <div>
            <h1 className="au-title">Users</h1>
            <p className="au-sub">Search by name, email, or phone. Adjust corrects a balance and logs the reason.</p>
          </div>
          <div className="au-search">
            <Search size={14} />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search users…" />
          </div>
        </div>

        <div className="au-stats">
          <div className="au-stat"><div className="au-stat-label">Users (this page)</div><div className="au-stat-val">{users.length}</div></div>
          <div className="au-stat"><div className="au-stat-label">Combined balance</div><div className="au-stat-val">{fmt(combinedBalance)}</div></div>
          <div className="au-stat"><div className="au-stat-label">Active</div><div className="au-stat-val">{activeCount}</div></div>
        </div>

        {loading ? (
          <div className="au-loading"><Loader2 size={18} className="au-spin" /><span>Loading users…</span></div>
        ) : users.length === 0 ? (
          <div className="au-empty"><AlertTriangle size={22} /><span>No users match that search.</span></div>
        ) : (
          <>
            <div className="au-table-wrap">
              <table className="au-table">
                <thead>
                  <tr>
                    <th>Name</th><th>Contact</th><th style={{ textAlign: "right" }}>Balance</th>
                    <th style={{ textAlign: "right" }}>Commission</th><th>Joined</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="au-name">
                          <span className="au-dot" style={{ background: u.isActive ? "#3FBF8F" : "#5B6272" }} />
                          {u.name || "—"}
                        </div>
                      </td>
                      <td>
                        <div className="au-contact">
                          {u.email && <a href={`mailto:${u.email}`}><Mail size={11} />{u.email}</a>}
                          {u.phone && <a href={`tel:${u.phone}`}><Phone size={11} />{u.phone}</a>}
                        </div>
                      </td>
                      <td className="au-bal">{fmt(u.balance)}</td>
                      <td className="au-comm">{fmt(u.commission)}</td>
                      <td style={{ fontSize: "0.78rem", color: "#8891A3" }}>{fmtDate(u.createdAt)}</td>
                      <td style={{ textAlign: "right" }}>
                        <button className="au-btn" onClick={() => setAdjusting(u)}><SlidersHorizontal size={12} />Adjust</button>
                        <button
                          className="au-btn"
                          style={{ marginLeft: "0.4rem", color: u.isActive ? "#f87171" : "#3FBF8F", borderColor: u.isActive ? "rgba(239,68,68,0.3)" : "rgba(63,191,143,0.3)" }}
                          disabled={banningId === u.id}
                          onClick={() => handleToggleBan(u)}
                        >
                          {banningId === u.id ? <Loader2 size={12} className="au-spin" /> : (u.isActive ? "Ban" : "Unban")}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="au-cards">
              {users.map((u) => (
                <div key={u.id} className="au-card">
                  <div className="au-card-top">
                    <div className="au-name"><span className="au-dot" style={{ background: u.isActive ? "#3FBF8F" : "#5B6272" }} />{u.name || "—"}</div>
                    <div className="au-card-bal">{fmt(u.balance)}</div>
                  </div>
                  <div className="au-card-contact">
                    {u.email && <a href={`mailto:${u.email}`}><Mail size={12} />{u.email}</a>}
                    {u.phone && <a href={`tel:${u.phone}`}><Phone size={12} />{u.phone}</a>}
                  </div>
                  <div className="au-card-foot">
                    <span className="au-card-date">Joined {fmtDate(u.createdAt)}</span>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button className="au-btn" onClick={() => setAdjusting(u)}><SlidersHorizontal size={12} />Adjust</button>
                      <button
                        className="au-btn"
                        style={{ color: u.isActive ? "#f87171" : "#3FBF8F", borderColor: u.isActive ? "rgba(239,68,68,0.3)" : "rgba(63,191,143,0.3)" }}
                        disabled={banningId === u.id}
                        onClick={() => handleToggleBan(u)}
                      >
                        {banningId === u.id ? <Loader2 size={12} className="au-spin" /> : (u.isActive ? "Ban" : "Unban")}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="au-pager">
              <span className="au-pager-info">{page} / {totalPages} · {total} total</span>
              <div className="au-pager-btns">
                <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</button>
                <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</button>
              </div>
            </div>
          </>
        )}
      </div>

      {adjusting && <AdjustModal user={adjusting} onClose={() => setAdjusting(null)} onSaved={handleAdjusted} />}
    </div>
  );
};

export default AdminUsers;
