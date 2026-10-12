// src/pages/electricity.jsx
import SEO from "../components/ui/seo.jsx";
import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, Zap, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/ui/bottomNav.jsx";
import PinModal from "../components/ui/pinModal.jsx";
import axiosInstance from "../api/utilities.jsx";
import NameModal from "../components/ui/modal.jsx";
import TransactionModal from "../components/ui/transactionResponse.jsx";
import { emitBalanceUpdate } from "../context/balanceEvents.js";
import { getErrorMessage } from "../utils/getErrorMessage.js";

// Static disco list — mirrors config/electricityDiscos.js on the backend.
// These serviceIDs rarely change; update both sides together if Inlomax
// renumbers a disco.
const DISCOS = [
  { code: "IKEDC",  label: "Ikeja Electricity (IKEDC)" },
  { code: "EKEDC",  label: "Eko Electricity (EKEDC)" },
  { code: "KEDCO",  label: "Kano Electricity (KEDCO)" },
  { code: "PHED",   label: "Port Harcourt Electricity (PHED)" },
  { code: "JED",    label: "Jos Electricity (JED)" },
  { code: "IBEDC",  label: "Ibadan Electricity (IBEDC)" },
  { code: "KAEDCO", label: "Kaduna Electricity (KAEDCO)" },
  { code: "AEDC",   label: "Abuja Electricity (AEDC)" },
  { code: "EEDC",   label: "Enugu Electricity (EEDC)" },
  { code: "BEDC",   label: "Benin Electricity (BEDC)" },
  { code: "YEDC",   label: "Yola Electricity (YEDC)" },
  { code: "APLEMD", label: "Aba Power Electricity (APLEMD)" },
];

const MIN_AMOUNT = 500;
const MAX_AMOUNT = 100000;

const SEO_CONFIG = {
  title: "Pay Electricity Bill Online Instantly – DataSmart Nigeria",
  description: "Pay your prepaid or postpaid electricity bill instantly on DataSmart. IKEDC, EKEDC, PHED, AEDC, IBEDC and all major Nigerian discos supported. Instant token delivery, 24/7.",
  canonical: "https://datasmart.com.ng/electricity",
  keywords: "pay electricity bill online Nigeria, IKEDC payment, EKEDC payment, PHED prepaid token, AEDC bill payment, buy electricity token online, DataSmart electricity",
  schema: [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Pay Electricity Bill Online – DataSmart Nigeria",
      url: "https://datasmart.com.ng/electricity",
      description: "Instant prepaid and postpaid electricity bill payment for all major Nigerian discos.",
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://datasmart.com.ng" },
          { "@type": "ListItem", position: 2, name: "Electricity", item: "https://datasmart.com.ng/electricity" },
        ],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Electricity Bill Payment Nigeria",
      provider: { "@type": "Organization", name: "DataSmart", url: "https://datasmart.com.ng" },
      serviceType: "Electricity Bill Payment",
      areaServed: { "@type": "Country", name: "Nigeria" },
      description: "Pay prepaid or postpaid electricity bills instantly across all major Nigerian discos.",
    },
  ],
};

const Electricity = () => {
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [disco, setDisco] = useState("");
  const [meterNum, setMeterNum] = useState("");
  const [meterType, setMeterType] = useState(1); // 1 = prepaid, 2 = postpaid
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [verify, setVerify] = useState(false);
  const [userName, setUserName] = useState("");
  const [openModal, setModal] = useState(false);
  const [nameVerify, setNameVerify] = useState(true);

  // One idempotency key per purchase attempt
  const idempotencyKeyRef = useRef(null);
  const getIdempotencyKey = () => {
    if (!idempotencyKeyRef.current) idempotencyKeyRef.current = crypto.randomUUID();
    return idempotencyKeyRef.current;
  };
  const resetIdempotencyKey = () => { idempotencyKeyRef.current = null; };

  // Reset idempotency key when the core purchase details change
  useEffect(() => { resetIdempotencyKey(); }, [disco, meterNum, meterType, amount]);

  // Open PIN modal after name verification is confirmed
  useEffect(() => {
    if (verify) {
      setPinOpen(true);
      setVerify(false);
    }
  }, [verify]);

  const verifyUserName = async () => {
    setNameVerify(true);
    setUserName("");
    try {
      const response = await axiosInstance.post("/api/electricity/verify", {
        disco,
        meterNum,
        meterType,
      });
      if (response.status === 200 || response.status === 201) {
        setUserName(response.data.customerName || "Customer");
        setNameVerify(false);
      } else {
        setUserName("");
        setNameVerify(false);
      }
    } catch (error) {
      console.error("Meter verify error:", error);
      setUserName("");
      setNameVerify(false);
      alert(error.response?.data?.message || error.message || "Could not verify meter number.");
    }
  };

  const verifyName = () => {
    const trimmedMeter = meterNum.trim();
    const numericAmount = Number(amount);

    if (!disco) { alert("Please select your electricity disco"); return; }
    if (!trimmedMeter) { alert("Please enter your meter number"); return; }
    if (!/^[0-9]+$/.test(trimmedMeter)) { alert("Meter number must contain only digits"); return; }
    if (trimmedMeter.length < 10) { alert("Meter number must be at least 10 digits"); return; }
    if (!amount || !Number.isFinite(numericAmount)) { alert("Please enter an amount"); return; }
    if (numericAmount < MIN_AMOUNT || numericAmount > MAX_AMOUNT) {
      alert(`Amount must be between ₦${MIN_AMOUNT.toLocaleString()} and ₦${MAX_AMOUNT.toLocaleString()}`);
      return;
    }

    setModal(true);
    verifyUserName();
  };

  const handleBuyElectricity = async (pinToken) => {
    setLoading(true);
    setSuccess(false);
    const numericAmount = Number(amount);
    if (!disco || !meterNum || !numericAmount) {
      alert("Please fill all fields");
      setLoading(false);
      return;
    }
    const payload = {
      disco,
      meterNum,
      meterType,
      amount: numericAmount,
      pinToken,
    };
    try {
      const response = await axiosInstance.post("/api/electricity/pay", payload, {
        headers: { "Idempotency-Key": getIdempotencyKey() },
      });
      const data = response.data?.data || {};
      setTransaction({
        status: response.status,
        message: response.data?.message || "Payment successful",
        reference: data.reference,
        amount: data.amount,
        // Electricity purchases return a token — the actual value the
        // customer punches into their meter. Worth surfacing distinctly
        // in TransactionModal if it supports extra fields; otherwise it's
        // still emailed via the receipt service on the backend.
        token: data.raw?.data?.token,
      });
      setModalOpen(true);
      emitBalanceUpdate(response.data?.data?.newBalance);
      if (response.status === 200 || response.status === 201) {
        setSuccess(true);
        resetIdempotencyKey();
      }
    } catch (err) {
      console.error("Electricity payment error:", err);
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

  // Re-open PIN modal for a fresh token on retry
  const retryPurchase = () => setPinOpen(true);

  const verifyPinAndPurchase = async (enteredPin) => {
    try {
      const response = await axiosInstance.post("/api/verify/pin", { pin: enteredPin });
      if (response.status === 200) {
        if (!response.data.valid) return false;
        await handleBuyElectricity(response.data.pinToken);
        return true;
      }
      return false;
    } catch (error) {
      console.error("PIN verify error:", error);
      alert(error.response?.data?.message || error.message || "PIN verification failed.");
      return false;
    }
  };

  const handleDiscoSelect = (code) => {
    setDisco(code);
    setUserName("");
    setNameVerify(true);
  };

  const canSubmit = disco && meterNum && amount && !loading;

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
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>Electricity</p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>Prepaid &amp; Postpaid • All Discos</p>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem" }}>

          {/* Disco Selection */}
          <div style={{ marginBottom: "1.5rem" }}>
            <p className="input-label">Select Disco</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "0.6rem" }}>
              {DISCOS.map(d => {
                const isSelected = disco === d.code;
                return (
                  <button
                    key={d.code}
                    onClick={() => handleDiscoSelect(d.code)}
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "0.75rem 0.85rem",
                      background: isSelected ? "var(--primary-dim)" : "var(--bg2)",
                      border: isSelected ? "2px solid var(--primary)" : "1.5px solid var(--border)",
                      borderRadius: "var(--r)", cursor: "pointer", transition: "all 0.2s",
                      textAlign: "left",
                    }}
                  >
                    <span style={{ fontSize: "0.78rem", fontWeight: 700, color: isSelected ? "var(--primary-dark)" : "var(--text2)" }}>
                      {d.code}
                    </span>
                    {isSelected && <CheckCircle2 size={14} style={{ color: "var(--primary-dark)" }} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Meter Type Toggle */}
          <div style={{ marginBottom: "1.25rem" }}>
            <p className="input-label">Meter Type</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
              {[{ id: 1, label: "Prepaid" }, { id: 2, label: "Postpaid" }].map(t => {
                const isSelected = meterType === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => { setMeterType(t.id); setUserName(""); setNameVerify(true); }}
                    style={{
                      padding: "0.7rem", textAlign: "center",
                      background: isSelected ? "var(--primary-dim)" : "var(--bg2)",
                      border: isSelected ? "2px solid var(--primary)" : "1.5px solid var(--border)",
                      borderRadius: "var(--r)", cursor: "pointer", transition: "all 0.2s",
                      fontWeight: 700, fontSize: "0.82rem",
                      color: isSelected ? "var(--primary-dark)" : "var(--text2)",
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Meter Number */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label className="input-label">Meter Number</label>
            <input
              className="input"
              type="tel"
              inputMode="numeric"
              placeholder="Enter your meter number"
              value={meterNum}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setMeterNum(val);
              }}
            />
          </div>

          {/* Amount */}
          <div style={{ marginBottom: "1.5rem" }}>
            <label className="input-label">Amount</label>
            <input
              className="input"
              type="tel"
              inputMode="numeric"
              placeholder={`Min ₦${MIN_AMOUNT.toLocaleString()}`}
              value={amount}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setAmount(val);
              }}
            />
            <p style={{ fontSize: "0.7rem", color: "var(--text3)", marginTop: "0.35rem" }}>
              Min ₦{MIN_AMOUNT.toLocaleString()} — Max ₦{MAX_AMOUNT.toLocaleString()}
            </p>
          </div>

          {/* Pay Button */}
          <button
            onClick={verifyName}
            disabled={!canSubmit}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", justifyContent: "center", opacity: !canSubmit ? 0.5 : 1 }}
          >
            {loading ? (
              <><span className="spinner" /> Processing...</>
            ) : amount ? (
              `Pay — ₦${Number(amount).toLocaleString()}`
            ) : (
              "Pay Electricity Bill"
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
        {openModal && (
          <NameModal
            open={openModal}
            nameVerify={nameVerify}
            onClose={() => setModal(false)}
            name={userName}
            onConfirm={() => { setModal(false); setVerify(true); }}
          />
        )}
        <BottomNav />
      </div>
    </>
  );
};

export default Electricity;