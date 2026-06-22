// src/pages/NotificationCenter.jsx
import React, { useEffect, useState, useCallback } from "react";
import NavBar from "../admin/navbar.jsx";
import CampaignList from "../admin/notifications/CampaignList.jsx";
import CampaignForm from "../admin/notifications/CampaignForm.jsx";
import CampaignPreviewModal from "../admin/notifications/CampaignPreviewModal.jsx";
import * as api from "../api/notificationCenterApi.js";
import { ArrowLeft } from "lucide-react";

const NotificationCenter = () => {
  const [view, setView] = useState("list"); // "list" | "form"
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null); // { html, estimatedRecipients } | null
  const [toast, setToast] = useState(null);

  const showToast = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listCampaigns();
      setCampaigns(res.campaigns || []);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load campaigns", true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const handleCreate = () => { setEditing(null); setView("form"); };
  const handleEdit = (c) => { setEditing(c); setView("form"); };
  const handleCancelForm = () => { setView("list"); setEditing(null); };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await api.updateCampaign(editing._id, payload);
        showToast("Campaign updated.");
      } else {
        await api.createCampaign(payload);
        showToast(payload.sendOption === "now" ? "Campaign queued for sending." : "Campaign saved.");
      }
      setView("list"); setEditing(null);
      refresh();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save campaign", true);
    } finally {
      setSaving(false);
    }
  };

  const handlePreviewFromForm = async (draft) => {
    try {
      const res = await api.previewCampaign(null, draft);
      setPreview(res);
    } catch (err) {
      showToast(err.response?.data?.message || "Preview failed", true);
    }
  };

  const handlePreviewFromList = async (c) => {
    try {
      const res = await api.previewCampaign(c._id);
      setPreview(res);
    } catch (err) {
      showToast(err.response?.data?.message || "Preview failed", true);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete campaign "${c.title}"? This cannot be undone.`)) return;
    try {
      await api.deleteCampaign(c._id);
      showToast("Campaign deleted.");
      refresh();
    } catch (err) {
      showToast(err.response?.data?.message || "Delete failed", true);
    }
  };

  const handleDuplicate = async (c) => {
    try {
      await api.duplicateCampaign(c._id);
      showToast("Campaign duplicated as a new draft.");
      refresh();
    } catch (err) {
      showToast(err.response?.data?.message || "Duplicate failed", true);
    }
  };

  const handleSendNow = async (c) => {
    if (!window.confirm(`Send "${c.title}" now? This cannot be paused once it starts.`)) return;
    try {
      await api.sendCampaignNow(c._id);
      showToast("Campaign queued — sending will process automatically.");
      refresh();
    } catch (err) {
      showToast(err.response?.data?.message || "Send failed", true);
    }
  };

  const handleCancel = async (c) => {
    try {
      await api.cancelCampaign(c._id);
      showToast("Scheduled campaign cancelled.");
      refresh();
    } catch (err) {
      showToast(err.response?.data?.message || "Cancel failed", true);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#08080f", fontFamily: "'Inter', sans-serif" }}>
      <NavBar />
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "2rem 1.5rem" }}>
        {view === "form" ? (
          <>
            <button onClick={handleCancelForm} style={{
              display: "flex", alignItems: "center", gap: "0.4rem", background: "none", border: "none",
              color: "rgba(148,163,184,0.7)", fontSize: "0.8rem", cursor: "pointer", marginBottom: "1rem",
            }}>
              <ArrowLeft size={14} /> Back to campaigns
            </button>
            <h2 style={{ fontWeight: 800, fontSize: "1.15rem", color: "#f1f5f9", marginBottom: "1.25rem" }}>
              {editing ? "Edit campaign" : "New campaign"}
            </h2>
            <CampaignForm
              initial={editing}
              saving={saving}
              onCancel={handleCancelForm}
              onSave={handleSave}
              onPreview={handlePreviewFromForm}
            />
          </>
        ) : (
          <CampaignList
            campaigns={campaigns}
            loading={loading}
            onCreate={handleCreate}
            onEdit={handleEdit}
            onPreview={handlePreviewFromList}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate}
            onSendNow={handleSendNow}
            onCancel={handleCancel}
            onRefresh={refresh}
          />
        )}
      </div>

      {preview && (
        <CampaignPreviewModal
          html={preview.html}
          estimatedRecipients={preview.estimatedRecipients}
          onClose={() => setPreview(null)}
        />
      )}

      {toast && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: toast.isError ? "#7f1d1d" : "#14532d", color: "#fff",
          padding: "0.7rem 1.2rem", borderRadius: 10, fontSize: "0.82rem", zIndex: 500,
          boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
        }}>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
