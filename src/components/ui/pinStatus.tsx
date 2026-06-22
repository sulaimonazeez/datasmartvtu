import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Eye, EyeOff, Lock } from "lucide-react";

export default function SetPinModal({ onClose, onSubmit }) {
  const [step, setStep]           = useState<"set" | "confirm">("set");
  const [pin, setPin]             = useState(["", "", "", ""]);
  const [confirmPin, setConfirmPin] = useState(["", "", "", ""]);
  const [error, setError]         = useState("");
  const [showPin, setShowPin]     = useState(false);
  const [loading, setLoading]     = useState(false);
  const [success, setSuccess]     = useState(false);

  const pinRefs     = [useRef<any>(), useRef<any>(), useRef<any>(), useRef<any>()];
  const confirmRefs = [useRef<any>(), useRef<any>(), useRef<any>(), useRef<any>()];

  const activeRefs  = step === "set" ? pinRefs : confirmRefs;
  const activePin   = step === "set" ? pin : confirmPin;
  const setActive   = step === "set" ? setPin : setConfirmPin;

  useEffect(() => {
    setTimeout(() => activeRefs[0].current?.focus(), 100);
  }, [step]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    setError("");
    const next = [...activePin];
    next[index] = value;
    setActive(next);
    if (value && index < 3) activeRefs[index + 1].current?.focus();

    // Auto-advance step or submit
    if (value && index === 3) {
      const complete = [...next];
      if (step === "set") {
        setTimeout(() => {
          setStep("confirm");
          setConfirmPin(["", "", "", ""]);
        }, 120);
      } else {
        // Validate match
        const original = pin.join("");
        const entered  = complete.join("");
        if (entered === original) {
          handleSuccess(entered);
        } else {
          setError("PINs do not match. Try again.");
          setConfirmPin(["", "", "", ""]);
          setTimeout(() => confirmRefs[0].current?.focus(), 100);
        }
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !activePin[index] && index > 0) {
      activeRefs[index - 1].current?.focus();
    }
  };

  const handleSuccess = async (finalPin: string) => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 900)); // simulate API call
    setLoading(false);
    setSuccess(true);
    setTimeout(() => onSubmit(finalPin), 1200);
  };

  const filledCount = activePin.filter(v => v !== "").length;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="w-full sm:max-w-sm"
          style={{
            background: "#0f0f0f",
            borderRadius: "24px 24px 0 0",
            border: "1px solid rgba(255,255,255,0.08)",
            overflow: "hidden",
          }}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
        >
          {/* ── Handle bar ── */}
          <div style={{ display: "flex", justifyContent: "center", padding: "12px 0 0" }}>
            <div style={{ width: 40, height: 4, borderRadius: 99, background: "rgba(255,255,255,0.15)" }} />
          </div>

          {/* ── Header ── */}
          <div style={{ padding: "20px 24px 0", textAlign: "center" }}>
            {/* Icon */}
            <motion.div
              style={{
                width: 64, height: 64, borderRadius: "50%",
                background: success
                  ? "linear-gradient(135deg,#00c853,#69f0ae)"
                  : "linear-gradient(135deg,#F0A500,#FFD166)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 16px",
              }}
              animate={success ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.4 }}
            >
              {success
                ? <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                : <Lock size={26} color="#000" strokeWidth={2.5} />
              }
            </motion.div>

            {/* Step indicator */}
            {!success && (
              <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 16 }}>
                {["set", "confirm"].map((s, i) => (
                  <div key={s} style={{
                    height: 4, borderRadius: 99, transition: "all 0.3s",
                    width: step === s ? 24 : 14,
                    background: step === s ? "#F0A500" : "rgba(255,255,255,0.15)",
                  }} />
                ))}
              </div>
            )}

            <h2 style={{
              fontSize: 20, fontWeight: 800, color: "#fff",
              marginBottom: 6, letterSpacing: "-0.3px",
            }}>
              {success ? "PIN Set Successfully!" : step === "set" ? "Create Your PIN" : "Confirm Your PIN"}
            </h2>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", lineHeight: 1.6, marginBottom: 28 }}>
              {success
                ? "Your 4-digit transaction PIN is ready to use."
                : step === "set"
                ? "This PIN protects every transaction. Keep it private."
                : "Re-enter your PIN to confirm it."}
            </p>
          </div>

          {/* ── PIN Dots ── */}
          {!success && !loading && (
            <div style={{ padding: "0 24px" }}>
              <div style={{ display: "flex", justifyContent: "center", gap: 14, marginBottom: 10 }}>
                {activePin.map((digit, i) => {
                  const filled = digit !== "";
                  const isNext = i === filledCount;
                  return (
                    <motion.div
                      key={`${step}-${i}`}
                      animate={filled ? { scale: [1, 1.15, 1] } : {}}
                      transition={{ duration: 0.15 }}
                      style={{ position: "relative" }}
                    >
                      <input
                        ref={activeRefs[i]}
                        type={showPin ? "text" : "password"}
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={e => handleChange(i, e.target.value)}
                        onKeyDown={e => handleKeyDown(i, e)}
                        style={{
                          width: 56, height: 64,
                          textAlign: "center",
                          fontSize: 26, fontWeight: 900,
                          fontFamily: "monospace",
                          border: `2px solid ${
                            error ? "rgba(239,68,68,0.6)"
                            : filled ? "#F0A500"
                            : isNext ? "rgba(240,165,0,0.35)"
                            : "rgba(255,255,255,0.1)"
                          }`,
                          borderRadius: 14,
                          background: filled
                            ? "rgba(240,165,0,0.08)"
                            : "rgba(255,255,255,0.04)",
                          color: "#fff",
                          outline: "none",
                          caretColor: "#F0A500",
                          transition: "all 0.15s",
                        }}
                      />
                    </motion.div>
                  );
                })}
              </div>

              {/* Show/hide toggle */}
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
                <button
                  onClick={() => setShowPin(v => !v)}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    color: "rgba(255,255,255,0.35)", display: "flex",
                    alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600,
                    padding: "4px 8px",
                  }}
                >
                  {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
                  {showPin ? "Hide PIN" : "Show PIN"}
                </button>
              </div>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    style={{
                      textAlign: "center", fontSize: 13, fontWeight: 700,
                      color: "#ef4444", marginBottom: 16,
                      background: "rgba(239,68,68,0.08)",
                      border: "1px solid rgba(239,68,68,0.2)",
                      borderRadius: 10, padding: "10px 14px",
                    }}
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* ── Loading state ── */}
          {loading && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                style={{
                  width: 36, height: 36, borderRadius: "50%",
                  border: "3px solid rgba(240,165,0,0.2)",
                  borderTop: "3px solid #F0A500",
                  margin: "0 auto 12px",
                }}
              />
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>
                Securing your PIN...
              </p>
            </div>
          )}

          {/* ── Security note ── */}
          {!success && !loading && (
            <div style={{
              margin: "0 24px 16px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 12, padding: "10px 14px",
              display: "flex", alignItems: "flex-start", gap: 10,
            }}>
              <Shield size={14} color="rgba(255,255,255,0.3)" style={{ flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", lineHeight: 1.6, margin: 0 }}>
                Never share your PIN with anyone, including PayStar support.
                We will never ask for it.
              </p>
            </div>
          )}

          {/* ── Footer buttons ── */}
          <div style={{ padding: "0 24px 36px", display: "flex", flexDirection: "column", gap: 10 }}>
            {!success && !loading && step === "confirm" && (
              <button
                onClick={() => { setStep("set"); setPin(["","","",""]); setError(""); }}
                style={{
                  width: "100%", padding: "14px",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 14, color: "rgba(255,255,255,0.6)",
                  fontSize: 14, fontWeight: 700, cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                ← Change PIN
              </button>
            )}
            <button
              onClick={onClose}
              style={{
                width: "100%", padding: "14px",
                background: "transparent",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 14, color: "rgba(255,255,255,0.3)",
                fontSize: 14, fontWeight: 600, cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
