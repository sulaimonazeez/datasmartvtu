import SEO from "../components/ui/seo.jsx";
import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, Tv, CheckCircle2, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/ui/bottomNav.jsx";
import PinModal from "../components/ui/pinModal.jsx";
import axiosInstance from "../api/utilities.jsx";
import NameModal from "../components/ui/modal.jsx";
import TransactionModal from "../components/ui/transactionResponse.jsx";
import { emitBalanceUpdate } from "../context/balanceEvents.js";
import { getErrorMessage } from "../utils/getErrorMessage.js";

const PROVIDERS = [
  { id: "DSTV",      label: "DSTV",      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/DStv-logo.svg/1200px-DStv-logo.svg.png" },
  { id: "GOTV",      label: "GOtv",      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Gotv_logo.svg/1200px-Gotv_logo.svg.png" },
  { id: "STARTIMES", label: "StarTimes", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/StarTimes_logo.svg/1200px-StarTimes_logo.svg.png" },
];

const SEO_CONFIG = {
  title: "Pay DSTV, GOtv & Startimes Subscription Online Instantly – DataSmart Nigeria",
  description: "Renew your DSTV, GOtv and Startimes subscription instantly on DataSmart. All bouquets — Compact, Compact Plus, Premium, Family. Instant activation, no queues, no extra charges. Available 24/7 for all Nigerian subscribers.",
  canonical: "https://datasmart.com.ng/cable",
  keywords: "pay DSTV online Nigeria, DSTV subscription renewal Nigeria, GOtv payment online, Startimes subscription Nigeria, DSTV Compact price, GOtv Jolli payment, cable TV payment Nigeria, DSTV renewal instant, pay GOTV online Nigeria 2025, DataSmart cable TV",
  schema: [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Pay DSTV, GOtv, Startimes Online – DataSmart Nigeria",
      url: "https://datasmart.com.ng/cable",
      description: "Instant DSTV, GOtv and Startimes subscription renewal. All bouquets. No extra charges. 24/7.",
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://datasmart.com.ng" },
          { "@type": "ListItem", position: 2, name: "Cable TV", item: "https://datasmart.com.ng/cable" },
        ],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "DSTV GOtv Startimes Payment Nigeria",
      provider: { "@type": "Organization", name: "DataSmart", url: "https://datasmart.com.ng" },
      serviceType: "Cable TV Subscription Payment",
      areaServed: { "@type": "Country", name: "Nigeria" },
      description: "Pay DSTV, GOtv and Startimes subscriptions instantly. All bouquets available. 24/7.",
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Cable TV Subscriptions",
        itemListElement: [
          { "@type": "Offer", name: "DSTV Compact", description: "DSTV Compact monthly subscription", priceCurrency: "NGN" },
          { "@type": "Offer", name: "GOtv Jolli", description: "GOtv Jolli monthly subscription", priceCurrency: "NGN" },
          { "@type": "Offer", name: "Startimes Nova", description: "Startimes Nova monthly subscription", priceCurrency: "NGN" },
        ],
      },
    },
  ],
};

const Cable = () => {
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [cable, setCable] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [plan, setPlan] = useState("");
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loader, setLoader] = useState(true);
  const [plansError, setPlansError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [verify, setVerify] = useState(false);
  const [userName, setUserName] = useState("");
  const [openModal, setModal] = useState(false);
  const [nameVerify, setNameVerify] = useState(true);
  const [search, setSearch] = useState("");

  // One idempotency key per purchase attempt
  const idempotencyKeyRef = useRef(null);
  const getIdempotencyKey = () => {
    if (!idempotencyKeyRef.current) idempotencyKeyRef.current = crypto.randomUUID();
    return idempotencyKeyRef.current;
  };
  const resetIdempotencyKey = () => { idempotencyKeyRef.current = null; };

  // Reset idempotency key and plan when provider/card changes
  useEffect(() => { resetIdempotencyKey(); }, [cable, plan, cardNumber]);

  // Fetch plans on mount
  useEffect(() => {
    const fetchPlans = async () => {
      setLoader(true);
      setPlansError(null);
      try {
        const res = await axiosInstance.get("/api/cable/plans");
        const raw = res.data?.data;
        if (!Array.isArray(raw)) {
          console.error("Unexpected plans response shape:", res.data);
          setPlansError("Could not load plans. Unexpected server response.");
          return;
        }
        const cleaned = raw.filter(item => item.cablePlan && item.cable && item.amount);
        setPlans(cleaned);
      } catch (err) {
        console.error("Plans fetch failed:", err);
        setPlansError(err.response?.data?.message || err.message || "Failed to load cable plans.");
      } finally {
        setLoader(false);
      }
    };
    fetchPlans();
  }, []);

  // Open PIN modal after name verification is confirmed
  useEffect(() => {
    if (verify) {
      setPinOpen(true);
      setVerify(false);
    }
  }, [verify]);

  const filteredPlans = plans
    .filter(p => p.cable === cable)
    .filter(p => search ? p.cablePlan.toLowerCase().includes(search.toLowerCase()) : true);

  const verifyUserName = async () => {
    setNameVerify(true);
    setUserName("");
    try {
      const response = await axiosInstance.post("/api/verify/cable", {
        cardNumber,
        serviceID,
        provider: cable,
      });
      if (response.status === 200 || response.status === 201) {
        setUserName(response.data.customerName || "Customer");
        setNameVerify(false);
      } else {
        setUserName("");
        setNameVerify(false);
      }
    } catch (error) {
      console.error("Name verify error:", error);
      setUserName("");
      setNameVerify(false);
      alert(error.response?.data?.message || error.message || "Could not verify card number.");
    }
  };

  // serviceID comes from selected plan
  const serviceID = plan?.serviceID || "";

  const verifyName = () => {
    const trimmed = cardNumber.trim();
    if (!cable) { alert("Please select a cable provider"); return; }
    if (!plan) { alert("Please select a plan"); return; }
    if (!trimmed) { alert("Please enter your smart card number"); return; }
    if (!/^[0-9]+$/.test(trimmed)) { alert("Card number must contain only digits"); return; }
    if (trimmed.length < 10) { alert("Card number must be at least 10 digits"); return; }
    setModal(true);
    verifyUserName();
  };

  const handleBuyCable = async (pinToken) => {
    setLoading(true);
    setSuccess(false);
    if (!cable || !cardNumber || !plan || !serviceID) {
      alert("Please fill all fields");
      setLoading(false);
      return;
    }
    const payload = {
      cable,
      cardNumber,
      serviceID: plan.serviceID,
      amount: plan.amount,
      pinToken,
    };
    try {
      const response = await axiosInstance.post("/api/cable/subscribe", payload, {
        headers: { "Idempotency-Key": getIdempotencyKey() },
      });
      setTransaction({
        status: response.status,
        message: response.data?.message || "Subscription successful",
        reference: response.data?.data?.reference,
        amount: response.data?.data?.amount,
      });
      setModalOpen(true);
      emitBalanceUpdate(response.data?.data?.newBalance);
      if (response.status === 200 || response.status === 201) {
        setSuccess(true);
        resetIdempotencyKey();
      }
    } catch (err) {
      console.error("Cable subscribe error:", err);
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
        await handleBuyCable(response.data.pinToken);
        return true;
      }
      return false;
    } catch (error) {
      console.error("PIN verify error:", error);
      alert(error.response?.data?.message || error.message || "PIN verification failed.");
      return false;
    }
  };

  const handleProviderSelect = (providerId) => {
    setCable(providerId);
    setPlan("");
    setSearch("");
    setUserName("");
    setNameVerify(true);
  };

  // ── Spinner (loading plans) ──────────────────────────────────────────────
  if (loader) {
    return (
      <>
        <SEO {...SEO_CONFIG} />
        <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 36, height: 36, border: "3px solid var(--primary-dim)", borderTopColor: "var(--primary)", borderRadius: "50%", animation: "_cspin 0.7s linear infinite" }} />
          <style>{`@keyframes _cspin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </>
    );
  }

  // ── Plans fetch error ────────────────────────────────────────────────────
  if (plansError) {
    return (
      <>
        <SEO {...SEO_CONFIG} />
        <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem", gap: "1rem" }}>
          <Tv size={40} style={{ opacity: 0.3 }} />
          <p style={{ color: "var(--text2)", textAlign: "center", fontSize: "0.9rem" }}>{plansError}</p>
          <button
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </>
    );
  }

  // ── Main page ────────────────────────────────────────────────────────────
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
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>Cable TV</p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>DSTV • GOtv • StarTimes</p>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem" }}>

          {/* Provider Selection */}
          <div style={{ marginBottom: "1.5rem" }}>
            <p className="input-label">Select Provider</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.6rem" }}>
              {PROVIDERS.map(p => (
                <button
                  key={p.id}
                  onClick={() => handleProviderSelect(p.id)}
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                    gap: "0.4rem", padding: "0.85rem 0.5rem",
                    background: cable === p.id ? "var(--primary-dim)" : "var(--bg2)",
                    border: cable === p.id ? "2px solid var(--primary)" : "1.5px solid var(--border)",
                    borderRadius: "var(--r)", cursor: "pointer", transition: "all 0.2s",
                    position: "relative", overflow: "hidden",
                  }}
                >
                  {cable === p.id && (
                    <CheckCircle2 size={14} style={{ position: "absolute", top: 6, right: 6, color: "var(--primary-dark)" }} />
                  )}
                  <img src={p.logo} alt={p.label} style={{ width: 40, height: 28, objectFit: "contain" }} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: cable === p.id ? "var(--primary-dark)" : "var(--text2)" }}>
                    {p.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Card Number */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label className="input-label">Smart Card / IUC Number</label>
            <input
              className="input"
              type="tel"
              inputMode="numeric"
              placeholder="Enter your decoder card number"
              value={cardNumber}
              onChange={(e) => {
                // Allow only digits
                const val = e.target.value.replace(/\D/g, "");
                setCardNumber(val);
              }}
            />
          </div>

          {/* Plan List */}
          {cable && (
            <>
              {filteredPlans.length > 0 ? (
                <div style={{ marginBottom: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                    <p className="input-label" style={{ margin: 0 }}>Select Plan</p>
                    <div style={{ position: "relative" }}>
                      <Search size={13} style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", color: "var(--text3)" }} />
                      <input
                        placeholder="Search..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{
                          paddingLeft: 26, paddingRight: 8, paddingTop: 6, paddingBottom: 6,
                          fontSize: "0.75rem", border: "1.5px solid var(--border)",
                          borderRadius: "var(--r-sm)", background: "var(--bg)",
                          color: "var(--text)", outline: "none", width: 110,
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "0.6rem", maxHeight: 300, overflowY: "auto", paddingRight: 2 }}>
                    {filteredPlans.map((item, i) => {
                      const isSelected = plan && plan.cablePlan === item.cablePlan && plan.amount === item.amount;
                      return (
                        <div
                          key={i}
                          onClick={() => setPlan(item)}
                          style={{
                            padding: "0.85rem 0.75rem",
                            background: isSelected ? "var(--primary-dim)" : "var(--bg2)",
                            border: isSelected ? "2px solid var(--primary)" : "1.5px solid var(--border)",
                            borderRadius: "var(--r)", cursor: "pointer",
                            transition: "all 0.18s", textAlign: "center",
                          }}
                        >
                          <div style={{ fontWeight: 800, fontSize: "0.85rem", color: isSelected ? "var(--primary-dark)" : "var(--text)", marginBottom: "0.2rem" }}>
                            {item.cablePlan}
                          </div>
                          <div style={{ fontWeight: 700, fontSize: "1rem", color: isSelected ? "var(--primary-dark)" : "var(--text)", fontFamily: "var(--font-display)" }}>
                            ₦{Number(item.amount).toLocaleString()}
                          </div>
                          {isSelected && (
                            <CheckCircle2 size={14} style={{ color: "var(--primary-dark)", margin: "0.3rem auto 0", display: "block" }} />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Search returned nothing */}
                  {search && filteredPlans.length === 0 && (
                    <div style={{ textAlign: "center", padding: "1rem", color: "var(--text3)", fontSize: "0.82rem" }}>
                      No plans match "{search}"
                    </div>
                  )}

                  {/* Selected plan summary */}
                  {plan && (
                    <div style={{
                      background: "var(--primary-dim)", border: "1px solid var(--border2)",
                      borderRadius: "var(--r)", padding: "0.75rem 1rem", marginTop: "0.75rem",
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                    }}>
                      <div>
                        <p style={{ fontWeight: 700, color: "var(--primary-dark)", fontSize: "0.88rem" }}>{plan.cablePlan}</p>
                        <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>{cable}</p>
                      </div>
                      <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, color: "var(--primary-dark)", fontSize: "1.1rem" }}>
                        ₦{Number(plan.amount).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "1.5rem", color: "var(--text3)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
                  <Tv size={32} style={{ opacity: 0.3, margin: "0 auto 0.5rem", display: "block" }} />
                  No plans found for {cable}
                </div>
              )}
            </>
          )}

          {/* Subscribe Button */}
          <button
            onClick={verifyName}
            disabled={loading || !cable || !cardNumber || !plan}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", justifyContent: "center", opacity: (!cable || !cardNumber || !plan) ? 0.5 : 1 }}
          >
            {loading ? (
              <><span className="spinner" /> Processing...</>
            ) : plan ? (
              `Subscribe — ₦${Number(plan.amount).toLocaleString()}`
            ) : (
              "Subscribe"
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

export default Cable;
