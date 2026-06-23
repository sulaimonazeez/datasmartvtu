import SEO from "../components/ui/seo.jsx";
import React, { useState, useRef } from "react";
import { ArrowLeft, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/utilities.jsx";
import PinModal from "../components/ui/pinModal.jsx";
import TransactionModal from "../components/ui/transactionResponse.jsx";
import { BottomNav } from "../components/dashboard/BottomNav.jsx";
import { emitBalanceUpdate } from "../context/balanceEvents.js";
import { getErrorMessage } from "../utils/getErrorMessage.js";
import { useToast } from "../context/ToastContext.jsx";

const NETWORKS = [
  { id: "mtn",     label: "MTN",     logo: "https://ella.ng/assets/images/icons/mtn.png" },
  { id: "airtel",  label: "Airtel",  logo: "https://ella.ng/assets/images/icons/airtel.png" },
  { id: "glo",     label: "Glo",     logo: "https://ella.ng/assets/images/icons/glo.png" },
  { id: "mobile9", label: "9mobile", logo: "https://ella.ng/assets/images/icons/9mobile.png" },
];

const QUICK_AMOUNTS = [100, 200, 500, 1000, 2000, 5000];

const Airtime = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [network, setNetwork]         = useState("");
  const [phone, setPhone]             = useState("");
  const [amount, setAmount]           = useState("");
  const [loading, setLoading]         = useState(false);
  const [pinOpen, setPinOpen]         = useState(false);
  const [transaction, setTransaction] = useState(null);
  const [modalOpen, setModalOpen]     = useState(false);

  const idempotencyKeyRef = useRef(null);
  const getIdempotencyKey = () => {
    if (!idempotencyKeyRef.current) idempotencyKeyRef.current = crypto.randomUUID();
    return idempotencyKeyRef.current;
  };
  const resetIdempotencyKey = () => { idempotencyKeyRef.current = null; };

  const canProceed = network && phone.length >= 10 && Number(amount) >= 50;

  React.useEffect(() => { resetIdempotencyKey(); }, [network, phone, amount]);

  const handleBuy = async (pinToken) => {
    setLoading(true);
    try {
      const res = await axiosInstance.post(
        "/api/airtime/purchase",
        { network, phoneNumber: phone, amount: Number(amount), pinToken },
        { headers: { "Idempotency-Key": getIdempotencyKey() } }
      );
      setTransaction({
        status:    res.status,
        message:   res.data?.message || "Airtime purchased!",
        reference: res.data?.data?.reference,
        amount:    res.data?.data?.amount,
      });
      setModalOpen(true);
      emitBalanceUpdate(res.data?.data?.newBalance);
      if (res.status === 200) resetIdempotencyKey();
    } catch (err) {
      setTransaction({ status: err.response?.status || 500, message: getErrorMessage(err) });
      setModalOpen(true);
      emitBalanceUpdate(err.response?.data?.data?.newBalance);
    } finally { setLoading(false); }
  };

  const retryPurchase = () => setPinOpen(true);

  const verifyPin = async (pin) => {
    try {
      const res = await axiosInstance.post("/api/verify/pin", { pin });
      if (res.status === 200 && res.data.valid) {
        await handleBuy(res.data.pinToken);
        setPinOpen(false);
        return true;
      }
      // Wrong PIN — show inline error in PinModal (return false triggers its error state)
      toast.error("Incorrect PIN", "Please check your PIN and try again.");
      return false;
    } catch (err) {
      toast.error("PIN verification failed", getErrorMessage(err));
      return false;
    }
  };

  return (
    <>
      <SEO
        title="Buy Airtime Online Nigeria | MTN, Airtel, Glo, 9mobile Instant Top-Up – PayStar"
        description="Top up MTN, Airtel, Glo and 9mobile airtime instantly. Nigeria's cheapest airtime — buy ₦100 to ₦50,000 in seconds. Available 24/7."
        canonical="https://paystar.com.ng/airtime"
        keywords="buy airtime online Nigeria, instant airtime top-up Nigeria, MTN airtime online, Airtel airtime cheap, Glo airtime recharge, 9mobile airtime"
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Buy Airtime Online Nigeria – PayStar",
            url: "https://paystar.com.ng/airtime",
          },
        ]}
      />

      <div style={{ minHeight: "100vh", background: "var(--bg)", paddingBottom: 80 }}>

        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            aria-label="Go back"
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}
          >
            <ArrowLeft size={20}/>
          </button>
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem" }}>
              Buy Airtime
            </p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>Instant top-up</p>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem" }}>

          {/* Network */}
          <div style={{ marginBottom: "1.5rem" }}>
            <p className="input-label">Select Network</p>
            <div
              role="radiogroup"
              aria-label="Select network"
              style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.6rem" }}
            >
              {NETWORKS.map(n => (
                <button
                  key={n.id}
                  role="radio"
                  aria-checked={network === n.id}
                  className={`network-btn ${network === n.id ? "selected" : ""}`}
                  onClick={() => setNetwork(n.id)}
                >
                  <img
                    src={n.logo}
                    alt={`${n.label} logo`}
                    width={36}
                    height={36}
                    loading="lazy"
                    style={{ width: 36, height: 36, objectFit: "contain", borderRadius: "50%" }}
                  />
                  <span>{n.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Phone */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label htmlFor="airtime-phone" className="input-label">Phone Number</label>
            <div style={{ position: "relative" }}>
              <Phone
                size={16}
                aria-hidden="true"
                style={{
                  position: "absolute", left: 12, top: "50%",
                  transform: "translateY(-50%)", color: "var(--text3)",
                }}
              />
              <input
                id="airtime-phone"
                className="input"
                style={{ paddingLeft: 38 }}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="08012345678"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                maxLength={11}
              />
            </div>
          </div>

          {/* Quick amounts */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label htmlFor="airtime-amount" className="input-label">Amount (₦)</label>
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(3,1fr)",
              gap: "0.5rem", marginBottom: "0.75rem",
            }}>
              {QUICK_AMOUNTS.map(a => (
                <button
                  key={a}
                  onClick={() => setAmount(String(a))}
                  aria-pressed={amount === String(a)}
                  style={{
                    padding: "0.65rem",
                    border: amount === String(a) ? "2px solid var(--primary)" : "1.5px solid var(--border)",
                    borderRadius: "var(--r)",
                    background: amount === String(a) ? "var(--primary-dim)" : "var(--bg2)",
                    color: amount === String(a) ? "var(--primary-dark)" : "var(--text2)",
                    fontWeight: 600, fontSize: "0.82rem",
                    cursor: "pointer", transition: "all 0.2s",
                  }}
                >
                  ₦{a.toLocaleString()}
                </button>
              ))}
            </div>
            <input
              id="airtime-amount"
              className="input"
              type="number"
              inputMode="numeric"
              placeholder="Or enter custom amount"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              min={50}
            />
            {Number(amount) > 0 && Number(amount) < 50 && (
              <p style={{ fontSize: "0.72rem", color: "var(--error)", marginTop: 4 }}>
                Minimum amount is ₦50
              </p>
            )}
          </div>

          {/* Summary */}
          {canProceed && (
            <div style={{
              background: "var(--primary-dim)", border: "1px solid var(--border2)",
              borderRadius: "var(--r)", padding: "0.875rem 1rem",
              marginBottom: "1.25rem",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div>
                <p style={{ fontSize: "0.75rem", color: "var(--text3)" }}>Sending to</p>
                <p style={{ fontWeight: 700, color: "var(--text)", fontSize: "0.95rem" }}>{phone}</p>
                <p style={{ fontSize: "0.72rem", color: "var(--text3)", marginTop: "0.1rem" }}>
                  via {NETWORKS.find(n => n.id === network)?.label}
                </p>
              </div>
              <p style={{
                fontFamily: "var(--font-display)", fontWeight: 800,
                color: "var(--primary-dark)", fontSize: "1.2rem",
              }}>
                ₦{Number(amount).toLocaleString()}
              </p>
            </div>
          )}

          <button
            onClick={() => { if (!canProceed) return; setPinOpen(true); }}
            disabled={loading || !canProceed}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", justifyContent: "center" }}
          >
            {loading
              ? <><span className="spinner"/> Processing…</>
              : `Top Up ₦${amount ? Number(amount).toLocaleString() : "0"}`
            }
          </button>
        </div>

        <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} transaction={transaction} onRetry={retryPurchase} />
        <PinModal open={pinOpen} onClose={() => setPinOpen(false)} onSubmit={verifyPin} />
        <BottomNav active="home" />
      </div>
    </>
  );
};

export default Airtime;
