import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck, X, AlertCircle, Lock, Mail,
  CheckCircle2, KeyRound, RefreshCw
} from "lucide-react";
import axiosInstance from "../../api/utilities.jsx";

// ─── FLOW ────────────────────────────────────────────────────────────────
//
//  STEP 1 — "pin"      User enters 4-digit PIN
//    → correct               → onSuccess(pinToken), close modal
//    → wrong (attempts left) → shake + attempt dots + warning banner
//    → 3rd wrong / 423       → move to STEP 2
//
//  STEP 2 — "locked"   PIN locked screen
//    → "Send Reset Code"     → POST /api/pin/reset/request → STEP 3
//
//  STEP 3 — "otp"      User enters 6-digit OTP from email + new PIN
//    → POST /api/pin/reset/confirm → STEP 4
//
//  STEP 4 — "success"  Confirmation screen, auto-closes after 2.8s
//
// ─────────────────────────────────────────────────────────────────────────

const MAX_ATTEMPTS = 3;

const PinModal = ({ open, onClose, onSubmit, onSuccess }) => {
  const [step, setStep]               = useState("pin");
  const [pin, setPin]                 = useState(["", "", "", ""]);
  const [failedCount, setFailedCount] = useState(0);
  const [error, setError]             = useState("");
  const [loading, setLoading]         = useState(false);

  const [otp, setOtp]           = useState(["", "", "", "", "", ""]);
  const [newPin, setNewPin]     = useState(["", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);

  const pinRefs    = useRef([]);
  const otpRefs    = useRef([]);
  const newPinRefs = useRef([]);

  // Reset everything when modal opens
  useEffect(() => {
    if (open) {
      setStep("pin");
      setPin(["", "", "", ""]);
      setFailedCount(0);
      setError("");
      setLoading(false);
      setOtp(["", "", "", "", "", ""]);
      setNewPin(["", "", "", ""]);
      setOtpError("");
      setSendingOtp(false);
      setTimeout(() => pinRefs.current[0]?.focus(), 80);
    }
  }, [open]);

  // Auto-submit when all 4 digits filled
  useEffect(() => {
    if (step !== "pin") return;
    const joined = pin.join("");
    if (joined.length === 4 && !loading) handleVerifyPin(joined);
  }, [pin, step]);

  // ── Step 1: Verify PIN ───────────────────────────────────────────────
  const handleVerifyPin = async (joined) => {
    setLoading(true);
    setError("");
    try {
      const res = await onSubmit(joined);
      const data = res?.data ?? res;

      if (data?.valid === true) {
        onClose();
        onSuccess?.(data.pinToken);
      } else {
        const remaining = data?.attemptsRemaining ?? (MAX_ATTEMPTS - (failedCount + 1));
        const newCount  = MAX_ATTEMPTS - remaining;
        setFailedCount(newCount);
        setPin(["", "", "", ""]);
        setTimeout(() => pinRefs.current[0]?.focus(), 120);

        if (remaining <= 0) {
          setStep("locked");
        } else {
          setError(
            remaining === 1
              ? "Wrong PIN — 1 attempt left!"
              : `Wrong PIN — ${remaining} attempts left`
          );
        }
      }
    } catch (err) {
      if (err?.response?.status === 423 || err?.response?.data?.code === "PIN_LOCKED") {
        setFailedCount(MAX_ATTEMPTS);
        setStep("locked");
      } else {
        setError(err?.response?.data?.message || "Something went wrong. Try again.");
        setPin(["", "", "", ""]);
        setTimeout(() => pinRefs.current[0]?.focus(), 120);
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2 → 3: Request OTP ─────────────────────────────────────────
  const handleRequestOtp = async () => {
    setSendingOtp(true);
    setOtpError("");
    try {
      await axiosInstance.post("/api/pin/reset/request");
      setStep("otp");
      setTimeout(() => otpRefs.current[0]?.focus(), 120);
    } catch (err) {
      setOtpError(err?.response?.data?.message || "Failed to send code. Please try again.");
    } finally {
      setSendingOtp(false);
    }
  };

  // ── Step 3: Confirm OTP + new PIN ────────────────────────────────────
  const handleConfirmReset = async () => {
    const otpVal    = otp.join("");
    const newPinVal = newPin.join("");
    if (otpVal.length < 6)    { setOtpError("Enter the full 6-digit code."); return; }
    if (newPinVal.length < 4) { setOtpError("Enter a new 4-digit PIN."); return; }

    setLoading(true);
    setOtpError("");
    try {
      await axiosInstance.post("/api/pin/reset/confirm", { otp: otpVal, newPin: newPinVal });
      setStep("success");
      setTimeout(() => onClose(), 2800);
    } catch (err) {
      setOtpError(err?.response?.data?.message || "Incorrect code or it has expired.");
      setOtp(["", "", "", "", "", ""]);
      setTimeout(() => otpRefs.current[0]?.focus(), 120);
    } finally {
      setLoading(false);
    }
  };

  // ── Generic digit-input helpers ───────────────────────────────────────
  const digitChange = (val, i, arr, setArr, refs, nextRefs) => {
    if (!/^\d?$/.test(val)) return;
    const updated = [...arr]; updated[i] = val; setArr(updated);
    if (val && i < arr.length - 1) refs.current[i + 1]?.focus();
    else if (val && nextRefs) nextRefs.current[0]?.focus();
  };
  const digitKeyDown = (e, i, arr, setArr, refs) => {
    if (e.key === "Backspace") {
      if (arr[i]) { const u = [...arr]; u[i] = ""; setArr(u); }
      else if (i > 0) { refs.current[i - 1]?.focus(); const u = [...arr]; u[i-1] = ""; setArr(u); }
    }
  };

  const isError          = !!error;
  const attemptsRemaining = MAX_ATTEMPTS - failedCount;

  // ── Shared style for the bottom sheet ────────────────────────────────
  const stripColor =
    step === "success" ? "linear-gradient(90deg, var(--success), #4ade80)"
    : step === "locked" || step === "otp" ? "linear-gradient(90deg, #7f1d1d, var(--error))"
    : isError ? "linear-gradient(90deg, var(--error), #f87171)"
    : "linear-gradient(90deg, var(--primary), var(--primary-dark))";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          style={{
            position: "fixed", inset: 0, zIndex: 400,
            display: "flex", alignItems: "flex-end", justifyContent: "center",
            fontFamily: "var(--font-body)",
          }}
        >
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={!loading && step !== "locked" && step !== "success" ? onClose : undefined}
            style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)" }}
          />

          <motion.div
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            onClick={e => e.stopPropagation()}
            style={{
              position: "relative", zIndex: 10, width: "100%", maxWidth: 480,
              background: "var(--bg2)", borderRadius: "24px 24px 0 0",
              boxShadow: "0 -12px 48px rgba(0,0,0,0.18)",
              borderTop: "1px solid var(--border)", overflow: "hidden",
            }}
          >
            <div style={{ height: 4, background: stripColor, transition: "background 0.4s" }} />

            <div style={{ padding: "1.5rem 1.75rem 2.25rem" }}>
              <div style={{ width: 40, height: 4, background: "var(--border)", borderRadius: 4, margin: "0 auto 1.5rem" }} />

              {!loading && step !== "locked" && step !== "success" && (
                <button onClick={onClose} style={{
                  position: "absolute", top: "1.5rem", right: "1.25rem",
                  background: "var(--bg3)", border: "none", borderRadius: "50%",
                  width: 34, height: 34, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text2)",
                }}>
                  <X size={15} />
                </button>
              )}

              {/* ══════════════════════════════════════════════════════
                  STEP 1 — Enter PIN
              ══════════════════════════════════════════════════════ */}
              {step === "pin" && (
                <>
                  <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
                    <motion.div
                      animate={isError ? { x: [-6, 6, -5, 5, -3, 3, 0] } : { x: 0 }}
                      transition={{ duration: 0.4 }}
                      style={{
                        display: "inline-flex", alignItems: "center", justifyContent: "center",
                        width: 60, height: 60, borderRadius: 18, marginBottom: "0.875rem",
                        background: isError ? "var(--error-bg)" : "var(--primary-dim)",
                        border: `1.5px solid ${isError ? "#FECACA" : "var(--border2)"}`,
                        transition: "all 0.3s",
                      }}
                    >
                      {isError
                        ? <AlertCircle size={26} style={{ color: "var(--error)" }} />
                        : <ShieldCheck size={26} style={{ color: "var(--primary)" }} />
                      }
                    </motion.div>
                    <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.2rem", color: "var(--text)", margin: "0 0 0.2rem" }}>
                      {loading ? "Verifying…" : isError ? "Wrong PIN" : "Enter Transaction PIN"}
                    </h2>
                    <p style={{ color: isError ? "var(--error)" : "var(--text3)", fontSize: "0.83rem", fontWeight: isError ? 600 : 400 }}>
                      {isError ? error : "Enter your 4-digit secure PIN to confirm"}
                    </p>
                  </div>

                  {/* Attempt dots + warning — appear after first failure */}
                  <AnimatePresence>
                    {failedCount > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.6rem", marginBottom: "1.25rem" }}
                      >
                        {/* Red dot indicators */}
                        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                          {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => (
                            <div key={i} style={{
                              width: 13, height: 13, borderRadius: "50%",
                              background: i < failedCount ? "var(--error)" : "var(--border)",
                              transition: "background 0.3s",
                              boxShadow: i < failedCount ? "0 0 6px rgba(220,38,38,0.45)" : "none",
                            }} />
                          ))}
                          <span style={{ fontSize: "0.75rem", color: "var(--text3)", marginLeft: "0.25rem" }}>
                            {failedCount}/{MAX_ATTEMPTS} failed
                          </span>
                        </div>

                        {/* Colour-coded warning banner */}
                        <div style={{
                          display: "flex", alignItems: "center", gap: "0.5rem",
                          background: attemptsRemaining === 1 ? "#FEF2F2" : "#FFFBEB",
                          border: `1.5px solid ${attemptsRemaining === 1 ? "#FECACA" : "#FDE68A"}`,
                          borderRadius: 10, padding: "0.6rem 1rem", width: "100%",
                          fontSize: "0.8rem", fontWeight: 600,
                          color: attemptsRemaining === 1 ? "var(--error)" : "#92400E",
                        }}>
                          <AlertCircle size={14} style={{ flexShrink: 0 }} />
                          {attemptsRemaining === 1
                            ? "⚠️ Last attempt — your PIN will be locked after this!"
                            : `${attemptsRemaining} attempts remaining before your PIN is locked`
                          }
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* PIN digit inputs */}
                  <div style={{ display: "flex", justifyContent: "center", gap: "0.875rem", marginBottom: "1.25rem" }}>
                    {pin.map((digit, i) => (
                      <motion.div
                        key={i}
                        animate={isError ? { x: [-4, 4, -3, 3, 0] } : {}}
                        transition={{ duration: 0.35, delay: i * 0.04 }}
                      >
                        <input
                          type="password" inputMode="numeric" maxLength={1}
                          value={digit}
                          ref={el => (pinRefs.current[i] = el)}
                          onChange={e => digitChange(e.target.value, i, pin, setPin, pinRefs, null)}
                          onKeyDown={e => digitKeyDown(e, i, pin, setPin, pinRefs)}
                          disabled={loading}
                          style={{
                            width: 62, height: 68, textAlign: "center",
                            fontSize: digit ? "2rem" : "1rem", fontWeight: 900,
                            fontFamily: "var(--font-display)",
                            color: isError ? "var(--error)" : "var(--text)",
                            background: digit ? (isError ? "var(--error-bg)" : "var(--primary-dim)") : "var(--bg)",
                            border: `2px solid ${isError ? "#FECACA" : digit ? "var(--primary)" : "var(--border)"}`,
                            borderRadius: 16, outline: "none",
                            transition: "all 0.18s",
                            boxShadow: digit && !isError ? "0 0 0 4px var(--primary-dim)" : "none",
                            caretColor: "transparent",
                          }}
                        />
                      </motion.div>
                    ))}
                  </div>

                  {/* Fill progress bar */}
                  <div style={{ display: "flex", gap: "0.4rem", justifyContent: "center", marginBottom: "1.5rem" }}>
                    {[0,1,2,3].map(i => (
                      <div key={i} style={{
                        height: 3, flex: 1, maxWidth: 48, borderRadius: 2,
                        background: i < pin.filter(Boolean).length
                          ? (isError ? "var(--error)" : "var(--primary)") : "var(--border)",
                        transition: "background 0.2s",
                      }} />
                    ))}
                  </div>

                  {loading && (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.6rem", marginBottom: "1.25rem" }}>
                      <span className="spinner spinner-primary" style={{ width: 18, height: 18, borderWidth: 2 }} />
                      <span style={{ color: "var(--primary)", fontSize: "0.85rem", fontWeight: 600 }}>Verifying…</span>
                    </div>
                  )}

                  {!loading && (
                    <button onClick={onClose} className="btn btn-ghost" style={{ width: "100%", justifyContent: "center" }}>
                      Cancel
                    </button>
                  )}
                </>
              )}

              {/* ══════════════════════════════════════════════════════
                  STEP 2 — PIN Locked
              ══════════════════════════════════════════════════════ */}
              {step === "locked" && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: "center" }}>
                  <div style={{
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    width: 72, height: 72, borderRadius: 22, marginBottom: "1rem",
                    background: "var(--error-bg)", border: "2px solid #FECACA",
                  }}>
                    <Lock size={32} style={{ color: "var(--error)" }} />
                  </div>

                  <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.3rem", color: "var(--text)", margin: "0 0 0.4rem" }}>
                    PIN Locked
                  </h2>
                  <p style={{ color: "var(--text2)", fontSize: "0.875rem", lineHeight: 1.65, marginBottom: "1.25rem" }}>
                    You've entered the wrong PIN <strong>3 times</strong>. Your transaction PIN is now locked to protect your account.
                  </p>

                  {/* All 3 dots filled red */}
                  <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{
                        width: 14, height: 14, borderRadius: "50%",
                        background: "var(--error)",
                        boxShadow: "0 0 8px rgba(220,38,38,0.5)",
                      }} />
                    ))}
                  </div>

                  {/* What to do */}
                  <div style={{
                    background: "#EFF6FF", border: "1.5px solid #BFDBFE", borderRadius: 14,
                    padding: "1rem 1.1rem", textAlign: "left", marginBottom: "1.5rem",
                    display: "flex", gap: "0.75rem", alignItems: "flex-start",
                  }}>
                    <Mail size={18} style={{ color: "#2563EB", marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <p style={{ fontSize: "0.82rem", fontWeight: 700, color: "#1D4ED8", margin: "0 0 0.2rem" }}>
                        Reset via email code
                      </p>
                      <p style={{ fontSize: "0.79rem", color: "#1E40AF", lineHeight: 1.6, margin: 0 }}>
                        We'll send a 6-digit code to your registered email. Use it here to set a new PIN immediately.
                      </p>
                    </div>
                  </div>

                  {otpError && (
                    <p style={{ color: "var(--error)", fontSize: "0.82rem", fontWeight: 600, marginBottom: "1rem" }}>
                      {otpError}
                    </p>
                  )}

                  <button
                    onClick={handleRequestOtp}
                    disabled={sendingOtp}
                    className="btn btn-primary"
                    style={{ width: "100%", justifyContent: "center", marginBottom: "0.75rem", gap: "0.5rem" }}
                  >
                    {sendingOtp
                      ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Sending code…</>
                      : <><Mail size={16} /> Send Reset Code to My Email</>
                    }
                  </button>

                  <button onClick={onClose} className="btn btn-ghost" style={{ width: "100%", justifyContent: "center" }}>
                    Close
                  </button>
                </motion.div>
              )}

              {/* ══════════════════════════════════════════════════════
                  STEP 3 — Enter OTP + New PIN
              ══════════════════════════════════════════════════════ */}
              {step === "otp" && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                  <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
                    <div style={{
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                      width: 60, height: 60, borderRadius: 18, marginBottom: "0.875rem",
                      background: "#EFF6FF", border: "1.5px solid #BFDBFE",
                    }}>
                      <KeyRound size={26} style={{ color: "#2563EB" }} />
                    </div>
                    <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.2rem", color: "var(--text)", margin: "0 0 0.25rem" }}>
                      Reset Your PIN
                    </h2>
                    <p style={{ color: "var(--text3)", fontSize: "0.83rem", lineHeight: 1.55 }}>
                      Enter the 6-digit code from your email, then set a new PIN
                    </p>
                  </div>

                  {otpError && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                      style={{
                        display: "flex", alignItems: "center", gap: "0.5rem",
                        background: "var(--error-bg)", border: "1.5px solid #FECACA",
                        borderRadius: 10, padding: "0.7rem 1rem", marginBottom: "1.25rem",
                        fontSize: "0.82rem", fontWeight: 600, color: "var(--error)",
                      }}
                    >
                      <AlertCircle size={14} style={{ flexShrink: 0 }} />
                      {otpError}
                    </motion.div>
                  )}

                  {/* 6-digit OTP */}
                  <p style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text3)", marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Email verification code
                  </p>
                  <div style={{ display: "flex", justifyContent: "center", gap: "0.45rem", marginBottom: "0.5rem" }}>
                    {otp.map((digit, i) => (
                      <input
                        key={i} type="text" inputMode="numeric" maxLength={1}
                        value={digit}
                        ref={el => (otpRefs.current[i] = el)}
                        onChange={e => digitChange(e.target.value, i, otp, setOtp, otpRefs, newPinRefs)}
                        onKeyDown={e => digitKeyDown(e, i, otp, setOtp, otpRefs)}
                        disabled={loading}
                        style={{
                          width: 44, height: 50, textAlign: "center",
                          fontSize: digit ? "1.35rem" : "1rem", fontWeight: 800,
                          fontFamily: "var(--font-display)", color: "var(--text)",
                          background: digit ? "#EFF6FF" : "var(--bg)",
                          border: `2px solid ${digit ? "#93C5FD" : "var(--border)"}`,
                          borderRadius: 12, outline: "none",
                          transition: "all 0.18s", caretColor: "transparent",
                        }}
                      />
                    ))}
                  </div>

                  <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
                    <button
                      onClick={handleRequestOtp} disabled={sendingOtp}
                      style={{
                        background: "none", border: "none", cursor: "pointer",
                        color: "var(--primary)", fontSize: "0.78rem", fontWeight: 600,
                        display: "inline-flex", alignItems: "center", gap: "0.3rem",
                      }}
                    >
                      <RefreshCw size={11} /> {sendingOtp ? "Sending…" : "Resend code"}
                    </button>
                  </div>

                  {/* New 4-digit PIN */}
                  <p style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text3)", marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Your new 4-digit PIN
                  </p>
                  <div style={{ display: "flex", justifyContent: "center", gap: "0.875rem", marginBottom: "0.6rem" }}>
                    {newPin.map((digit, i) => (
                      <input
                        key={i} type="password" inputMode="numeric" maxLength={1}
                        value={digit}
                        ref={el => (newPinRefs.current[i] = el)}
                        onChange={e => digitChange(e.target.value, i, newPin, setNewPin, newPinRefs, null)}
                        onKeyDown={e => digitKeyDown(e, i, newPin, setNewPin, newPinRefs)}
                        disabled={loading}
                        style={{
                          width: 62, height: 68, textAlign: "center",
                          fontSize: digit ? "2rem" : "1rem", fontWeight: 900,
                          fontFamily: "var(--font-display)", color: "var(--text)",
                          background: digit ? "var(--primary-dim)" : "var(--bg)",
                          border: `2px solid ${digit ? "var(--primary)" : "var(--border)"}`,
                          borderRadius: 16, outline: "none",
                          transition: "all 0.18s",
                          boxShadow: digit ? "0 0 0 4px var(--primary-dim)" : "none",
                          caretColor: "transparent",
                        }}
                      />
                    ))}
                  </div>

                  <div style={{ display: "flex", gap: "0.4rem", justifyContent: "center", marginBottom: "1.5rem" }}>
                    {[0,1,2,3].map(i => (
                      <div key={i} style={{
                        height: 3, flex: 1, maxWidth: 48, borderRadius: 2,
                        background: i < newPin.filter(Boolean).length ? "var(--primary)" : "var(--border)",
                        transition: "background 0.2s",
                      }} />
                    ))}
                  </div>

                  <button
                    onClick={handleConfirmReset}
                    disabled={loading || otp.join("").length < 6 || newPin.join("").length < 4}
                    className="btn btn-primary"
                    style={{ width: "100%", justifyContent: "center", marginBottom: "0.75rem" }}
                  >
                    {loading
                      ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Resetting PIN…</>
                      : <><ShieldCheck size={16} /> Reset PIN</>
                    }
                  </button>

                  <button onClick={onClose} className="btn btn-ghost" style={{ width: "100%", justifyContent: "center" }}>
                    Cancel
                  </button>
                </motion.div>
              )}

              {/* ══════════════════════════════════════════════════════
                  STEP 4 — Success
              ══════════════════════════════════════════════════════ */}
              {step === "success" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  style={{ textAlign: "center", paddingTop: "0.5rem", paddingBottom: "1rem" }}
                >
                  <motion.div
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
                    style={{
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                      width: 72, height: 72, borderRadius: "50%", marginBottom: "1.25rem",
                      background: "var(--success-bg)", border: "2px solid #BBF7D0",
                    }}
                  >
                    <CheckCircle2 size={36} style={{ color: "var(--success)" }} />
                  </motion.div>
                  <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.3rem", color: "var(--text)", margin: "0 0 0.5rem" }}>
                    PIN Reset Successfully
                  </h2>
                  <p style={{ color: "var(--text3)", fontSize: "0.875rem", lineHeight: 1.6 }}>
                    Your new PIN is active. You can now use it to authorize transactions.
                  </p>
                </motion.div>
              )}

            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PinModal;
