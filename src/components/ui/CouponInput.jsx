// src/components/ui/CouponInput.jsx
//
// Reusable across every purchase page (airtime, data, cable, electricity,
// exam). Handles entering + validating a coupon code via the read-only
// /api/coupons/preview endpoint, and reports the result back to the
// parent through onApplied/onRemoved so the parent's `finalAmount` state
// (used in the summary, buy button, POST body, and PurchaseConfirmModal)
// stays in sync.
//
// This component does NOT touch the purchase itself — it only calls the
// preview endpoint. The actual discount is re-validated and applied
// server-side again at purchase time, so there's no way to spoof a
// discount by manipulating frontend state; this is purely a UX preview.

import React, { useState } from "react";
import { Tag, X, Loader2, CheckCircle2 } from "lucide-react";
import axiosInstance from "../../api/utilities.jsx";
import { getErrorMessage } from "../../utils/getErrorMessage.js";

/**
 * @param {Object} props
 * @param {string} props.serviceType - "airtime" | "data" | "cable" | "electricity" | "exam"
 * @param {number} props.amount - the current pre-discount amount (0 disables the input)
 * @param {(result: {couponCode:string, discountApplied:number, finalAmount:number, promotionName:string}) => void} props.onApplied
 * @param {() => void} props.onRemoved
 */
const CouponInput = ({ serviceType, amount, onApplied, onRemoved }) => {
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [applied, setApplied] = useState(null);
  const [error, setError] = useState("");

  const handleApply = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;
    if (!amount || Number(amount) <= 0) {
      setError("Enter an amount first");
      return;
    }

    setChecking(true);
    setError("");
    try {
      const res = await axiosInstance.post("/api/coupons/preview", {
        couponCode: trimmed,
        serviceType,
        amount: Number(amount),
      });
      const data = res.data.data;
      const result = {
        couponCode: trimmed.toUpperCase(),
        discountApplied: data.discountApplied,
        finalAmount: data.finalAmount,
        promotionName: data.promotionName,
      };
      setApplied(result);
      onApplied(result);
    } catch (err) {
      setError(getErrorMessage(err));
      setApplied(null);
    } finally {
      setChecking(false);
    }
  };

  const handleRemove = () => {
    setApplied(null);
    setCode("");
    setError("");
    onRemoved();
  };

  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <label htmlFor="coupon-code" className="input-label">Coupon Code (optional)</label>

      {applied ? (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0.7rem 0.9rem", borderRadius: "var(--r)",
          border: "1.5px solid var(--success, #16a34a)",
          background: "rgba(22,163,74,0.08)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", minWidth: 0 }}>
            <CheckCircle2 size={16} style={{ color: "var(--success, #16a34a)", flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--text)" }}>
                {applied.couponCode} applied
              </p>
              <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>
                −₦{applied.discountApplied.toLocaleString()} · {applied.promotionName}
              </p>
            </div>
          </div>
          <button
            onClick={handleRemove}
            aria-label="Remove coupon"
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text3)", padding: 4, flexShrink: 0 }}
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <>
          <div style={{ position: "relative", display: "flex", gap: "0.5rem" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Tag size={15} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--text3)" }} />
              <input
                id="coupon-code"
                className="input"
                style={{ paddingLeft: 34, textTransform: "uppercase" }}
                placeholder="Enter code"
                value={code}
                onChange={(e) => { setCode(e.target.value); setError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleApply()}
                maxLength={20}
              />
            </div>
            <button
              onClick={handleApply}
              disabled={checking || !code.trim()}
              className="btn btn-ghost"
              style={{ flexShrink: 0, minWidth: 84, justifyContent: "center" }}
            >
              {checking ? <Loader2 size={14} className="spin" /> : "Apply"}
            </button>
          </div>
          {error && (
            <p style={{ fontSize: "0.72rem", color: "var(--error)", marginTop: 4 }}>{error}</p>
          )}
        </>
      )}
    </div>
  );
};

export default CouponInput;
