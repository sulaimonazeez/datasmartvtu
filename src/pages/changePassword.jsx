import SEO from "../components/ui/seo.jsx";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, KeyRound, Eye, EyeOff,
  CheckCircle2, AlertCircle, ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/utilities.jsx";
import BottomNav from "../components/ui/bottomNav.jsx";

// ─── Password strength checker ────────────────────────────────────────────
const getStrength = (pwd) => {
  if (!pwd) return { score: 0, label: "", color: "var(--border)" };
  let score = 0;
  if (pwd.length >= 8)  score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  if (score <= 1) return { score, label: "Weak",   color: "var(--error)" };
  if (score <= 3) return { score, label: "Fair",   color: "#F59E0B" };
  if (score === 4) return { score, label: "Good",   color: "#3B82F6" };
  return              { score, label: "Strong", color: "var(--success)" };
};

// ─── Password input with show/hide toggle ─────────────────────────────────
const PasswordInput = ({ label, value, onChange, placeholder }) => {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="input-label">{label}</label>
      <div style={{ position: "relative", marginTop: "0.4rem" }}>
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder || "••••••••"}
          style={{
            width: "100%", padding: "0.85rem 3rem 0.85rem 1rem",
            borderRadius: "var(--r-lg)", border: "2px solid var(--border)",
            background: "var(--bg)", color: "var(--text)",
            fontSize: "0.95rem", outline: "none", boxSizing: "border-box",
            fontFamily: "var(--font-body)", transition: "border-color 0.18s",
          }}
          onFocus={e => e.target.style.borderColor = "var(--primary)"}
          onBlur={e => e.target.style.borderColor = "var(--border)"}
        />
        <button
          onClick={() => setShow(s => !s)}
          style={{
            position: "absolute", right: "0.85rem", top: "50%",
            transform: "translateY(-50%)", background: "none",
            border: "none", cursor: "pointer", color: "var(--text3)",
            padding: 4, display: "flex", alignItems: "center",
          }}
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────
const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword,     setNewPassword]     = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [message,  setMessage]  = useState(null);
  const [success,  setSuccess]  = useState(false);

  const strength = getStrength(newPassword);
  const passwordsMatch = confirmPassword && newPassword === confirmPassword;
  const canSubmit = currentPassword && newPassword.length >= 8 && passwordsMatch && !loading;

  const handleChange = async () => {
    if (!canSubmit) return;

    if (newPassword !== confirmPassword) {
      return setMessage({ type: "error", text: "New passwords do not match." });
    }

    setLoading(true);
    setMessage(null);

    try {
      await axiosInstance.post("/api/change-password", { currentPassword, newPassword });
      setSuccess(true);
      setTimeout(() => navigate(-1), 2200);
    } catch (err) {
      const status = err?.response?.status;
      const data   = err?.response?.data;

      if (status === 423) {
        return setMessage({
          type: "error",
          text: "Too many wrong attempts. Please use Forgot Password to reset via email.",
        });
      }

      const remaining = data?.attemptsRemaining;
      if (remaining != null) {
        setCurrentPassword("");
        return setMessage({
          type: remaining === 1 ? "warning" : "error",
          text: remaining === 1
            ? "⚠️ Wrong password — 1 attempt left before you're locked out."
            : `Incorrect current password. ${remaining} attempts remaining.`,
        });
      }

      setMessage({ type: "error", text: data?.message || "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const BANNER = {
    error:   { bg: "var(--error-bg)",   border: "#FECACA", color: "var(--error)",   Icon: AlertCircle },
    warning: { bg: "#FFFBEB",           border: "#FDE68A", color: "#92400E",        Icon: AlertCircle },
    success: { bg: "var(--success-bg)", border: "#BBF7D0", color: "var(--success)", Icon: CheckCircle2 },
  };

  return (
    <>
      <SEO
        title="Change Password | PayStar Security"
        description="Update your PayStar account password."
        canonical="https://paystar.com.ng/settings/change-password"
        noIndex={true}
      />

      <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)", paddingBottom: 80 }}>

        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>
              Change Password
            </p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>Update your account password</p>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.75rem 1.25rem" }}>

          {/* Icon + title */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: "center", marginBottom: "2rem" }}
          >
            <div style={{
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              width: 64, height: 64, borderRadius: 20, marginBottom: "1rem",
              background: "var(--primary-dim)", border: "1.5px solid var(--border2)",
            }}>
              <KeyRound size={30} style={{ color: "var(--primary)" }} />
            </div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.3rem", color: "var(--text)", margin: "0 0 0.3rem" }}>
              Change Password
            </h2>
            <p style={{ color: "var(--text3)", fontSize: "0.85rem" }}>
              Enter your current password then choose a new one
            </p>
          </motion.div>

          {/* Banner */}
          <AnimatePresence mode="wait">
            {message && (() => {
              const { bg, border, color, Icon } = BANNER[message.type] ?? BANNER.error;
              return (
                <motion.div
                  key={message.text}
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.6rem",
                    padding: "0.85rem 1rem", borderRadius: "var(--r)", marginBottom: "1.5rem",
                    background: bg, border: `1.5px solid ${border}`, color,
                    fontSize: "0.85rem", fontWeight: 600,
                  }}
                >
                  <Icon size={16} style={{ flexShrink: 0 }} />
                  {message.text}
                </motion.div>
              );
            })()}
          </AnimatePresence>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            style={{
              background: "var(--bg2)", border: "1px solid var(--border)",
              borderRadius: "var(--r-xl)", padding: "1.75rem",
              boxShadow: "var(--shadow)", marginBottom: "1.25rem",
              display: "flex", flexDirection: "column", gap: "1.25rem",
            }}
          >
            <PasswordInput
              label="Current Password"
              value={currentPassword}
              onChange={setCurrentPassword}
              placeholder="Enter current password"
            />

            <div>
              <PasswordInput
                label="New Password"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="Min. 8 characters"
              />

              {/* Strength meter */}
              {newPassword.length > 0 && (
                <div style={{ marginTop: "0.6rem" }}>
                  <div style={{ display: "flex", gap: "0.3rem", marginBottom: "0.3rem" }}>
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} style={{
                        flex: 1, height: 3, borderRadius: 2,
                        background: i <= strength.score ? strength.color : "var(--border)",
                        transition: "background 0.2s",
                      }} />
                    ))}
                  </div>
                  <p style={{ fontSize: "0.75rem", color: strength.color, fontWeight: 600, margin: 0 }}>
                    {strength.label}
                  </p>
                </div>
              )}
            </div>

            <div>
              <PasswordInput
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Re-enter new password"
              />
              {/* Match indicator */}
              {confirmPassword.length > 0 && (
                <p style={{
                  fontSize: "0.78rem", fontWeight: 600, marginTop: "0.4rem",
                  color: passwordsMatch ? "var(--success)" : "var(--error)",
                }}>
                  {passwordsMatch ? "✓ Passwords match" : "✗ Passwords do not match"}
                </p>
              )}
            </div>
          </motion.div>

          {/* Tips */}
          <div style={{
            display: "flex", gap: "0.6rem", alignItems: "flex-start",
            background: "var(--primary-dim)", border: "1.5px solid var(--border2)",
            borderRadius: "var(--r-lg)", padding: "0.9rem 1rem", marginBottom: "1.5rem",
          }}>
            <ShieldCheck size={15} style={{ color: "var(--primary)", marginTop: 2, flexShrink: 0 }} />
            <p style={{ fontSize: "0.8rem", color: "var(--text2)", lineHeight: 1.6, margin: 0 }}>
              Use at least 8 characters with a mix of uppercase, numbers, and symbols for a strong password.
            </p>
          </div>

          {/* Submit */}
          <motion.button
            onClick={handleChange}
            disabled={!canSubmit}
            whileHover={canSubmit ? { translateY: -1 } : {}}
            whileTap={canSubmit ? { scale: 0.98 } : {}}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", justifyContent: "center", marginBottom: "1rem" }}
          >
            {loading
              ? <><span className="spinner" /> Updating Password…</>
              : <><ShieldCheck size={17} /> Change Password</>
            }
          </motion.button>

          {/* Forgot password link */}
          <button
            onClick={() => navigate("/password-reset")}
            style={{
              width: "100%", background: "none", border: "none",
              color: "var(--text3)", fontSize: "0.84rem", fontWeight: 600,
              cursor: "pointer", padding: "0.5rem", textAlign: "center",
            }}
          >
            Forgot current password? Reset via email
          </button>
        </div>

        {/* Success overlay */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: "fixed", inset: 0, zIndex: 200,
                background: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)",
                display: "flex", alignItems: "center", justifyContent: "center",
                padding: "1.5rem",
              }}
            >
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                style={{
                  background: "var(--bg2)", borderRadius: "var(--r-xl)",
                  padding: "2.5rem 2rem", textAlign: "center",
                  boxShadow: "0 24px 64px rgba(0,0,0,0.2)", maxWidth: 340, width: "100%",
                }}
              >
                <div style={{
                  width: 64, height: 64, borderRadius: "50%",
                  background: "var(--success-bg)", border: "2px solid #BBF7D0",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 1.25rem",
                }}>
                  <CheckCircle2 size={32} style={{ color: "var(--success)" }} />
                </div>
                <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.2rem", color: "var(--text)", margin: "0 0 0.4rem" }}>
                  Password Changed
                </h3>
                <p style={{ color: "var(--text3)", fontSize: "0.875rem" }}>
                  Your account password has been updated successfully.
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <BottomNav />
      </div>
    </>
  );
};

export default ChangePasswordPage;
