import SEO from "../components/ui/seo.jsx";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, CreditCard, Plus, Eye, EyeOff, Snowflake,
  Trash2, Download, RefreshCw, CheckCircle2, AlertCircle,
  Lock, DollarSign, Copy,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/utilities.jsx";
import BottomNav from "../components/ui/bottomNav.jsx";
import PinModal from "../components/ui/pinModal.jsx";

const STATUS_COLORS = {
  ACTIVE:     { bg: "var(--success-bg)", color: "var(--success)",  border: "#BBF7D0" },
  PENDING:    { bg: "#FFFBEB",           color: "#D97706",          border: "#FDE68A" },
  FROZEN:     { bg: "#EFF6FF",           color: "#2563EB",          border: "#BFDBFE" },
  TERMINATED: { bg: "var(--error-bg)",   color: "var(--error)",     border: "#FECACA" },
  FAILED:     { bg: "var(--error-bg)",   color: "var(--error)",     border: "#FECACA" },
};

const CardDisplay = ({ card, details, showDetails, onToggleDetails }) => {
  const [copied, setCopied] = useState("");

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text.replace(/\s/g, ""));
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  };

  const isVisa = card.brand === "VISA";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: isVisa
          ? "linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)"
          : "linear-gradient(135deg, #1a1a2e, #2d1b69, #11998e)",
        borderRadius: 20, padding: "1.5rem",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        color: "#fff", marginBottom: "1.25rem",
        position: "relative", overflow: "hidden",
        minHeight: 180,
      }}
    >
      {/* Background pattern */}
      <div style={{
        position: "absolute", top: -40, right: -40,
        width: 150, height: 150, borderRadius: "50%",
        background: "rgba(255,255,255,0.05)",
      }} />
      <div style={{
        position: "absolute", bottom: -60, left: -20,
        width: 200, height: 200, borderRadius: "50%",
        background: "rgba(255,255,255,0.03)",
      }} />

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
        <div>
          <p style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.6)", marginBottom: "0.2rem" }}>PayStar Virtual Card</p>
          <p style={{ fontSize: "0.85rem", fontWeight: 700 }}>{card.card_name}</p>
        </div>
        <div style={{
          background: "rgba(255,255,255,0.15)", borderRadius: 8,
          padding: "0.3rem 0.6rem", fontSize: "0.75rem", fontWeight: 700,
        }}>
          {card.brand}
        </div>
      </div>

      {/* Card number */}
      <div style={{ marginBottom: "1rem" }}>
        {showDetails && details?.card_number ? (
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <p style={{ fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.15em", fontFamily: "monospace" }}>
              {details.card_number}
            </p>
            <button onClick={() => copyText(details.card_number, "number")} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.7)" }}>
              {copied === "number" ? <CheckCircle2 size={14} /> : <Copy size={14} />}
            </button>
          </div>
        ) : (
          <p style={{ fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.2em", fontFamily: "monospace" }}>
            {card.masked_pan
              ? `${card.masked_pan.slice(0,4)} •••• •••• ${card.masked_pan.slice(-4)}`
              : "•••• •••• •••• ••••"
            }
          </p>
        )}
      </div>

      {/* Bottom row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", gap: "1.5rem" }}>
          <div>
            <p style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.5)", marginBottom: "0.1rem" }}>EXPIRES</p>
            <p style={{ fontSize: "0.85rem", fontWeight: 600 }}>
              {showDetails && details?.expiry ? details.expiry : (card.expiry || "••/••")}
            </p>
          </div>
          {showDetails && details?.cvv && (
            <div>
              <p style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.5)", marginBottom: "0.1rem" }}>CVV</p>
              <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                <p style={{ fontSize: "0.85rem", fontWeight: 600 }}>{details.cvv}</p>
                <button onClick={() => copyText(details.cvv, "cvv")} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.7)" }}>
                  {copied === "cvv" ? <CheckCircle2 size={12} /> : <Copy size={12} />}
                </button>
              </div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{
            ...STATUS_COLORS[card.status],
            padding: "0.2rem 0.6rem", borderRadius: 100,
            fontSize: "0.65rem", fontWeight: 700,
            border: `1px solid ${STATUS_COLORS[card.status]?.border}`,
          }}>
            {card.status}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const VirtualCardPage = () => {
  const navigate = useNavigate();
  const [cards, setCards]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [details, setDetails]       = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [pinOpen, setPinOpen]       = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [actionLoading, setActionLoading] = useState("");
  const [message, setMessage]       = useState(null);
  const [fundAmount, setFundAmount] = useState("");
  const [showFund, setShowFund]     = useState(false);

  const activeCard = cards.find(c => ["ACTIVE", "PENDING", "FROZEN"].includes(c.status));

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/api/cards");
      setCards(res.data.cards || []);
    } catch (err) {
      setMessage({ type: "error", text: "Could not load cards. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const verifyPin = async (pin) => {
    const res = await axiosInstance.post("/api/verify/pin", { pin });
    return res.data;
  };

  const handleViewDetails = () => {
    setPendingAction("view");
    setPinOpen(true);
  };

  const handlePinSuccess = async (pinToken) => {
    setPinOpen(false);
    if (pendingAction === "view") {
      try {
        setActionLoading("view");
        const res = await axiosInstance.get(`/api/cards/${activeCard.card_id}`, {
          headers: { "x-pin-token": pinToken },
        });
        setDetails(res.data.card);
        setShowDetails(true);
      } catch (err) {
        setMessage({ type: "error", text: err.response?.data?.message || "Could not fetch card details." });
      } finally {
        setActionLoading("");
      }
    }
    if (pendingAction === "fund") {
      try {
        setActionLoading("fund");
        await axiosInstance.post(`/api/cards/${activeCard.card_id}/fund`,
          { amount: fundAmount },
          { headers: { "x-pin-token": pinToken } }
        );
        setMessage({ type: "success", text: `Card funded with $${fundAmount} successfully.` });
        setShowFund(false);
        setFundAmount("");
        fetchCards();
      } catch (err) {
        setMessage({ type: "error", text: err.response?.data?.message || "Funding failed." });
      } finally {
        setActionLoading("");
      }
    }
    if (pendingAction === "withdraw") {
      try {
        setActionLoading("withdraw");
        await axiosInstance.post(`/api/cards/${activeCard.card_id}/withdraw`,
          { amount: fundAmount },
          { headers: { "x-pin-token": pinToken } }
        );
        setMessage({ type: "success", text: `$${fundAmount} withdrawn from card successfully.` });
        setShowFund(false);
        setFundAmount("");
        fetchCards();
      } catch (err) {
        setMessage({ type: "error", text: err.response?.data?.message || "Withdrawal failed." });
      } finally {
        setActionLoading("");
      }
    }
  };

  const handleFreeze = async () => {
    if (!activeCard) return;
    try {
      setActionLoading("freeze");
      const endpoint = activeCard.status === "FROZEN" ? "unfreeze" : "freeze";
      await axiosInstance.post(`/api/cards/${activeCard.card_id}/${endpoint}`);
      setMessage({ type: "success", text: activeCard.status === "FROZEN" ? "Card unfrozen." : "Card frozen." });
      fetchCards();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Action failed." });
    } finally {
      setActionLoading("");
    }
  };

  const handleTerminate = async () => {
    if (!window.confirm("Are you sure you want to terminate this card? This cannot be undone.")) return;
    try {
      setActionLoading("terminate");
      await axiosInstance.post(`/api/cards/${activeCard.card_id}/terminate`);
      setMessage({ type: "success", text: "Card terminated successfully." });
      fetchCards();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Termination failed." });
    } finally {
      setActionLoading("");
    }
  };

  return (
    <>
      <SEO
        title="Virtual Dollar Card | PayStar"
        description="Get your PayStar USD virtual card. Shop on Amazon, Netflix, Facebook Ads and more."
        canonical="https://paystar.com.ng/cards"
        noIndex={false}
      />
      <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)", paddingBottom: 80 }}>

        {/* Header */}
        <div className="page-header">
          <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text2)", padding: 4 }}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", color: "var(--text)" }}>Virtual Card</p>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>USD Visa & Mastercard</p>
          </div>
          <button onClick={fetchCards} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "var(--text3)", padding: 4 }}>
            <RefreshCw size={16} />
          </button>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: "1.25rem" }}>

          {/* Banner */}
          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.6rem",
                  padding: "0.85rem 1rem", borderRadius: "var(--r)", marginBottom: "1.25rem",
                  background: message.type === "success" ? "var(--success-bg)" : "var(--error-bg)",
                  border: `1.5px solid ${message.type === "success" ? "#BBF7D0" : "#FECACA"}`,
                  color: message.type === "success" ? "var(--success)" : "var(--error)",
                  fontSize: "0.85rem", fontWeight: 600,
                }}
              >
                {message.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                {message.text}
              </motion.div>
            )}
          </AnimatePresence>

          {loading ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "var(--text3)" }}>
              <span className="spinner" /> Loading...
            </div>
          ) : !activeCard ? (
            // No card state
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: "var(--bg2)", border: "1px solid var(--border)",
                borderRadius: "var(--r-xl)", padding: "2.5rem 1.75rem",
                textAlign: "center", marginBottom: "1.25rem",
              }}
            >
              <div style={{
                width: 72, height: 72, borderRadius: 20, margin: "0 auto 1.25rem",
                background: "var(--primary-dim)", border: "1.5px solid var(--border2)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <CreditCard size={32} style={{ color: "var(--primary)" }} />
              </div>
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.2rem", color: "var(--text)", margin: "0 0 0.5rem" }}>
                No Virtual Card Yet
              </h2>
              <p style={{ color: "var(--text3)", fontSize: "0.85rem", lineHeight: 1.6, marginBottom: "1.5rem" }}>
                Get a USD Visa or Mastercard to shop on Amazon, Netflix, Facebook Ads, PayPal and more.
              </p>
              <motion.button
                onClick={() => navigate("/cards/create")}
                whileHover={{ translateY: -1 }}
                whileTap={{ scale: 0.98 }}
                className="btn btn-primary btn-lg"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <Plus size={17} /> Get Virtual Card
              </motion.button>

              {/* Features */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginTop: "1.5rem" }}>
                {[
                  { icon: "🛍️", text: "Shop on Amazon" },
                  { icon: "📘", text: "Facebook Ads" },
                  { icon: "🎬", text: "Netflix & Spotify" },
                  { icon: "💳", text: "Visa & Mastercard" },
                ].map(f => (
                  <div key={f.text} style={{
                    background: "var(--bg)", border: "1px solid var(--border)",
                    borderRadius: "var(--r-lg)", padding: "0.75rem",
                    display: "flex", alignItems: "center", gap: "0.5rem",
                  }}>
                    <span style={{ fontSize: "1rem" }}>{f.icon}</span>
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text2)" }}>{f.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <>
              {/* Card display */}
              <CardDisplay
                card={activeCard}
                details={details}
                showDetails={showDetails}
                onToggleDetails={handleViewDetails}
              />

              {/* Balance */}
              <div style={{
                background: "var(--bg2)", border: "1px solid var(--border)",
                borderRadius: "var(--r-xl)", padding: "1rem 1.25rem",
                marginBottom: "1.25rem",
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}>
                <div>
                  <p style={{ fontSize: "0.72rem", color: "var(--text3)", marginBottom: "0.2rem" }}>Card Balance</p>
                  <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.4rem", color: "var(--text)" }}>
                    ${activeCard.balance}
                  </p>
                </div>
                <DollarSign size={24} style={{ color: "var(--primary)" }} />
              </div>

              {/* Actions */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
                <button
                  onClick={handleViewDetails}
                  disabled={actionLoading === "view"}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                    padding: "0.875rem", borderRadius: "var(--r-lg)",
                    background: "var(--bg2)", border: "1.5px solid var(--border)",
                    color: "var(--text)", fontSize: "0.85rem", fontWeight: 600, cursor: "pointer",
                  }}
                >
                  {showDetails ? <EyeOff size={16} /> : <Eye size={16} />}
                  {showDetails ? "Hide Details" : "View Details"}
                </button>

                <button
                  onClick={() => { setPendingAction("fund"); setShowFund(true); }}
                  disabled={activeCard.status !== "ACTIVE"}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                    padding: "0.875rem", borderRadius: "var(--r-lg)",
                    background: "var(--primary)", border: "none",
                    color: "#fff", fontSize: "0.85rem", fontWeight: 600,
                    cursor: activeCard.status !== "ACTIVE" ? "not-allowed" : "pointer",
                    opacity: activeCard.status !== "ACTIVE" ? 0.5 : 1,
                  }}
                >
                  <Plus size={16} /> Fund Card
                </button>

                <button
                  onClick={handleFreeze}
                  disabled={!["ACTIVE", "FROZEN"].includes(activeCard.status) || actionLoading === "freeze"}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                    padding: "0.875rem", borderRadius: "var(--r-lg)",
                    background: "var(--bg2)", border: "1.5px solid var(--border)",
                    color: activeCard.status === "FROZEN" ? "#2563EB" : "var(--text)",
                    fontSize: "0.85rem", fontWeight: 600, cursor: "pointer",
                  }}
                >
                  <Snowflake size={16} />
                  {activeCard.status === "FROZEN" ? "Unfreeze" : "Freeze"}
                </button>

                <button
                  onClick={() => { setPendingAction("withdraw"); setShowFund(true); }}
                  disabled={activeCard.status !== "ACTIVE"}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                    padding: "0.875rem", borderRadius: "var(--r-lg)",
                    background: "var(--bg2)", border: "1.5px solid var(--border)",
                    color: "var(--text)", fontSize: "0.85rem", fontWeight: 600,
                    cursor: activeCard.status !== "ACTIVE" ? "not-allowed" : "pointer",
                    opacity: activeCard.status !== "ACTIVE" ? 0.5 : 1,
                  }}
                >
                  <Download size={16} /> Withdraw
                </button>
              </div>

              {/* Fund/Withdraw input */}
              <AnimatePresence>
                {showFund && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{
                      background: "var(--bg2)", border: "1px solid var(--border)",
                      borderRadius: "var(--r-xl)", padding: "1.25rem",
                      marginBottom: "1.25rem", overflow: "hidden",
                    }}
                  >
                    <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text)", marginBottom: "0.75rem" }}>
                      {pendingAction === "fund" ? "Fund Card" : "Withdraw from Card"} (USD)
                    </p>
                    <input
                      type="number"
                      placeholder="Minimum $3.00"
                      value={fundAmount}
                      onChange={e => setFundAmount(e.target.value)}
                      className="input"
                      style={{ marginBottom: "0.75rem" }}
                    />
                    <div style={{ display: "flex", gap: "0.75rem" }}>
                      <button onClick={() => { setShowFund(false); setFundAmount(""); }}
                        className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }}>
                        Cancel
                      </button>
                      <button
                        onClick={() => { setPinOpen(true); }}
                        disabled={!fundAmount || Number(fundAmount) < 3}
                        className="btn btn-primary"
                        style={{ flex: 2, justifyContent: "center" }}
                      >
                        <Lock size={15} /> Confirm with PIN
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Terminate */}
              {activeCard.status !== "TERMINATED" && (
                <button
                  onClick={handleTerminate}
                  disabled={actionLoading === "terminate"}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                    padding: "0.875rem", borderRadius: "var(--r-lg)",
                    background: "none", border: "1.5px solid #FECACA",
                    color: "var(--error)", fontSize: "0.85rem", fontWeight: 600, cursor: "pointer",
                  }}
                >
                  <Trash2 size={15} /> Terminate Card
                </button>
              )}
            </>
          )}

          {/* Past cards */}
          {cards.filter(c => c.status === "TERMINATED").length > 0 && (
            <div style={{ marginTop: "1.5rem" }}>
              <p style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text3)", marginBottom: "0.75rem" }}>
                Past Cards
              </p>
              {cards.filter(c => c.status === "TERMINATED").map(card => (
                <div key={card.card_id} style={{
                  display: "flex", alignItems: "center", gap: "0.75rem",
                  padding: "0.875rem", borderRadius: "var(--r-lg)",
                  border: "1px solid var(--border)", background: "var(--bg2)",
                  marginBottom: "0.5rem",
                }}>
                  <CreditCard size={18} style={{ color: "var(--text3)" }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text2)" }}>{card.brand} — {card.masked_pan || "••••"}</p>
                    <p style={{ fontSize: "0.72rem", color: "var(--text3)" }}>Terminated</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <PinModal open={pinOpen} onClose={() => setPinOpen(false)} onSubmit={verifyPin}
          onSuccess={handlePinSuccess} />
        <BottomNav />
      </div>
    </>
  );
};

export default VirtualCardPage;
