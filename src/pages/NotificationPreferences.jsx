// src/pages/NotificationPreferences.jsx
import React, { useEffect, useState } from "react";
import {
  ArrowLeft, Megaphone, Bell as BellIcon, Sun,
  ShieldCheck, Receipt, Smartphone, Bell,
  CheckCircle2, XCircle, Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/utilities.jsx";
import BottomNav from "../components/ui/bottomNav.jsx";
import SEO from "../components/ui/seo.jsx";
import { usePushNotifications } from "../hooks/usePushNotifications.js";

const TOGGLEABLE = [
  { key: "promotions",    label: "Promotions",          desc: "Offers, referral pushes, and special deals.",   icon: Megaphone  },
  { key: "announcements", label: "Announcements",       desc: "Product news and platform updates.",            icon: BellIcon   },
  { key: "dailyUpdates",  label: "Daily Updates",       desc: "DataSmart's daily morning digest.",               icon: Sun        },
  { key: "inApp",         label: "In-app Notifications",desc: "Show these in your notification bell.",         icon: Smartphone },
];

const LOCKED = [
  { key: "securityAlerts", label: "Security Alerts",     desc: "Login attempts, password & PIN changes.", icon: ShieldCheck },
  { key: "transactional",  label: "Transaction Receipts", desc: "Purchase confirmations and receipts.",   icon: Receipt     },
];

// ── Toggle switch ──────────────────────────────────────────────────────────
const Toggle = ({ on, onChange, disabled }) => (
  <button
    onClick={() => !disabled && onChange(!on)}
    disabled={disabled}
    style={{
      width: 42, height: 24, borderRadius: 100, border: "none", flexShrink: 0,
      background: on ? "var(--primary)" : "var(--border2)",
      position: "relative", cursor: disabled ? "default" : "pointer",
      opacity: disabled ? 0.6 : 1, transition: "background 0.2s",
    }}
  >
    <span style={{
      position: "absolute", top: 3, left: on ? 21 : 3,
      width: 18, height: 18, borderRadius: "50%", background: "#fff",
      transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
    }} />
  </button>
);

// ── Standard preference row ────────────────────────────────────────────────
const Row = ({ icon: Icon, label, desc, on, onChange, disabled }) => (
  <div style={{
    display: "flex", alignItems: "center", gap: "0.875rem", padding: "0.95rem 0",
    borderBottom: "1px solid var(--border)",
  }}>
    <div style={{
      width: 40, height: 40, borderRadius: "50%", flexShrink: 0,
      background: "var(--primary-dim)", display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <Icon size={17} style={{ color: "var(--primary)" }} />
    </div>
    <div style={{ flex: 1 }}>
      <p style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--text)" }}>{label}</p>
      <p style={{ fontSize: "0.74rem", color: "var(--text3)", marginTop: 1 }}>{desc}</p>
    </div>
    <Toggle on={on} onChange={onChange} disabled={disabled} />
  </div>
);

// ── Push notification row (special — manages browser subscription) ─────────
const PushRow = () => {
  const {
    isSupported, isSubscribed, isDenied,
    loading, error,
    enablePush, disablePush,
  } = usePushNotifications();

  if (!isSupported) return (
    <div style={{
      padding: "0.95rem 0", borderBottom: "1px solid var(--border)",
      display: "flex", alignItems: "center", gap: "0.875rem",
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: "50%", flexShrink: 0,
        background: "var(--bg3)", display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Bell size={17} style={{ color: "var(--text3)" }} />
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--text)" }}>Push Notifications</p>
        <p style={{ fontSize: "0.74rem", color: "var(--text3)", marginTop: 1 }}>
          Not supported in this browser.
        </p>
      </div>
    </div>
  );

  const statusText = () => {
    if (loading)      return "Working…";
    if (isDenied)     return "Blocked in browser — change in browser settings";
    if (isSubscribed) return "Active — you'll receive push alerts";
    return "Off — tap to enable real-time push alerts";
  };

  const handleToggle = () => {
    if (loading || isDenied) return;
    if (isSubscribed) disablePush();
    else              enablePush();
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "0.875rem", padding: "0.95rem 0",
      borderBottom: "1px solid var(--border)",
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: "50%", flexShrink: 0,
        background: isSubscribed ? "var(--primary-dim)" : "var(--bg3)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {loading
          ? <Loader2 size={17} style={{ color: "var(--primary)", animation: "ps-spin 0.8s linear infinite" }} />
          : <Bell size={17} style={{ color: isSubscribed ? "var(--primary)" : "var(--text3)" }} />
        }
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--text)" }}>
          Push Notifications
        </p>
        <p style={{ fontSize: "0.74rem", color: isDenied ? "var(--error)" : "var(--text3)", marginTop: 1 }}>
          {statusText()}
        </p>
        {error && (
          <p style={{ fontSize: "0.72rem", color: "var(--error)", marginTop: 3 }}>{error}</p>
        )}
      </div>
      <Toggle
        on={isSubscribed}
        onChange={handleToggle}
        disabled={loading || isDenied}
      />
    </div>
  );
};

// ── Main page ──────────────────────────────────────────────────────────────
const NotificationPreferences = () => {
  const navigate = useNavigate();
  const [prefs, setPrefs]       = useState(null);
  const [loading, setLoading]   = useState(true);
  const [savingKey, setSavingKey] = useState(null);

  useEffect(() => {
    axiosInstance.get("/api/preferences")
      .then((res) => setPrefs(res.data.preferences))
      .catch(() => setPrefs({}))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (key, value) => {
    setPrefs((p) => ({ ...p, [key]: value }));
    setSavingKey(key);
    try {
      await axiosInstance.patch("/api/preferences", { [key]: value });
    } catch {
      setPrefs((p) => ({ ...p, [key]: !value }));
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <>
      <SEO
        title="Notification Preferences | DataSmart"
        description="Manage which notifications you receive from DataSmart."
        canonical="https://datasmart.com.ng/notifications/preferences"
        noIndex={true}
      />
      <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)", paddingBottom: 90 }}>
        <div className="page-header">
          <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}>
            <ArrowLeft size={20} />
          </button>
          <div style={{ marginLeft: "0.75rem" }}>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>
              Notification Preferences
            </p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>
              Choose what DataSmart can notify you about
            </p>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "0 1.1rem" }}>
          {loading ? (
            <p style={{ textAlign: "center", padding: "3rem 0", color: "var(--text3)" }}>Loading…</p>
          ) : (
            <>
              {/* Push notifications row — browser-level, separate from prefs API */}
              <div style={{ marginTop: "1.25rem" }}>
                <PushRow />

                {TOGGLEABLE.map((t) => (
                  <Row
                    key={t.key}
                    icon={t.icon}
                    label={t.label}
                    desc={t.desc}
                    on={!!prefs?.[t.key]}
                    onChange={(v) => handleToggle(t.key, v)}
                    disabled={savingKey === t.key}
                  />
                ))}
              </div>

              <p style={{
                fontSize: "0.72rem", fontWeight: 700, color: "var(--text3)",
                textTransform: "uppercase", letterSpacing: "0.05em",
                margin: "1.5rem 0 0.25rem",
              }}>
                Always on
              </p>
              <div>
                {LOCKED.map((t) => (
                  <Row key={t.key} icon={t.icon} label={t.label} desc={t.desc} on={true} onChange={() => {}} disabled />
                ))}
              </div>
              <p style={{ fontSize: "0.7rem", color: "var(--text3)", marginTop: "0.75rem", lineHeight: 1.5 }}>
                Security and transaction notifications can't be turned off — they keep your account safe and your receipts accurate.
              </p>
            </>
          )}
        </div>

        <BottomNav />
      </div>

      <style>{`@keyframes ps-spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
};

export default NotificationPreferences;
