// src/admin/notifications/CampaignPreviewModal.jsx
import React from "react";
import { X, Users } from "lucide-react";

const CampaignPreviewModal = ({ html, estimatedRecipients, onClose }) => (
  <div style={{
    position: "fixed", inset: 0, zIndex: 400, background: "rgba(0,0,0,0.8)",
    display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem",
  }}>
    <div style={{
      background: "#13131f", border: "1px solid rgba(99,102,241,0.25)", borderRadius: 16,
      width: "100%", maxWidth: 640, maxHeight: "88vh", display: "flex", flexDirection: "column", overflow: "hidden",
    }}>
      <div style={{
        padding: "1rem 1.25rem", borderBottom: "1px solid rgba(255,255,255,0.08)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div>
          <p style={{ fontWeight: 700, color: "#f1f5f9", fontSize: "0.9rem" }}>Campaign preview</p>
          <p style={{ fontSize: "0.72rem", color: "rgba(148,163,184,0.6)", display: "flex", alignItems: "center", gap: "0.3rem", marginTop: "0.2rem" }}>
            <Users size={11} /> ~{estimatedRecipients ?? "—"} estimated recipients
          </p>
        </div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>
          <X size={18} />
        </button>
      </div>
      <div style={{ flex: 1, overflow: "auto", background: "#fff" }}>
        <iframe title="Campaign email preview" srcDoc={html} style={{ width: "100%", height: "70vh", border: "none" }} />
      </div>
    </div>
  </div>
);

export default CampaignPreviewModal;
