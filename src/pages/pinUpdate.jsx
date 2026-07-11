import SEO from "../components/ui/seo.jsx";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ShieldCheck, Lock, CheckCircle2,
  AlertCircle, Mail, RefreshCw, KeyRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/utilities.jsx";
import BottomNav from "../components/ui/bottomNav.jsx";

// ─── Constants ────────────────────────────────────────────────────────────
// Which "screen" is active
const SCREEN = {
  UPDATE:       "update",       // default — knows current PIN
  RESET_EMAIL:  "reset_email",  // forgot PIN — request OTP
  RESET_OTP:    "reset_otp",    // enter OTP + new PIN
  LOCKED:       "locked",       // PIN locked, hasn't triggered reset yet
  SUCCESS:      "success",      // final success overlay
};

// ─── PinBox ───────────────────────────────────────────────────────────────
const PinBox = ({ value, onChange, label }) => {
  const digits = value.split("");
  return (
    <div>
      <label className="input-label">{label}</label>
      <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", marginTop: "0.25rem" }}>
        {[0, 1, 2, 3].map(i => (
          <input
            key={i}
            type="password"
            inputMode="numeric"
            maxLength={1}
            value={digits[i] || ""}
            onChange={e => {
              const val = e.target.value.replace(/\D/, "");
              const arr = value.split("");
              arr[i] = val;
              const next = arr.join("").slice(0, 4);
              onChange(next);
              if (val && i < 3) e.target.parentNode.children[i + 1]?.focus();
            }}
            onKeyDown={e => {
              if (e.key === "Backspace" && !digits[i] && i > 0)
                e.target.parentNode.children[i - 1]?.focus();
            }}
            style={{
              width: 58, height: 64,
              textAlign: "center",
              fontSize: digits[i] ? "1.75rem" : "1rem",
              fontWeight: 800,
              fontFamily: "var(--font-display)",
              color: "var(--text)",
              background: digits[i] ? "var(--primary-dim)" : "var(--bg)",
              border: `2px solid ${digits[i] ? "var(--primary)" : "var(--border)"}`,
              borderRadius: "var(--r-lg)",
              outline: "none",
              cursor: "text",
              transition: "all 0.18s",
              boxShadow: digits[i] ? "0 0 0 3px var(--primary-dim)" : "none",
              caretColor: "transparent",
            }}
            onFocus={e => {
              e.target.style.borderColor = "var(--primary)";
              e.target.style.boxShadow = "0 0 0 3px var(--primary-dim)";
            }}
            onBlur={e => {
              if (!digits[i]) {
                e.target.style.borderColor = "var(--border)";
                e.target.style.boxShadow = "none";
              }
            }}
          />
        ))}
      </div>
      {/* Progress bar */}
      <div style={{ display: "flex", gap: "0.35rem", justifyContent: "center", marginTop: "0.6rem" }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{
            height: 3, width: 48, borderRadius: 2,
            background: i < value.length ? "var(--primary)" : "var(--border)",
            transition: "background 0.2s",
          }} />
        ))}
      </div>
    </div>
  );
};

// ─── Banner ───────────────────────────────────────────────────────────────
const BANNER = {
  error:   { bg: "var(--error-bg)",   border: "#FECACA", color: "var(--error)",   Icon: AlertCircle },
  warning: { bg: "#FFFBEB",           border: "#FDE68A", color: "#92400E",        Icon: AlertCircle },
  success: { bg: "var(--success-bg)", border: "#BBF7D0", color: "var(--success)", Icon: CheckCircle2 },
  info:    { bg: "#EFF6FF",           border: "#BFDBFE", color: "#1D4ED8",        Icon: Mail },
};

const Banner = ({ msg }) => {
  if (!msg) return null;
  const { bg, border, color, Icon } = BANNER[msg.type] ?? BANNER.error;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      style={{
        display: "flex", alignItems: "center", gap: "0.6rem",
        padding: "0.85rem 1rem", borderRadius: "var(--r)", marginBottom: "1.5rem",
        background: bg, border: `1.5px solid ${border}`, color,
        fontSize: "0.85rem", fontWeight: 600,
      }}
    >
      <Icon size={16} style={{ flexShrink: 0 }} />
      {msg.text}
    </motion.div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────
const UpdatePinPage = () => {
  const navigate = useNavigate();

  // Shared
  const [screen, setScreen]   = useState(SCREEN.UPDATE);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Update flow
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");

  // Reset flow
  const [otp, setOtp]           = useState("");
  const [resetPin, setResetPin] = useState("");
  const [otpSent, setOtpSent]   = useState(false); // prevents re-sending on re-render

  const goTo = (s) => { setScreen(s); setMessage(null); };

  // ── UPDATE: user knows their current PIN ──────────────────────────────
  const handleUpdatePin = async () => {
    if (oldPin.length < 4 || newPin.length < 4) {
      return setMessage({ type: "error", text: "Both PINs must be 4 digits." });
    }
    if (oldPin === newPin) {
      return setMessage({ type: "error", text: "New PIN must be different from your current PIN." });
    }

    setLoading(true);
    setMessage(null);

    try {
      await axiosInstance.post("/api/update-pin", { oldPin, newPin });
      goTo(SCREEN.SUCCESS);
      setTimeout(() => navigate(-1), 2200);
    } catch (err) {
      const status = err?.response?.status;
      const data   = err?.response?.data;

      if (status === 423 || data?.code === "PIN_LOCKED") {
        goTo(SCREEN.LOCKED);
        return;
      }

      const remaining = data?.attemptsRemaining;
      if (remaining != null) {
        setOldPin("");
        setMessage({
          type: remaining === 1 ? "warning" : "error",
          text: remaining === 1
            ? "⚠️ Wrong PIN — 1 attempt left before your PIN is locked."
            : `Incorrect current PIN. ${remaining} attempts remaining.`,
        });
      } else {
        setMessage({ type: "error", text: data?.message || "Something went wrong. Please try again." });
      }
    } finally {
      setLoading(false);
    }
  };

  // ── RESET STEP 1: send OTP to email ──────────────────────────────────
  const handleRequestOtp = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await axiosInstance.post("/api/pin/reset/request");
      setOtpSent(true);
      goTo(SCREEN.RESET_OTP);
      setMessage({ type: "info", text: "A 6-digit code has been sent to your registered email." });
    } catch (err) {
      setMessage({
        type: "error",
        text: err?.response?.data?.message || "Could not send reset code. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // ── RESET STEP 2: submit OTP + new PIN ───────────────────────────────
  const handleConfirmReset = async () => {
    if (otp.length < 6) {
      return setMessage({ type: "error", text: "Enter the 6-digit code from your email." });
    }
    if (resetPin.length < 4) {
      return setMessage({ type: "error", text: "New PIN must be 4 digits." });
    }

    setLoading(true);
    setMessage(null);

    try {
      await axiosInstance.post("/api/pin/reset/confirm", { otp, newPin: resetPin });
      goTo(SCREEN.SUCCESS);
      setTimeout(() => navigate(-1), 2200);
    } catch (err) {
      const data = err?.response?.data;
      setMessage({ type: "error", text: data?.message || "Reset failed. Please try again." });
      // Clear OTP on wrong code so user re-enters cleanly
      if (data?.message?.toLowerCase().includes("incorrect") || data?.message?.toLowerCase().includes("invalid")) {
        setOtp("");
      }
    } finally {
      setLoading(false);
    }
  };

  // ─── Screen config ─────────────────────────────────────────────────────
  const screenMeta = {
    [SCREEN.UPDATE]:      { icon: ShieldCheck, iconColor: "var(--primary)", iconBg: "var(--primary-dim)", iconBorder: "var(--border2)", title: "Change Transaction PIN",    subtitle: "Enter your current PIN then set a new one" },
    [SCREEN.LOCKED]:      { icon: Lock,        iconColor: "var(--error)",   iconBg: "var(--error-bg)",   iconBorder: "#FECACA",        title: "PIN Locked",               subtitle: "Too many wrong attempts. Reset your PIN via email." },
    [SCREEN.RESET_EMAIL]: { icon: KeyRound,    iconColor: "var(--primary)", iconBg: "var(--primary-dim)", iconBorder: "var(--border2)", title: "Reset PIN",                subtitle: "We'll send a code to your registered email" },
    [SCREEN.RESET_OTP]:   { icon: Mail,        iconColor: "#2563EB",        iconBg: "#EFF6FF",           iconBorder: "#BFDBFE",        title: "Enter Reset Code",         subtitle: "Check your email for the 6-digit code" },
    [SCREEN.SUCCESS]:     { icon: CheckCircle2,iconColor: "var(--success)", iconBg: "var(--success-bg)", iconBorder: "#BBF7D0",        title: "PIN Updated",              subtitle: "Your transaction PIN has been changed." },
  };

  const meta = screenMeta[screen] ?? screenMeta[SCREEN.UPDATE];
  const IconComp = meta.icon;

  return (
    <>
      <SEO
        title="Update Transaction PIN | PayStar Security"
        description="Change or reset your 4-digit PayStar transaction PIN."
        canonical="https://paystar.com.ng/pin/update"
        noIndex={true}
      />

      <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)", paddingBottom: 80 }}>

        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => screen === SCREEN.RESET_OTP ? goTo(SCREEN.RESET_EMAIL) : navigate(-1)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>
              {screen === SCREEN.RESET_OTP || screen === SCREEN.RESET_EMAIL ? "Reset PIN" : "Update PIN"}
            </p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>
              {screen === SCREEN.RESET_OTP || screen === SCREEN.RESET_EMAIL ? "Recover access to your PIN" : "Change your transaction PIN"}
            </p>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.75rem 1.25rem" }}>

          {/* Icon + title */}
          <motion.div
            key={screen}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            style={{ textAlign: "center", marginBottom: "2rem" }}
          >
            <div style={{
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              width: 64, height: 64, borderRadius: 20, marginBottom: "1rem",
              background: meta.iconBg,
              border: `1.5px solid ${meta.iconBorder}`,
              transition: "all 0.3s",
            }}>
              <IconComp size={30} style={{ color: meta.iconColor }} />
            </div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.3rem", color: "var(--text)", margin: "0 0 0.3rem" }}>
              {meta.title}
            </h2>
            <p style={{ color: "var(--text3)", fontSize: "0.85rem" }}>{meta.subtitle}</p>
          </motion.div>

          {/* Banner */}
          <AnimatePresence mode="wait">
            {message && <Banner key={message.text} msg={message} />}
          </AnimatePresence>

          {/* ── UPDATE screen ─────────────────────────────────────────── */}
          {screen === SCREEN.UPDATE && (
            <motion.div key="update" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div style={{
                background: "var(--bg2)", border: "1px solid var(--border)",
                borderRadius: "var(--r-xl)", padding: "1.75rem",
                boxShadow: "var(--shadow)", marginBottom: "1.25rem",
                display: "flex", flexDirection: "column", gap: "1.75rem",
              }}>
                <PinBox label="Current PIN" value={oldPin} onChange={setOldPin} />
                <PinBox label="New PIN"     value={newPin} onChange={setNewPin} />
              </div>

              {/* Info tip */}
              <div style={{
                display: "flex", gap: "0.6rem", alignItems: "flex-start",
                background: "var(--primary-dim)", border: "1.5px solid var(--border2)",
                borderRadius: "var(--r-lg)", padding: "0.9rem 1rem", marginBottom: "1.5rem",
              }}>
                <Lock size={15} style={{ color: "var(--primary)", marginTop: 2, flexShrink: 0 }} />
                <p style={{ fontSize: "0.8rem", color: "var(--text2)", lineHeight: 1.6, margin: 0 }}>
                  Your PIN authorizes all transactions. Keep it private and never share it with anyone.
                </p>
              </div>

              <motion.button
                onClick={handleUpdatePin}
                disabled={loading || oldPin.length < 4 || newPin.length < 4}
                whileHover={!loading ? { translateY: -1 } : {}}
                whileTap={!loading ? { scale: 0.98 } : {}}
                className="btn btn-primary btn-lg"
                style={{ width: "100%", justifyContent: "center", marginBottom: "1rem" }}
              >
                {loading
                  ? <><span className="spinner" /> Updating PIN…</>
                  : <><ShieldCheck size={17} /> Update PIN</>
                }
              </motion.button>

              {/* Forgot PIN link */}
              <button
                onClick={() => goTo(SCREEN.RESET_EMAIL)}
                style={{
                  width: "100%", background: "none", border: "none",
                  color: "var(--primary)", fontSize: "0.85rem", fontWeight: 600,
                  cursor: "pointer", padding: "0.5rem", textAlign: "center",
                }}
              >
                Forgot PIN? Reset via email
              </button>
            </motion.div>
          )}

          {/* ── LOCKED screen ─────────────────────────────────────────── */}
          {screen === SCREEN.LOCKED && (
            <motion.div key="locked" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{
                background: "var(--bg2)", border: "1px solid #FECACA",
                borderRadius: "var(--r-xl)", padding: "1.75rem",
                boxShadow: "var(--shadow)", marginBottom: "1.25rem", textAlign: "center",
              }}>
                <p style={{ color: "var(--text2)", fontSize: "0.875rem", lineHeight: 1.7, marginBottom: "1.5rem" }}>
                  Your PIN was locked after too many wrong attempts. You need to verify your identity via email to set a new PIN.
                </p>

                <div style={{
                  display: "flex", alignItems: "flex-start", gap: "0.75rem", textAlign: "left",
                  background: "#EFF6FF", border: "1.5px solid #BFDBFE",
                  borderRadius: 12, padding: "0.9rem 1rem", marginBottom: "1.5rem",
                }}>
                  <Mail size={17} style={{ color: "#2563EB", marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: "0.82rem", fontWeight: 700, color: "#1D4ED8", margin: "0 0 0.2rem" }}>
                      Reset via email
                    </p>
                    <p style={{ fontSize: "0.8rem", color: "#1E40AF", lineHeight: 1.55, margin: 0 }}>
                      We'll send a one-time code to your registered email. Use it to unlock and set a new PIN.
                    </p>
                  </div>
                </div>

                <motion.button
                  onClick={handleRequestOtp}
                  disabled={loading}
                  whileHover={{ translateY: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn btn-primary btn-lg"
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  {loading
                    ? <><span className="spinner" /> Sending code…</>
                    : <><Mail size={17} /> Send Reset Code to Email</>
                  }
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* ── RESET STEP 1: explain + send OTP ─────────────────────── */}
          {screen === SCREEN.RESET_EMAIL && (
            <motion.div key="reset_email" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{
                background: "var(--bg2)", border: "1px solid var(--border)",
                borderRadius: "var(--r-xl)", padding: "1.75rem",
                boxShadow: "var(--shadow)", marginBottom: "1.25rem",
              }}>
                <p style={{ color: "var(--text2)", fontSize: "0.875rem", lineHeight: 1.7, marginBottom: "1.25rem", margin: "0 0 1.25rem" }}>
                  Click the button below to receive a 6-digit reset code on your registered email address. The code expires in <strong style={{ color: "var(--text)" }}>10 minutes</strong>.
                </p>

                <div style={{
                  display: "flex", alignItems: "flex-start", gap: "0.75rem",
                  background: "var(--primary-dim)", border: "1.5px solid var(--border2)",
                  borderRadius: 12, padding: "0.9rem 1rem",
                }}>
                  <ShieldCheck size={16} style={{ color: "var(--primary)", marginTop: 2, flexShrink: 0 }} />
                  <p style={{ fontSize: "0.8rem", color: "var(--text2)", lineHeight: 1.6, margin: 0 }}>
                    This will unlock your PIN and let you set a brand new one. Do not share the code with anyone.
                  </p>
                </div>
              </div>

              <motion.button
                onClick={handleRequestOtp}
                disabled={loading}
                whileHover={{ translateY: -1 }}
                whileTap={{ scale: 0.98 }}
                className="btn btn-primary btn-lg"
                style={{ width: "100%", justifyContent: "center", marginBottom: "1rem" }}
              >
                {loading
                  ? <><span className="spinner" /> Sending code…</>
                  : <><Mail size={17} /> Send Reset Code to My Email</>
                }
              </motion.button>

              <button
                onClick={() => goTo(SCREEN.UPDATE)}
                style={{
                  width: "100%", background: "none", border: "none",
                  color: "var(--text3)", fontSize: "0.85rem", fontWeight: 600,
                  cursor: "pointer", padding: "0.5rem", textAlign: "center",
                }}
              >
                ← I remember my PIN
              </button>
            </motion.div>
          )}

          {/* ── RESET STEP 2: enter OTP + new PIN ────────────────────── */}
          {screen === SCREEN.RESET_OTP && (
            <motion.div key="reset_otp" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{
                background: "var(--bg2)", border: "1px solid var(--border)",
                borderRadius: "var(--r-xl)", padding: "1.75rem",
                boxShadow: "var(--shadow)", marginBottom: "1.25rem",
                display: "flex", flexDirection: "column", gap: "1.5rem",
              }}>
                {/* OTP input */}
                <div>
                  <label className="input-label">6-Digit Code from Email</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="••••••"
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/, "").slice(0, 6))}
                    style={{
                      width: "100%", marginTop: "0.4rem",
                      padding: "0.85rem 1rem", borderRadius: "var(--r-lg)",
                      border: "2px solid var(--border)", background: "var(--bg)",
                      color: "var(--text)", fontSize: "1.2rem", fontWeight: 700,
                      textAlign: "center", letterSpacing: "0.3em",
                      outline: "none", boxSizing: "border-box",
                      fontFamily: "var(--font-display)",
                      transition: "border-color 0.18s",
                    }}
                    onFocus={e => e.target.style.borderColor = "var(--primary)"}
                    onBlur={e => e.target.style.borderColor = "var(--border)"}
                  />
                </div>

                {/* New PIN */}
                <PinBox label="New PIN" value={resetPin} onChange={setResetPin} />
              </div>

              <motion.button
                onClick={handleConfirmReset}
                disabled={loading || otp.length < 6 || resetPin.length < 4}
                whileHover={!loading ? { translateY: -1 } : {}}
                whileTap={!loading ? { scale: 0.98 } : {}}
                className="btn btn-primary btn-lg"
                style={{ width: "100%", justifyContent: "center", marginBottom: "1rem" }}
              >
                {loading
                  ? <><span className="spinner" /> Resetting PIN…</>
                  : <><ShieldCheck size={17} /> Reset PIN</>
                }
              </motion.button>

              {/* Resend */}
              <button
                onClick={handleRequestOtp}
                disabled={loading}
                style={{
                  width: "100%", background: "none", border: "none",
                  color: "var(--primary)", fontSize: "0.84rem", fontWeight: 600,
                  cursor: loading ? "not-allowed" : "pointer",
                  padding: "0.5rem", textAlign: "center",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem",
                }}
              >
                <RefreshCw size={14} />
                Didn't receive the code? Resend
              </button>
            </motion.div>
          )}
        </div>

        {/* ── Success overlay ────────────────────────────────────────── */}
        <AnimatePresence>
          {screen === SCREEN.SUCCESS && (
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
                  PIN Updated
                </h3>
                <p style={{ color: "var(--text3)", fontSize: "0.875rem" }}>
                  Your transaction PIN has been changed successfully.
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

export default UpdatePinPage;
