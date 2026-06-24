// src/admin/notifications/CampaignForm.jsx
import React, { useState } from "react";
import { Save, Send, CalendarClock, X } from "lucide-react";
import RichTextEditor from "./RichTextEditor.jsx";

const CAMPAIGN_TYPES = [
  { value: "promotion",    label: "Promotion" },
  { value: "announcement", label: "Announcement" },
  { value: "daily_update", label: "Daily Update" },
  { value: "maintenance",  label: "Maintenance" },
  { value: "custom",       label: "Custom" },
];

const CHANNELS = [
  { value: "email",  label: "Email" },
  { value: "in-app", label: "In-app" },
  { value: "sms",    label: "SMS",  disabled: true, note: "Coming soon" },
  { value: "push",   label: "Push", disabled: false, note: "Coming soon" },
];

const AUDIENCE_OPTIONS = [
  { value: "all",      label: "All users" },
  { value: "verified", label: "Verified users" },
  { value: "active",   label: "Active users" },
  { value: "selected", label: "Selected users" },
  { value: "filtered", label: "Filtered (by signup date / role)" },
];

const inputStyle = {
  width: "100%", padding: "0.6rem 0.8rem", borderRadius: 8,
  background: "#0c0c14", border: "1px solid rgba(255,255,255,0.1)",
  color: "#e2e8f0", fontSize: "0.85rem", outline: "none",
};
const labelStyle = { fontSize: "0.75rem", fontWeight: 600, color: "rgba(148,163,184,0.8)", marginBottom: "0.35rem", display: "block" };
const sectionStyle = { background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "1.25rem", marginBottom: "1rem" };

const blank = {
  title: "", subject: "", message: "", bannerImageUrl: "", ctaText: "", ctaUrl: "",
  campaignType: "custom", channels: ["email"],
  audience: { segment: "all", userIds: [], filters: {} },
  sendOption: "draft", scheduledAt: "",
  isRecurring: false, recurrence: { enabled: false, timeOfDay: "08:00" },
};

const CampaignForm = ({ initial, onCancel, onSave, onPreview, saving }) => {
  const [form, setForm] = useState(() => ({
    ...blank,
    ...initial,
    audience: { ...blank.audience, ...(initial?.audience || {}) },
    recurrence: { ...blank.recurrence, ...(initial?.recurrence || {}) },
    scheduledAt: initial?.scheduledAt ? new Date(initial.scheduledAt).toISOString().slice(0, 16) : "",
    userIdsText: (initial?.audience?.userIds || []).join(", "),
  }));

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));
  const setAudience = (key, val) => setForm((f) => ({ ...f, audience: { ...f.audience, [key]: val } }));

  const toggleChannel = (value) =>
    setForm((f) => ({
      ...f,
      channels: f.channels.includes(value) ? f.channels.filter((c) => c !== value) : [...f.channels, value],
    }));

  const buildPayload = (sendOption) => {
    const audience = { ...form.audience };
    if (audience.segment === "selected") {
      audience.userIds = form.userIdsText.split(",").map((s) => s.trim()).filter(Boolean);
    }
    return {
      title: form.title, subject: form.subject, message: form.message,
      bannerImageUrl: form.bannerImageUrl || null, ctaText: form.ctaText || null, ctaUrl: form.ctaUrl || null,
      campaignType: form.campaignType, channels: form.channels, audience,
      sendOption,
      scheduledAt: sendOption === "scheduled" ? form.scheduledAt : null,
      isRecurring: form.isRecurring,
      recurrence: form.isRecurring ? { enabled: form.recurrence.enabled, timeOfDay: form.recurrence.timeOfDay } : { enabled: false },
    };
  };

  return (
    <div>
      <div style={sectionStyle}>
        <label style={labelStyle}>Internal title (admin-only)</label>
        <input style={{ ...inputStyle, marginBottom: "0.9rem" }} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. June Referral Push" />

        <label style={labelStyle}>Campaign type</label>
        <select style={{ ...inputStyle, marginBottom: "0.9rem" }} value={form.campaignType} onChange={(e) => set("campaignType", e.target.value)}>
          {CAMPAIGN_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>

        <label style={labelStyle}>Channels</label>
        <div style={{ display: "flex", gap: "0.6rem", marginBottom: "0.4rem", flexWrap: "wrap" }}>
          {CHANNELS.map((c) => (
            <label key={c.value} style={{
              display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.7rem",
              borderRadius: 8, fontSize: "0.78rem", cursor: c.disabled ? "not-allowed" : "pointer",
              background: form.channels.includes(c.value) ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.03)",
              border: `1px solid ${form.channels.includes(c.value) ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.08)"}`,
              color: c.disabled ? "rgba(148,163,184,0.4)" : "#e2e8f0",
            }}>
              <input type="checkbox" disabled={c.disabled} checked={form.channels.includes(c.value)} onChange={() => toggleChannel(c.value)} />
              {c.label}{c.note ? ` (${c.note})` : ""}
            </label>
          ))}
        </div>
      </div>

      {form.channels.includes("email") && (
        <div style={sectionStyle}>
          <label style={labelStyle}>Email subject</label>
          <input style={{ ...inputStyle, marginBottom: "0.9rem" }} value={form.subject} onChange={(e) => set("subject", e.target.value)} placeholder="Subject line recipients see in their inbox" />

          <label style={labelStyle}>Banner image URL (optional)</label>
          <input style={{ ...inputStyle, marginBottom: "0.9rem" }} value={form.bannerImageUrl} onChange={(e) => set("bannerImageUrl", e.target.value)} placeholder="https://…" />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.9rem" }}>
            <div>
              <label style={labelStyle}>CTA button text (optional)</label>
              <input style={inputStyle} value={form.ctaText} onChange={(e) => set("ctaText", e.target.value)} placeholder="e.g. Claim Offer" />
            </div>
            <div>
              <label style={labelStyle}>CTA button URL (optional)</label>
              <input style={inputStyle} value={form.ctaUrl} onChange={(e) => set("ctaUrl", e.target.value)} placeholder="https://…" />
            </div>
          </div>
        </div>
      )}

      <div style={sectionStyle}>
        <label style={labelStyle}>Content</label>
        <RichTextEditor value={form.message} onChange={(html) => set("message", html)} />
      </div>

      <div style={sectionStyle}>
        <label style={labelStyle}>Audience</label>
        <select style={{ ...inputStyle, marginBottom: "0.9rem" }} value={form.audience.segment} onChange={(e) => setAudience("segment", e.target.value)}>
          {AUDIENCE_OPTIONS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
        </select>

        {form.audience.segment === "selected" && (
          <input
            style={{ ...inputStyle, marginBottom: "0.5rem" }}
            value={form.userIdsText}
            onChange={(e) => set("userIdsText", e.target.value)}
            placeholder="Comma-separated user IDs"
          />
        )}

        {form.audience.segment === "filtered" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.6rem" }}>
            <div>
              <label style={labelStyle}>Signed up after</label>
              <input type="date" style={inputStyle} onChange={(e) => setAudience("filters", { ...form.audience.filters, signupAfter: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Signed up before</label>
              <input type="date" style={inputStyle} onChange={(e) => setAudience("filters", { ...form.audience.filters, signupBefore: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Role</label>
              <select style={inputStyle} onChange={(e) => setAudience("filters", { ...form.audience.filters, role: e.target.value || undefined })}>
                <option value="">Any</option>
                <option value="user">User</option>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div style={sectionStyle}>
        <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: form.isRecurring ? "0.8rem" : 0 }}>
          <input type="checkbox" checked={form.isRecurring} onChange={(e) => set("isRecurring", e.target.checked)} />
          <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#e2e8f0" }}>Make this a daily automated send</span>
        </label>
        {form.isRecurring && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
            <label style={{ ...labelStyle, marginBottom: 0 }}>Send daily at (Africa/Lagos)</label>
            <input
              type="time"
              style={{ ...inputStyle, width: 140 }}
              value={form.recurrence.timeOfDay}
              onChange={(e) => setForm((f) => ({ ...f, recurrence: { ...f.recurrence, timeOfDay: e.target.value } }))}
            />
            <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.8rem", color: "#cbd5e1" }}>
              <input
                type="checkbox"
                checked={form.recurrence.enabled}
                onChange={(e) => setForm((f) => ({ ...f, recurrence: { ...f.recurrence, enabled: e.target.checked } }))}
              />
              Active
            </label>
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: "0.6rem", justifyContent: "flex-end", flexWrap: "wrap" }}>
        <button onClick={onCancel} style={btnStyle("ghost")}><X size={14} /> Cancel</button>
        <button onClick={() => onPreview(buildPayload("draft"))} style={btnStyle("ghost")}>Preview</button>
        <button disabled={saving} onClick={() => onSave(buildPayload("draft"))} style={btnStyle("secondary")}><Save size={14} /> Save draft</button>
        <div style={{ display: "flex", gap: "0.4rem" }}>
          <input
            type="datetime-local"
            style={{ ...inputStyle, width: 200 }}
            value={form.scheduledAt}
            onChange={(e) => set("scheduledAt", e.target.value)}
          />
          <button disabled={saving || !form.scheduledAt} onClick={() => onSave(buildPayload("scheduled"))} style={btnStyle("secondary")}>
            <CalendarClock size={14} /> Schedule
          </button>
        </div>
        <button disabled={saving} onClick={() => onSave(buildPayload("now"))} style={btnStyle("primary")}>
          <Send size={14} /> Send now
        </button>
      </div>
    </div>
  );
};

function btnStyle(variant) {
  const base = {
    display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.55rem 1rem",
    borderRadius: 8, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", border: "1px solid transparent",
  };
  if (variant === "primary") return { ...base, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff" };
  if (variant === "secondary") return { ...base, background: "rgba(99,102,241,0.12)", borderColor: "rgba(99,102,241,0.3)", color: "#a5b4fc" };
  return { ...base, background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.1)", color: "#cbd5e1" };
}

export default CampaignForm;
