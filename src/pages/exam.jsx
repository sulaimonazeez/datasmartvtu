// src/pages/exam.jsx
import SEO from "../components/ui/seo.jsx";
import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, GraduationCap, CheckCircle2, Minus, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/ui/bottomNav.jsx";
import PinModal from "../components/ui/pinModal.jsx";
import axiosInstance from "../api/utilities.jsx";
import TransactionModal from "../components/ui/transactionResponse.jsx";
import { emitBalanceUpdate } from "../context/balanceEvents.js";
import { getErrorMessage } from "../utils/getErrorMessage.js";

// Static exam list — mirrors config/examPlans.js on the backend.
// Prices resolved server-side regardless; these are shown for display only.
const EXAMS = [
  { code: "WAEC",   label: "WAEC",   amount: 5170 },
  { code: "NECO",   label: "NECO",   amount: 2200 },
  { code: "NABTEB", label: "NABTEB", amount: 890  },
];

const MIN_QTY = 1;
const MAX_QTY = 10;

const SEO_CONFIG = {
  title: "Buy WAEC, NECO & NABTEB Result Checker PIN Online – DataSmart Nigeria",
  description: "Buy WAEC, NECO and NABTEB result checker PINs instantly on DataSmart. Get your exam PIN and serial number delivered in seconds. Trusted by students across Nigeria, available 24/7.",
  canonical: "https://datasmart.com.ng/exam",
  keywords: "buy WAEC result checker pin, NECO result checker pin online, NABTEB pin Nigeria, WAEC pin price, exam pin purchase Nigeria, DataSmart exam pin",
  schema: [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Buy WAEC, NECO, NABTEB Exam Pins – DataSmart Nigeria",
      url: "https://datasmart.com.ng/exam",
      description: "Instant WAEC, NECO and NABTEB result checker pin purchase. Delivered in seconds.",
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://datasmart.com.ng" },
          { "@type": "ListItem", position: 2, name: "Exam Pins", item: "https://datasmart.com.ng/exam" },
        ],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Exam Result Checker Pin Purchase Nigeria",
      provider: { "@type": "Organization", name: "DataSmart", url: "https://datasmart.com.ng" },
      serviceType: "Exam Pin Purchase",
      areaServed: { "@type": "Country", name: "Nigeria" },
      description: "Buy WAEC, NECO and NABTEB result checker pins instantly.",
    },
  ],
};

const Exam = () => {
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [exam, setExam] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // One idempotency key per purchase attempt
  const idempotencyKeyRef = useRef(null);
  const getIdempotencyKey = () => {
    if (!idempotencyKeyRef.current) idempotencyKeyRef.current = crypto.randomUUID();
    return idempotencyKeyRef.current;
  };
  const resetIdempotencyKey = () => { idempotencyKeyRef.current = null; };

  useEffect(() => { resetIdempotencyKey(); }, [exam, quantity]);

  const selectedExam = EXAMS.find(e => e.code === exam);
  const totalAmount = selectedExam ? selectedExam.amount * quantity : 0;

  const adjustQuantity = (delta) => {
    setQuantity(q => Math.min(MAX_QTY, Math.max(MIN_QTY, q + delta)));
  };

  const handleExamSelect = (code) => {
    setExam(code);
    setQuantity(1);
  };

  const startPurchase = () => {
    if (!exam) { alert("Please select an exam type"); return; }
    if (quantity < MIN_QTY || quantity > MAX_QTY) { alert(`Quantity must be between ${MIN_QTY} and ${MAX_QTY}`); return; }
    setPinOpen(true);
  };

  const handleBuyExamPins = async (pinToken) => {
    setLoading(true);
    setSuccess(false);
    if (!exam || !quantity) {
      alert("Please fill all fields");
      setLoading(false);
      return;
    }
    const payload = { exam, quantity, pinToken };
    try {
      const response = await axiosInstance.post("/api/exam/pay", payload, {
        headers: { "Idempotency-Key": getIdempotencyKey() },
      });
      const data = response.data?.data || {};
      // Provider returns an array of { pin, serialNo } under raw.data.pins
      const pins = data.raw?.data?.pins || [];
      setTransaction({
        status: response.status,
        message: response.data?.message || "Purchase successful",
        reference: data.reference,
        amount: data.amount,
        pins,
      });
      setModalOpen(true);
      emitBalanceUpdate(response.data?.data?.newBalance);
      if (response.status === 200 || response.status === 201) {
        setSuccess(true);
        resetIdempotencyKey();
      }
    } catch (err) {
      console.error("Exam pin purchase error:", err);
      setTransaction({
        status: err.response?.status || 500,
        message: getErrorMessage(err),
      });
      setModalOpen(true);
      emitBalanceUpdate(err.response?.data?.data?.newBalance);
    } finally {
      setLoading(false);
      setTimeout(() => setSuccess(false), 2500);
    }
  };

  const retryPurchase = () => setPinOpen(true);

  const verifyPinAndPurchase = async (enteredPin) => {
    try {
      const response = await axiosInstance.post("/api/verify/pin", { pin: enteredPin });
      if (response.status === 200) {
        if (!response.data.valid) return false;
        await handleBuyExamPins(response.data.pinToken);
        return true;
      }
      return false;
    } catch (error) {
      console.error("PIN verify error:", error);
      alert(error.response?.data?.message || error.message || "PIN verification failed.");
      return false;
    }
  };

  return (
    <>
      <SEO {...SEO_CONFIG} />

      <div style={{ minHeight: "100vh", background: "var(--bg)", paddingBottom: 80 }}>

        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>Exam Pins</p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>WAEC • NECO • NABTEB</p>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem" }}>

          {/* Exam Selection */}
          <div style={{ marginBottom: "1.5rem" }}>
            <p className="input-label">Select Exam</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.6rem" }}>
              {EXAMS.map(e => {
                const isSelected = exam === e.code;
                return (
                  <button
                    key={e.code}
                    onClick={() => handleExamSelect(e.code)}
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                      gap: "0.4rem", padding: "0.85rem 0.5rem",
                      background: isSelected ? "var(--primary-dim)" : "var(--bg2)",
                      border: isSelected ? "2px solid var(--primary)" : "1.5px solid var(--border)",
                      borderRadius: "var(--r)", cursor: "pointer", transition: "all 0.2s",
                      position: "relative",
                    }}
                  >
                    {isSelected && (
                      <CheckCircle2 size={14} style={{ position: "absolute", top: 6, right: 6, color: "var(--primary-dark)" }} />
                    )}
                    <GraduationCap size={22} style={{ color: isSelected ? "var(--primary-dark)" : "var(--text3)" }} />
                    <span style={{ fontSize: "0.78rem", fontWeight: 700, color: isSelected ? "var(--primary-dark)" : "var(--text2)" }}>
                      {e.label}
                    </span>
                    <span style={{ fontSize: "0.68rem", color: "var(--text3)" }}>
                      ₦{e.amount.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Stepper */}
          {exam && (
            <div style={{ marginBottom: "1.5rem" }}>
              <p className="input-label">Quantity</p>
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                background: "var(--bg2)", border: "1.5px solid var(--border)",
                borderRadius: "var(--r)", padding: "0.6rem 0.85rem",
              }}>
                <button
                  onClick={() => adjustQuantity(-1)}
                  disabled={quantity <= MIN_QTY}
                  style={{
                    width: 32, height: 32, borderRadius: "50%", border: "1.5px solid var(--border)",
                    background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: quantity <= MIN_QTY ? "not-allowed" : "pointer", opacity: quantity <= MIN_QTY ? 0.4 : 1,
                  }}
                >
                  <Minus size={14} />
                </button>
                <span style={{ fontWeight: 800, fontSize: "1.1rem", fontFamily: "var(--font-display)", color: "var(--text)" }}>
                  {quantity}
                </span>
                <button
                  onClick={() => adjustQuantity(1)}
                  disabled={quantity >= MAX_QTY}
                  style={{
                    width: 32, height: 32, borderRadius: "50%", border: "1.5px solid var(--border)",
                    background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: quantity >= MAX_QTY ? "not-allowed" : "pointer", opacity: quantity >= MAX_QTY ? 0.4 : 1,
                  }}
                >
                  <Plus size={14} />
                </button>
              </div>
              <p style={{ fontSize: "0.7rem", color: "var(--text3)", marginTop: "0.35rem" }}>
                Max {MAX_QTY} pins per purchase
              </p>
            </div>
          )}

          {/* Total Summary */}
          {exam && (
            <div style={{
              background: "var(--primary-dim)", border: "1px solid var(--border2)",
              borderRadius: "var(--r)", padding: "0.75rem 1rem", marginBottom: "1.5rem",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div>
                <p style={{ fontWeight: 700, color: "var(--primary-dark)", fontSize: "0.88rem" }}>{selectedExam.label}</p>
                <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>{quantity} × ₦{selectedExam.amount.toLocaleString()}</p>
              </div>
              <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, color: "var(--primary-dark)", fontSize: "1.1rem" }}>
                ₦{totalAmount.toLocaleString()}
              </p>
            </div>
          )}

          {/* Buy Button */}
          <button
            onClick={startPurchase}
            disabled={loading || !exam}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", justifyContent: "center", opacity: (!exam || loading) ? 0.5 : 1 }}
          >
            {loading ? (
              <><span className="spinner" /> Processing...</>
            ) : exam ? (
              `Buy — ₦${totalAmount.toLocaleString()}`
            ) : (
              "Buy Exam Pin"
            )}
          </button>
        </div>

        <TransactionModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          transaction={transaction}
          onRetry={retryPurchase}
        />
        <PinModal
          open={pinOpen}
          onClose={() => setPinOpen(false)}
          onSubmit={verifyPinAndPurchase}
        />
        <BottomNav />
      </div>
    </>
  );
};

export default Exam;