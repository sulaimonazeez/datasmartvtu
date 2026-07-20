// src/pages/AdminPromotions.jsx
//
// Create Promotions + Coupons together with real dropdowns/checkboxes
// (not raw text inputs like the generic model browser), and manage
// existing ones — pause/activate is the safety control that matters
// most here, since it's the fast way to stop a misconfigured or abused
// promotion without touching Mongo directly.

import React, { useEffect, useState } from "react";
import NavBar from "../admin/navbar.jsx";
import { Plus, RefreshCw, Pause, Play, Pencil, X, CheckCircle2, Tag } from "lucide-react";
import { listPromotions, createPromotionWithCoupon, updatePromotion, updateCoupon } from "../api/promotionsAdminApi.js";

const PROMOTION_TYPES = [
  { value: "percentage_discount", label: "Percentage Discount" },
  { value: "fixed_discount", label: "Fixed Amount Discount (not yet active)" },
  { value: "cashback", label: "Cashback (not yet active)" },
  { value: "wallet_reward", label: "Wallet Reward (not yet active)" },
  { value: "free_product", label: "Free Product (not yet active)" },
];

const SERVICES = ["airtime", "data", "cable", "electricity", "exam"];

const STATUS_COLORS = {
  active: "#34d399",
  paused: "#fbbf24",
  expired: "#94a3b8",
  scheduled: "#38bdf8",
};

const fmt = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;
const fmtDate = (d) => new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

const inputStyle = { width: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "0.65rem 0.8rem", color: "#e2e8f0", fontSize: "0.85rem", outline: "none" };
const labelStyle = { display: "block", fontSize: "0.7rem", fontWeight: 700, color: "rgba(148,163,184,0.7)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.35rem" };

/* ── Create form ── */
const CreateForm = ({ onCreated }) => {
  const [form, setForm] = useState({
    name: "", type: "percentage_discount", value: "", maxDiscountAmount: "",
    applicableServices: [], startsAt: "", endsAt: "",
    minPurchaseAmount: "", maxPurchaseAmount: "",
    code: "", couponType: "public", maxUses: "", maxUsesPerUser: "1",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const toggleService = (svc) => {
    setForm((f) => ({
      ...f,
      applicableServices: f.applicableServices.includes(svc)
        ? f.applicableServices.filter((s) => s !== svc)
        : [...f.applicableServices, svc],
    }));
  };

  const handleSubmit = async () => {
    setError(""); setSaving(true);
    try {
      await createPromotionWithCoupon(form);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setForm({ name: "", type: "percentage_discount", value: "", maxDiscountAmount: "", applicableServices: [], startsAt: "", endsAt: "", minPurchaseAmount: "", maxPurchaseAmount: "", code: "", couponType: "public", maxUses: "", maxUsesPerUser: "1" });
        onCreated();
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "1.5rem", marginBottom: "2rem" }}>
      <p style={{ fontWeight: 700, fontSize: "0.95rem", color: "#f1f5f9", marginBottom: "1.25rem", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
        Create Promotion + Coupon
      </p>

      {error && (
        <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "0.65rem 0.875rem", color: "#f87171", fontSize: "0.82rem", marginBottom: "1rem" }}>
          {error}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>Promotion Name</label>
          <input style={inputStyle} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. New Year 10% Off Airtime" />
        </div>

        <div>
          <label style={labelStyle}>Type</label>
          <select style={inputStyle} value={form.type} onChange={(e) => set("type", e.target.value)}>
            {PROMOTION_TYPES.map((t) => (
              <option key={t.value} value={t.value} style={{ background: "#13131f" }}>{t.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Value (% for percentage discount)</label>
          <input style={inputStyle} type="number" value={form.value} onChange={(e) => set("value", e.target.value)} placeholder="10" />
        </div>

        <div>
          <label style={labelStyle}>Max Discount Amount (₦, optional cap)</label>
          <input style={inputStyle} type="number" value={form.maxDiscountAmount} onChange={(e) => set("maxDiscountAmount", e.target.value)} placeholder="500" />
        </div>

        <div>
          <label style={labelStyle}>Min Purchase Amount (₦)</label>
          <input style={inputStyle} type="number" value={form.minPurchaseAmount} onChange={(e) => set("minPurchaseAmount", e.target.value)} placeholder="0" />
        </div>

        <div style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>Applicable Services (leave all unchecked = applies to all)</label>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {SERVICES.map((svc) => (
              <button
                key={svc}
                type="button"
                onClick={() => toggleService(svc)}
                style={{
                  padding: "0.4rem 0.9rem", borderRadius: 8, fontSize: "0.78rem", fontWeight: 600, textTransform: "capitalize",
                  border: form.applicableServices.includes(svc) ? "1.5px solid #6366f1" : "1px solid rgba(255,255,255,0.1)",
                  background: form.applicableServices.includes(svc) ? "rgba(99,102,241,0.18)" : "rgba(255,255,255,0.03)",
                  color: form.applicableServices.includes(svc) ? "#a5b4fc" : "rgba(148,163,184,0.7)",
                  cursor: "pointer",
                }}
              >
                {svc}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Starts At</label>
          <input style={inputStyle} type="datetime-local" value={form.startsAt} onChange={(e) => set("startsAt", e.target.value)} />
        </div>
        <div>
          <label style={labelStyle}>Ends At</label>
          <input style={inputStyle} type="datetime-local" value={form.endsAt} onChange={(e) => set("endsAt", e.target.value)} />
        </div>
      </div>

      <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "1.25rem 0" }} />

      <p style={{ fontSize: "0.8rem", fontWeight: 700, color: "rgba(203,213,225,0.8)", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
        <Tag size={14} /> Coupon Code
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
        <div>
          <label style={labelStyle}>Code</label>
          <input style={{ ...inputStyle, textTransform: "uppercase" }} value={form.code} onChange={(e) => set("code", e.target.value)} placeholder="WELCOME10" />
        </div>
        <div>
          <label style={labelStyle}>Coupon Type</label>
          <select style={inputStyle} value={form.couponType} onChange={(e) => set("couponType", e.target.value)}>
            <option value="public" style={{ background: "#13131f" }}>Public</option>
            <option value="single_use" style={{ background: "#13131f" }}>Single Use</option>
            <option value="multi_use" style={{ background: "#13131f" }}>Multi Use</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Max Total Uses (blank = unlimited)</label>
          <input style={inputStyle} type="number" value={form.maxUses} onChange={(e) => set("maxUses", e.target.value)} placeholder="100" />
        </div>
        <div>
          <label style={labelStyle}>Max Uses Per User</label>
          <input style={inputStyle} type="number" value={form.maxUsesPerUser} onChange={(e) => set("maxUsesPerUser", e.target.value)} />
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={saving || success || !form.name || !form.value || !form.startsAt || !form.endsAt || !form.code}
        style={{
          display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.65rem 1.25rem", borderRadius: 10, border: "none",
          background: success ? "rgba(16,185,129,0.8)" : "linear-gradient(135deg,#6366f1,#8b5cf6)",
          color: "#fff", fontSize: "0.85rem", fontWeight: 700, cursor: "pointer",
          opacity: saving ? 0.7 : 1,
        }}
      >
        {success ? <><CheckCircle2 size={15} /> Created!</> : saving ? "Creating…" : <><Plus size={15} /> Create Promotion</>}
      </button>
    </div>
  );
};

/* ── Edit modal (status + core params) ── */
const EditModal = ({ promotion, onClose, onSaved }) => {
  const [status, setStatus] = useState(promotion.status);
  const [value, setValue] = useState(promotion.value);
  const [endsAt, setEndsAt] = useState(promotion.endsAt?.slice(0, 16));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    setSaving(true); setError("");
    try {
      const res = await updatePromotion(promotion._id, { status, value, endsAt });
      onSaved(res.promotion);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}>
      <div style={{ background: "#13131f", border: "1px solid rgba(99,102,241,0.25)", borderRadius: 18, width: "100%", maxWidth: 420, overflow: "hidden" }}>
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(99,102,241,0.06)" }}>
          <p style={{ fontWeight: 700, fontSize: "0.95rem", color: "#f1f5f9" }}>Edit {promotion.name}</p>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.05)", border: "none", borderRadius: "50%", width: 28, height: 28, cursor: "pointer", color: "rgba(148,163,184,0.7)" }}><X size={14} /></button>
        </div>
        <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "0.6rem 0.8rem", color: "#f87171", fontSize: "0.8rem" }}>{error}</div>}
          <div>
            <label style={labelStyle}>Status</label>
            <select style={inputStyle} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="active" style={{ background: "#13131f" }}>Active</option>
              <option value="paused" style={{ background: "#13131f" }}>Paused</option>
              <option value="expired" style={{ background: "#13131f" }}>Expired</option>
              <option value="scheduled" style={{ background: "#13131f" }}>Scheduled</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Value</label>
            <input style={inputStyle} type="number" value={value} onChange={(e) => setValue(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>Ends At</label>
            <input style={inputStyle} type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
          </div>
        </div>
        <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: "0.6rem", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "0.55rem 1rem", borderRadius: 8, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(148,163,184,0.8)", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ padding: "0.55rem 1.1rem", borderRadius: 8, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: "0.8rem", fontWeight: 700, cursor: "pointer" }}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminPromotions = () => {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = () => {
    setLoading(true);
    listPromotions()
      .then((data) => setPromotions(data.promotions || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const togglePause = async (promotion) => {
    const newStatus = promotion.status === "active" ? "paused" : "active";
    try {
      await updatePromotion(promotion._id, { status: newStatus });
      load();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const toggleCouponStatus = async (coupon) => {
    const newStatus = coupon.status === "active" ? "disabled" : "active";
    try {
      await updateCoupon(coupon._id, { status: newStatus });
      load();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A12", fontFamily: "'Inter', sans-serif" }}>
      <NavBar />
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "2rem 1.5rem" }}>
        <div style={{ marginBottom: "1.5rem" }}>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "#f1f5f9", margin: "0 0 0.3rem" }}>
            Promotions & Coupons
          </h1>
          <p style={{ color: "rgba(148,163,184,0.6)", fontSize: "0.85rem" }}>
            Create discount campaigns and manage coupon codes
          </p>
        </div>

        <CreateForm onCreated={load} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "#f1f5f9" }}>Existing Promotions</p>
          <button onClick={load} style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.8rem", borderRadius: 8, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(148,163,184,0.7)", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "3rem", color: "rgba(99,102,241,0.6)", gap: "0.6rem" }}>
            <RefreshCw size={18} style={{ animation: "spin 1s linear infinite" }} />
            <span style={{ fontSize: "0.85rem" }}>Loading…</span>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : promotions.length === 0 ? (
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "2.5rem", textAlign: "center" }}>
            <p style={{ color: "rgba(148,163,184,0.5)", fontSize: "0.85rem" }}>No promotions yet — create one above</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {promotions.map((p) => (
              <div key={p._id} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.2rem" }}>
                      <p style={{ fontWeight: 700, fontSize: "0.95rem", color: "#f1f5f9" }}>{p.name}</p>
                      <span style={{ padding: "0.15rem 0.5rem", borderRadius: 6, fontSize: "0.65rem", fontWeight: 700, background: `${STATUS_COLORS[p.status]}18`, color: STATUS_COLORS[p.status], textTransform: "capitalize" }}>
                        {p.status}
                      </span>
                    </div>
                    <p style={{ fontSize: "0.75rem", color: "rgba(148,163,184,0.6)" }}>
                      {p.value}% off · max {fmt(p.maxDiscountAmount)} · {fmtDate(p.startsAt)} – {fmtDate(p.endsAt)}
                      {p.applicableServices?.length > 0 && ` · ${p.applicableServices.join(", ")}`}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button onClick={() => togglePause(p)} style={{ display: "flex", alignItems: "center", gap: "0.3rem", padding: "0.35rem 0.7rem", borderRadius: 6, background: p.status === "active" ? "rgba(251,191,36,0.12)" : "rgba(52,211,153,0.12)", border: `1px solid ${p.status === "active" ? "rgba(251,191,36,0.3)" : "rgba(52,211,153,0.3)"}`, color: p.status === "active" ? "#fbbf24" : "#34d399", fontSize: "0.72rem", fontWeight: 700, cursor: "pointer" }}>
                      {p.status === "active" ? <><Pause size={11} /> Pause</> : <><Play size={11} /> Activate</>}
                    </button>
                    <button onClick={() => setEditing(p)} style={{ display: "flex", alignItems: "center", gap: "0.3rem", padding: "0.35rem 0.7rem", borderRadius: 6, background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.28)", color: "#a5b4fc", fontSize: "0.72rem", fontWeight: 700, cursor: "pointer" }}>
                      <Pencil size={11} /> Edit
                    </button>
                  </div>
                </div>

                {p.coupons.length > 0 && (
                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {p.coupons.map((c) => (
                      <div key={c._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.78rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <Tag size={12} style={{ color: "rgba(148,163,184,0.5)" }} />
                          <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "#cbd5e1", fontWeight: 700 }}>{c.code}</span>
                          <span style={{ color: "rgba(148,163,184,0.5)" }}>
                            {c.redemptionCount} use{c.redemptionCount !== 1 ? "s" : ""} · {fmt(c.totalDiscountGiven)} given
                            {c.maxUses !== null && ` · ${c.currentUses}/${c.maxUses} limit`}
                          </span>
                        </div>
                        <button onClick={() => toggleCouponStatus(c)} style={{ padding: "0.2rem 0.55rem", borderRadius: 6, fontSize: "0.68rem", fontWeight: 700, cursor: "pointer", border: "none", background: c.status === "active" ? "rgba(52,211,153,0.15)" : "rgba(148,163,184,0.15)", color: c.status === "active" ? "#34d399" : "rgba(148,163,184,0.7)" }}>
                          {c.status === "active" ? "Active" : "Disabled"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <EditModal
          promotion={editing}
          onClose={() => setEditing(null)}
          onSaved={() => load()}
        />
      )}
    </div>
  );
};

export default AdminPromotions;
