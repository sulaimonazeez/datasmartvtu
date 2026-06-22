import SEO from "../components/ui/seo.jsx";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Mail, ArrowRight, ArrowLeft, Lock, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import axiosInstance from "../api/utilities.jsx";

const VITE_API_URL = import.meta.env.VITE_API_URL;

// ── Step indicator ────────────────────────────────────────────────────────────
const Steps = ({ current }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0", marginBottom: "2rem" }}>
    {["Email", "OTP", "New Password"].map((label, i) => {
      const step = i + 1;
      const done = current > step;
      const active = current === step;

      return (
        <React.Fragment key={step}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.3rem" }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.78rem",
                fontWeight: 700,
                transition: "all 0.3s",
                background: done ? "#F0A500" : active ? "rgba(240,165,0,0.15)" : "rgba(255,255,255,0.05)",
                border: `2px solid ${done || active ? "#F0A500" : "rgba(255,255,255,0.1)"}`,
                color: done ? "#000" : active ? "#F0A500" : "#6B7394",
              }}
            >
              {done ? "✓" : step}
            </div>

            <span
              style={{
                fontSize: "0.65rem",
                color: active ? "#F0A500" : "#6B7394",
                fontWeight: active ? 600 : 400,
                letterSpacing: "0.05em",
              }}
            >
              {label}
            </span>
          </div>

          {i < 2 && (
            <div
              style={{
                width: 48,
                height: 2,
                margin: "0 4px 20px",
                transition: "all 0.3s",
                background: current > step ? "#F0A500" : "rgba(255,255,255,0.07)",
              }}
            />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep]             = useState(1);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");
  const [success, setSuccess]       = useState("");

  // Step 1
  const [email, setEmail]           = useState("");
  // Step 2
  const [otp, setOtp]               = useState(["", "", "", "", "", ""]);
  const [resetToken, setResetToken] = useState("");
  // Step 3
  const [newPassword, setNewPassword]     = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone]             = useState(false);

  const clearMessages = () => { setError(""); setSuccess(""); };

  // ── Step 1: Send OTP ──────────────────────────────────────────────────────
  const handleSendOtp = async (e) => {
    e.preventDefault();
    clearMessages();
    setLoading(true);
    try {
      await axiosInstance.post('/api/auth/forgot-password', { email });
      setSuccess("OTP sent! Check your email.");
      setTimeout(() => { setSuccess(""); setStep(2); }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally { setLoading(false); }
  };

  // ── OTP input handling ────────────────────────────────────────────────────
  const handleOtpChange = (val, idx) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) document.getElementById(`otp-${idx + 1}`)?.focus();
  };

  const handleOtpKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`)?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const next = [...otp];
    pasted.split("").forEach((c, i) => { next[i] = c; });
    setOtp(next);
    document.getElementById(`otp-${Math.min(pasted.length, 5)}`)?.focus();
  };

  // ── Step 2: Verify OTP ───────────────────────────────────────────────────
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpStr = otp.join("");
    if (otpStr.length < 6) return setError("Enter the full 6-digit OTP.");
    clearMessages();
    setLoading(true);
    try {
      const res = await axios.post(`${VITE_API_URL}/api/auth/verify-otp`, { email, otp: otpStr });
      setResetToken(res.data.resetToken);
      setSuccess("OTP verified!");
      setTimeout(() => { setSuccess(""); setStep(3); }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP.");
    } finally { setLoading(false); }
  };

  // ── Step 3: Reset Password ───────────────────────────────────────────────
  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearMessages();
    if (newPassword !== confirmPassword) return setError("Passwords do not match.");
    if (newPassword.length < 6) return setError("Password must be at least 6 characters.");
    setLoading(true);
    try {
      await axios.post(`${VITE_API_URL}/api/auth/reset-password`, { email, resetToken, newPassword });
      setDone(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally { setLoading(false); }
  };

  return (
    <>
    <div style={{ minHeight: "100vh", display: "flex", background: "var(--bg)", fontFamily: "var(--font-body)", alignItems: "center", justifyContent: "center", padding: "2rem 1rem" }}>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: "100%", maxWidth: 420 }}
      >
        {/* Brand */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Link to="/login" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", textDecoration: "none", marginBottom: "1.5rem" }}>
            <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, var(--primary), var(--primary-dark))", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontWeight: 900, fontSize: "1rem", fontFamily: "var(--font-display)" }}>P</span>
            </div>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem", color: "var(--text)" }}>PayStar</span>
          </Link>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.65rem", color: "var(--text)", margin: "0 0 0.3rem", letterSpacing: "-0.5px" }}>
            {done ? "Password Reset! 🎉" : "Forgot Password?"}
          </h1>
          <p style={{ color: "var(--text3)", fontSize: "0.86rem", margin: 0 }}>
            {done
              ? "Your password has been updated. Redirecting to login..."
              : step === 1 ? "Enter your email and we'll send you a reset OTP."
              : step === 2 ? "Enter the 6-digit OTP sent to your email."
              : "Set your new password below."}
          </p>
        </div>

        {!done && <Steps current={step} />}

        {/* Success redirect card */}
        {done && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            style={{ background: "var(--success-bg)", border: "1.5px solid #BBF7D0", borderRadius: "var(--r)", padding: "1.5rem", textAlign: "center" }}>
            <CheckCircle2 size={36} style={{ color: "var(--success)", marginBottom: "0.5rem" }} />
            <p style={{ margin: 0, color: "var(--success)", fontWeight: 600 }}>Taking you to login...</p>
          </motion.div>
        )}

        {!done && (
          <div style={{ background: "var(--surface, #fff)", borderRadius: "var(--r)", padding: "2rem", boxShadow: "0 4px 24px rgba(0,0,0,0.06)", border: "1px solid var(--border)" }}>

            {/* Messages */}
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ background: "var(--error-bg)", border: "1.5px solid #FECACA", borderRadius: "var(--r)", padding: "0.7rem 1rem", marginBottom: "1.25rem", color: "var(--error)", fontSize: "0.83rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  ⚠️ {error}
                </motion.div>
              )}
              {success && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ background: "var(--success-bg)", border: "1.5px solid #BBF7D0", borderRadius: "var(--r)", padding: "0.7rem 1rem", marginBottom: "1.25rem", color: "var(--success)", fontSize: "0.83rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <CheckCircle2 size={15} /> {success}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Step 1: Email ── */}
            {step === 1 && (
              <form onSubmit={handleSendOtp} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <label className="input-label">Email Address</label>
                  <div style={{ position: "relative" }}>
                    <Mail size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text3)", pointerEvents: "none" }} />
                    <input className="input" type="email" placeholder="you@example.com" required
                      value={email} onChange={e => setEmail(e.target.value)} style={{ paddingLeft: 38 }} />
                  </div>
                </div>
                <motion.button type="submit" disabled={loading}
                  whileHover={!loading ? { translateY: -1 } : {}} whileTap={!loading ? { scale: 0.98 } : {}}
                  className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center" }}>
                  {loading ? <><span className="spinner" /> Sending OTP...</> : <>Send OTP <ArrowRight size={16} /></>}
                </motion.button>
              </form>
            )}

            {/* ── Step 2: OTP ── */}
            {step === 2 && (
              <form onSubmit={handleVerifyOtp} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <div>
                  <label className="input-label" style={{ textAlign: "center", display: "block", marginBottom: "1rem" }}>
                    Enter OTP sent to <strong>{email}</strong>
                  </label>
                  <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center" }} onPaste={handleOtpPaste}>
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        id={`otp-${idx}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={e => handleOtpChange(e.target.value, idx)}
                        onKeyDown={e => handleOtpKeyDown(e, idx)}
                        style={{
                          width: 48, height: 56, textAlign: "center",
                          fontSize: "1.4rem", fontWeight: 700, fontFamily: "var(--font-mono, monospace)",
                          background: "var(--input-bg, #f4f4f4)", border: `2px solid ${digit ? "var(--primary)" : "var(--border)"}`,
                          borderRadius: "var(--r)", color: "var(--text)", outline: "none",
                          transition: "border-color 0.2s",
                        }}
                      />
                    ))}
                  </div>
                </div>

                <motion.button type="submit" disabled={loading}
                  whileHover={!loading ? { translateY: -1 } : {}} whileTap={!loading ? { scale: 0.98 } : {}}
                  className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center" }}>
                  {loading ? <><span className="spinner" /> Verifying...</> : <>Verify OTP <ArrowRight size={16} /></>}
                </motion.button>

                <button type="button" onClick={() => { clearMessages(); setOtp(["","","","","",""]); handleSendOtp({ preventDefault: () => {} }); }}
                  style={{ background: "none", border: "none", color: "var(--primary)", fontSize: "0.82rem", cursor: "pointer", fontWeight: 600 }}>
                  Resend OTP
                </button>
              </form>
            )}

            {/* ── Step 3: New Password ── */}
            {step === 3 && (
              <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <label className="input-label">New Password</label>
                  <div style={{ position: "relative" }}>
                    <Lock size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text3)", pointerEvents: "none" }} />
                    <input className="input" type={showPw ? "text" : "password"} placeholder="Create a strong password" required
                      value={newPassword} onChange={e => setNewPassword(e.target.value)} style={{ paddingLeft: 38, paddingRight: 42 }} />
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text3)", padding: 0, display: "flex" }}>
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="input-label">Confirm Password</label>
                  <div style={{ position: "relative" }}>
                    <Lock size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text3)", pointerEvents: "none" }} />
                    <input className="input" type={showConfirm ? "text" : "password"} placeholder="Repeat your password" required
                      value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={{ paddingLeft: 38, paddingRight: 42 }} />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                      style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text3)", padding: 0, display: "flex" }}>
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <motion.button type="submit" disabled={loading}
                  whileHover={!loading ? { translateY: -1 } : {}} whileTap={!loading ? { scale: 0.98 } : {}}
                  className="btn btn-primary btn-lg" style={{ width: "100%", justifyContent: "center" }}>
                  {loading ? <><span className="spinner" /> Resetting...</> : <>Reset Password <ArrowRight size={16} /></>}
                </motion.button>
              </form>
            )}

            {/* Back to login */}
            <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
              <Link to="/login" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "var(--text3)", fontSize: "0.82rem", textDecoration: "none", fontWeight: 500 }}>
                <ArrowLeft size={14} /> Back to Login
              </Link>
            </div>
          </div>
        )}
      </motion.div>
    </div>
    </>
  );
}
