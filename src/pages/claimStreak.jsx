import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Wifi, CheckCircle2 } from "lucide-react";
import axiosInstance from "../api/utilities.jsx";
import SEOHead from "../components/ui/seo.jsx";
import { useToast } from "../context/ToastContext.jsx";

const NETWORKS = [
  { id: "mtn",    label: "MTN" },
  { id: "airtel", label: "Airtel" },
  { id: "glo",    label: "Glo" },
];

const ClaimStreak = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [network, setNetwork] = useState(null);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const canSubmit = network && /^0\d{10}$/.test(phone) && !loading;

  const handleClaim = async () => {
    if (!canSubmit) return;
    setLoading(true);
    try {
      await axiosInstance.post("/api/streak/claim", { network, phoneNumber: phone });
      setDone(true);
    } catch (err) {
      toast.error("Claim failed", err?.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "3rem 1.25rem", textAlign: "center" }}>
        <SEOHead title="Streak Reward Claimed — DataSmart" />
        <CheckCircle2 size={48} style={{ color: "var(--success)", marginBottom: "1rem" }} />
        <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", marginBottom: "0.5rem" }}>
          300MB on the way!
        </p>
        <p style={{ fontSize: "0.85rem", color: "var(--text2)", marginBottom: "1.5rem" }}>
          It'll land on {phone} shortly.
        </p>
        <button
          onClick={() => navigate("/app")}
          style={{
            background: "var(--primary)", color: "#fff", border: "none",
            borderRadius: "var(--r-sm)", padding: "0.7rem 1.5rem",
            fontWeight: 700, fontSize: "0.85rem", cursor: "pointer",
          }}
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem" }}>
      <SEOHead title="Claim Streak Reward — DataSmart" />
      <button
        onClick={() => navigate(-1)}
        style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem", color: "var(--text2)", fontSize: "0.85rem", marginBottom: "1.25rem" }}
      >
        <ArrowLeft size={16} /> Back
      </button>

      <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem", color: "var(--text)", marginBottom: "0.3rem" }}>
        Claim your free 300MB
      </p>
      <p style={{ fontSize: "0.82rem", color: "var(--text2)", marginBottom: "1.5rem" }}>
        Pick a network and the number to receive data on.
      </p>

      <div style={{ display: "flex", gap: "0.6rem", marginBottom: "1.25rem" }}>
        {NETWORKS.map((n) => (
          <button
            key={n.id}
            onClick={() => setNetwork(n.id)}
            style={{
              flex: 1, padding: "0.7rem 0", borderRadius: "var(--r-sm)",
              border: `1.5px solid ${network === n.id ? "var(--primary)" : "var(--border2)"}`,
              background: network === n.id ? "var(--primary-dim)" : "transparent",
              color: network === n.id ? "var(--primary-dark)" : "var(--text2)",
              fontWeight: 700, fontSize: "0.82rem", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.35rem",
            }}
          >
            <Wifi size={14} /> {n.label}
          </button>
        ))}
      </div>

      <label style={{ fontSize: "0.75rem", color: "var(--text2)", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>
        Phone number
      </label>
      <input
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
        placeholder="0801 234 5678"
        style={{
          width: "100%", padding: "0.75rem 1rem", borderRadius: "var(--r-sm)",
          border: "1.5px solid var(--border2)", fontSize: "0.9rem", marginBottom: "1.5rem",
          boxSizing: "border-box",
        }}
      />

      <button
        onClick={handleClaim}
        disabled={!canSubmit}
        style={{
          width: "100%", padding: "0.85rem 0", borderRadius: "var(--r-sm)",
          border: "none", background: canSubmit ? "var(--primary)" : "var(--border2)",
          color: "#fff", fontWeight: 700, fontSize: "0.9rem",
          cursor: canSubmit ? "pointer" : "not-allowed",
        }}
      >
        {loading ? "Claiming…" : "Claim 300MB"}
      </button>
    </div>
  );
};

export default ClaimStreak;
