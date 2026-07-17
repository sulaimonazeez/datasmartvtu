import SEO from "../components/ui/seo.jsx";
import React, { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { ArrowLeft, Phone, UserPlus, Users, Trash2, X, BookUser, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/utilities.jsx";
import PinModal from "../components/ui/pinModal.jsx";
import TransactionModal from "../components/ui/transactionResponse.jsx";
import PurchaseConfirmModal from "../components/ui/PurchaseConfirmModal.jsx";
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

// ── Shared recipients store (same key as BuyDataForm) ─────────────────────────
// Numbers saved in the data page appear here automatically, and vice versa.
const RECIPIENTS_KEY = "paystar_data_recipients";
const MAX_RECIPIENTS = 10;

function loadRecipients() {
  try { return JSON.parse(localStorage.getItem(RECIPIENTS_KEY) || "[]"); }
  catch { return []; }
}
function persistRecipients(list) {
  try { localStorage.setItem(RECIPIENTS_KEY, JSON.stringify(list)); } catch {}

// ── Last used airtime amount per recipient (Quick Buy) ──────────────────────
const AIRTIME_LAST_KEY = "paystar_last_airtime"; // { [phone]: { network, amount } }

function loadLastAirtime() {
  try { return JSON.parse(localStorage.getItem(AIRTIME_LAST_KEY) || "{}"); } catch { return {}; }
}
function saveLastAirtime(phone, data) {
  try {
    const all = loadLastAirtime();
    all[phone] = data;
    localStorage.setItem(AIRTIME_LAST_KEY, JSON.stringify(all));
  } catch {}
}
}

// ── RecipientsSheet ───────────────────────────────────────────────────────────

const RecipientsSheet = ({ open, onClose, recipients, onSelect, onDelete }) => {
  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", zIndex:200, backdropFilter:"blur(2px)" }} />
      <div style={{
        position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)",
        width:"100%", maxWidth:480, background:"var(--bg2)",
        borderRadius:"20px 20px 0 0", zIndex:201,
        boxShadow:"0 -8px 40px rgba(0,0,0,0.18)",
        maxHeight:"72vh", display:"flex", flexDirection:"column",
        paddingBottom:"env(safe-area-inset-bottom, 0)",
      }}>
        <div style={{ display:"flex", justifyContent:"center", padding:"0.75rem 0 0" }}>
          <div style={{ width:36, height:4, borderRadius:999, background:"var(--border)" }} />
        </div>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0.75rem 1.25rem 0.5rem" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem" }}>
            <BookUser size={17} style={{ color:"var(--primary)" }} />
            <p style={{ fontFamily:"var(--font-display)", fontWeight:700, fontSize:"1rem", color:"var(--text)" }}>Saved Recipients</p>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text3)", padding:4 }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ overflowY:"auto", padding:"0.25rem 1.25rem 1.5rem", flex:1 }}>
          {recipients.length === 0 ? (
            <div style={{ textAlign:"center", padding:"2.5rem 1rem" }}>
              <Users size={32} style={{ color:"var(--border)", marginBottom:"0.75rem" }} />
              <p style={{ fontWeight:600, color:"var(--text2)", fontSize:"0.9rem", marginBottom:"0.35rem" }}>No saved recipients yet</p>
              <p style={{ fontSize:"0.78rem", color:"var(--text3)", lineHeight:1.5 }}>
                Enter a number below and tap "Save recipient" to add one.
              </p>
            </div>
          ) : recipients.map(r => (
            <div
              key={r.id}
              onClick={() => { onSelect(r); onClose(); }}
              style={{
                display:"flex", alignItems:"center", gap:"0.75rem",
                padding:"0.875rem", borderRadius:"var(--r-lg)", marginBottom:"0.5rem",
                border:"1.5px solid var(--border)", background:"var(--bg)",
                cursor:"pointer", transition:"border-color 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "var(--primary)"}
              onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
            >
              <div style={{
                width:40, height:40, borderRadius:"50%", flexShrink:0,
                background:"var(--primary-dim)", display:"flex", alignItems:"center", justifyContent:"center",
                fontFamily:"var(--font-display)", fontWeight:800, fontSize:"0.9rem", color:"var(--primary-dark)",
              }}>
                {r.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <p style={{ fontWeight:700, fontSize:"0.88rem", color:"var(--text)", marginBottom:"0.1rem" }}>{r.name}</p>
                <p style={{ fontSize:"0.78rem", color:"var(--text3)" }}>{r.phone}</p>
                {r.network && (
                  <p style={{ fontSize:"0.68rem", color:"var(--primary-dark)", fontWeight:600, marginTop:"0.1rem", textTransform:"uppercase" }}>
                    {r.network}
                  </p>
                )}
              </div>
              <button
                onClick={e => { e.stopPropagation(); onDelete(r.id); }}
                style={{
                  background:"none", border:"1px solid var(--border)", borderRadius:"var(--r-sm)",
                  padding:"0.4rem", cursor:"pointer", color:"var(--text3)",
                  display:"flex", alignItems:"center", flexShrink:0, transition:"all 0.15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor="#EF4444"; e.currentTarget.style.color="#EF4444"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor="var(--border)"; e.currentTarget.style.color="var(--text3)"; }}
                title="Remove"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

// ── SaveRecipientModal ────────────────────────────────────────────────────────

const SaveRecipientModal = ({ open, onClose, phone, onSave }) => {
  const [name, setName] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) { setName(""); setTimeout(() => inputRef.current?.focus(), 80); }
  }, [open]);

  if (!open) return null;

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) { inputRef.current?.focus(); return; }
    onSave(trimmed);
    onClose();
  };

  return (
    <>
      <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", zIndex:300, backdropFilter:"blur(2px)" }} />
      <div style={{
        position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)",
        width:"100%", maxWidth:480, background:"var(--bg2)",
        borderRadius:"20px 20px 0 0", zIndex:301,
        padding:"1.25rem 1.25rem calc(1.5rem + env(safe-area-inset-bottom, 0))",
        boxShadow:"0 -8px 40px rgba(0,0,0,0.18)",
      }}>
        <div style={{ display:"flex", justifyContent:"center", marginBottom:"1rem" }}>
          <div style={{ width:36, height:4, borderRadius:999, background:"var(--border)" }} />
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1.25rem" }}>
          <UserPlus size={17} style={{ color:"var(--primary)" }} />
          <p style={{ fontFamily:"var(--font-display)", fontWeight:700, fontSize:"1rem", color:"var(--text)" }}>Save Recipient</p>
        </div>
        <p style={{ fontSize:"0.78rem", color:"var(--text3)", marginBottom:"1rem" }}>
          Saving <strong style={{ color:"var(--text2)" }}>{phone}</strong> — give them a name.
        </p>
        <label className="input-label">Name</label>
        <input
          ref={inputRef}
          className="input"
          placeholder="e.g. Mum, Ade, Office SIM"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSave()}
          maxLength={30}
          style={{ marginBottom:"1rem" }}
        />
        <div style={{ display:"flex", gap:"0.75rem" }}>
          <button onClick={onClose} className="btn btn-ghost" style={{ flex:1, justifyContent:"center" }}>Cancel</button>
          <button onClick={handleSave} disabled={!name.trim()} className="btn btn-primary" style={{ flex:2, justifyContent:"center" }}>
            <UserPlus size={14} /> Save
          </button>
        </div>
      </div>
    </>
  );
};

// ── Main component ────────────────────────────────────────────────────────────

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
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Recipients state
  const [recipients, setRecipients]       = useState(loadRecipients);
  const [sheetOpen, setSheetOpen]         = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);

  const isAlreadySaved = useMemo(
    () => phone.length >= 10 && recipients.some(r => r.phone === phone),
    [phone, recipients]
  );

  const idempotencyKeyRef = useRef(null);
  const getIdempotencyKey = () => {
    if (!idempotencyKeyRef.current) idempotencyKeyRef.current = crypto.randomUUID();
    return idempotencyKeyRef.current;
  };
  const resetIdempotencyKey = () => { idempotencyKeyRef.current = null; };

  const canProceed = network && phone.length >= 10 && Number(amount) >= 50;

  React.useEffect(() => { resetIdempotencyKey(); }, [network, phone, amount]);

  // ── Recipient actions ─────────────────────────────────────────────────────

  const handleSelectRecipient = useCallback((r) => {
    setPhone(r.phone);
    // Auto-select their network if saved
    if (r.network) setNetwork(r.network);

    // Quick Buy — pre-select last used amount for this recipient
    const last = loadLastAirtime()[r.phone];
    if (last) {
      setNetwork(last.network);
      setAmount(last.amount);
    }
  }, []);

  const handleSaveRecipient = useCallback((name) => {
    if (recipients.length >= MAX_RECIPIENTS) {
      toast.error("Limit reached", `You can save up to ${MAX_RECIPIENTS} recipients. Remove one first.`);
      return;
    }
    const updated = [
      { id: crypto.randomUUID(), name, phone, network, savedAt: Date.now() },
      ...recipients,
    ];
    setRecipients(updated);
    persistRecipients(updated);
  }, [phone, network, recipients, toast]);

  const handleDeleteRecipient = useCallback((id) => {
    const updated = recipients.filter(r => r.id !== id);
    setRecipients(updated);
    persistRecipients(updated);
  }, [recipients]);

  // ── Purchase flow — unchanged from original ───────────────────────────────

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
        transactionId: res.data?.data?.transactionId,
        amount:    res.data?.data?.amount,
      });
      setModalOpen(true);
      emitBalanceUpdate(res.data?.data?.newBalance);
      if (res.status === 200) {
        saveLastAirtime(phone, { network, amount });
        resetIdempotencyKey();
        navigator.vibrate?.([100, 50, 100]);
        if (res.data?.data?.streakDay) {
          toast.success(
            `🔥 Day ${res.data.data.streakDay}/7 streak!`,
            res.data.data.streakDay === 7
              ? "Streak complete! Claim your free 300MB 🎉"
              : "Keep buying daily to earn free data"
          );
        }
      }
    } catch (err) {
      setTransaction({ status: err.response?.status || 500, message: getErrorMessage(err), refundApplied: err.response?.data?.data?.refundApplied || false, amount: err.response?.data?.data?.amount });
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
      toast.error("Incorrect PIN", "Please check your PIN and try again.");
      return false;
    } catch (err) {
      toast.error("PIN verification failed", getErrorMessage(err));
      return false;
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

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

      <div style={{ minHeight:"100vh", background:"var(--bg)", paddingBottom:80 }}>

        {/* Header */}
        <div className="page-header">
          <button
            onClick={() => navigate(-1)}
            aria-label="Go back"
            style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text2)", padding:4 }}
          >
            <ArrowLeft size={20}/>
          </button>
          <div>
            <p style={{ fontFamily:"var(--font-display)", fontWeight:700, fontSize:"1rem" }}>Buy Airtime</p>
            <p style={{ fontSize:"0.72rem", color:"var(--text3)" }}>Instant top-up</p>
          </div>

          {/* Saved recipients button */}
          <div style={{ marginLeft:"auto" }}>
            <button
              onClick={() => setSheetOpen(true)}
              style={{
                position:"relative",
                background:"var(--bg3)", border:"1px solid var(--border)",
                borderRadius:"var(--r-sm)", padding:"0.4rem 0.8rem",
                cursor:"pointer", fontSize:"0.72rem", fontWeight:600,
                color:"var(--text2)", display:"flex", alignItems:"center", gap:"0.3rem",
              }}
              title="Saved recipients"
            >
              <Users size={13}/> Saved
              {recipients.length > 0 && (
                <span style={{
                  position:"absolute", top:-6, right:-6,
                  background:"var(--primary)", color:"#fff",
                  borderRadius:999, fontSize:"0.6rem", fontWeight:800,
                  minWidth:16, height:16, display:"flex",
                  alignItems:"center", justifyContent:"center", padding:"0 3px",
                }}>
                  {recipients.length}
                </span>
              )}
            </button>
          </div>
        </div>

        <div style={{ maxWidth:480, margin:"0 auto", padding:"1.25rem" }}>

          {/* Network — unchanged */}
          <div style={{ marginBottom:"1.5rem" }}>
            <p className="input-label">Select Network</p>
            <div
              role="radiogroup"
              aria-label="Select network"
              style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"0.6rem" }}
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
                    width={36} height={36} loading="lazy"
                    style={{ width:36, height:36, objectFit:"contain", borderRadius:"50%" }}
                  />
                  <span>{n.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Phone + recipient shortcuts */}
          <div style={{ marginBottom:"1.25rem" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"0.4rem" }}>
              <label htmlFor="airtime-phone" className="input-label" style={{ margin:0 }}>Phone Number</label>
              {recipients.length > 0 && (
                <button
                  onClick={() => setSheetOpen(true)}
                  style={{ background:"none", border:"none", cursor:"pointer", fontSize:"0.72rem", color:"var(--primary)", fontWeight:600, display:"flex", alignItems:"center", gap:"0.3rem", padding:0 }}
                >
                  <BookUser size={12}/> Pick saved
                </button>
              )}
            </div>

            <div style={{ position:"relative" }}>
              <Phone
                size={16}
                aria-hidden="true"
                style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"var(--text3)" }}
              />
              <input
                id="airtime-phone"
                className="input"
                style={{ paddingLeft:38 }}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="08012345678"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                maxLength={11}
              />
            </div>

            {/* Save / already-saved row */}
            {phone.length >= 10 && (
              <div style={{ marginTop:"0.55rem" }}>
                {isAlreadySaved ? (
                  <p style={{ fontSize:"0.72rem", color:"var(--success)", display:"flex", alignItems:"center", gap:"0.3rem", fontWeight:600 }}>
                    <CheckCircle2 size={12}/> Saved in recipients
                  </p>
                ) : (
                  <button
                    onClick={() => setSaveModalOpen(true)}
                    style={{
                      width:"100%", background:"none",
                      border:"1.5px dashed var(--border2)",
                      borderRadius:"var(--r-sm)", padding:"0.45rem 0.85rem",
                      cursor:"pointer", fontSize:"0.75rem", fontWeight:600,
                      color:"var(--primary-dark)", display:"flex",
                      alignItems:"center", justifyContent:"center", gap:"0.35rem",
                      transition:"background 0.15s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--primary-dim)"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}
                  >
                    <UserPlus size={13}/> Save this number as a recipient
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Quick amounts — unchanged */}
          <div style={{ marginBottom:"1.25rem" }}>
            <label htmlFor="airtime-amount" className="input-label">Amount (₦)</label>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.5rem", marginBottom:"0.75rem" }}>
              {QUICK_AMOUNTS.map(a => (
                <button
                  key={a}
                  onClick={() => setAmount(String(a))}
                  aria-pressed={amount === String(a)}
                  style={{
                    padding:"0.65rem",
                    border: amount === String(a) ? "2px solid var(--primary)" : "1.5px solid var(--border)",
                    borderRadius:"var(--r)",
                    background: amount === String(a) ? "var(--primary-dim)" : "var(--bg2)",
                    color: amount === String(a) ? "var(--primary-dark)" : "var(--text2)",
                    fontWeight:600, fontSize:"0.82rem",
                    cursor:"pointer", transition:"all 0.2s",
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
              <p style={{ fontSize:"0.72rem", color:"var(--error)", marginTop:4 }}>
                Minimum amount is ₦50
              </p>
            )}
          </div>

          {/* Summary — unchanged */}
          {canProceed && (
            <div style={{
              background:"var(--primary-dim)", border:"1px solid var(--border2)",
              borderRadius:"var(--r)", padding:"0.875rem 1rem",
              marginBottom:"1.25rem",
              display:"flex", justifyContent:"space-between", alignItems:"center",
            }}>
              <div>
                <p style={{ fontSize:"0.75rem", color:"var(--text3)" }}>Sending to</p>
                <p style={{ fontWeight:700, color:"var(--text)", fontSize:"0.95rem" }}>{phone}</p>
                <p style={{ fontSize:"0.72rem", color:"var(--text3)", marginTop:"0.1rem" }}>
                  via {NETWORKS.find(n => n.id === network)?.label}
                </p>
              </div>
              <p style={{ fontFamily:"var(--font-display)", fontWeight:800, color:"var(--primary-dark)", fontSize:"1.2rem" }}>
                ₦{Number(amount).toLocaleString()}
              </p>
            </div>
          )}

          {/* Buy button — unchanged */}
          <button
            onClick={() => { if (!canProceed) return; setConfirmOpen(true); }}
            disabled={loading || !canProceed}
            className="btn btn-primary btn-lg"
            style={{ width:"100%", justifyContent:"center" }}
          >
            {loading
              ? <><span className="spinner"/> Processing…</>
              : `Top Up ₦${amount ? Number(amount).toLocaleString() : "0"}`
            }
          </button>
        </div>

        {/* Overlays */}
        <RecipientsSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          recipients={recipients}
          onSelect={handleSelectRecipient}
          onDelete={handleDeleteRecipient}
        />
        <SaveRecipientModal
          open={saveModalOpen}
          onClose={() => setSaveModalOpen(false)}
          phone={phone}
          onSave={handleSaveRecipient}
        />

        <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} transaction={transaction} onRetry={retryPurchase} />
        {/* Trust badge */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem", marginTop:"0.75rem" }}>
          <span style={{ fontSize:"0.75rem", color:"var(--text3)" }}>🔒 Instant refund if delivery fails</span>
        </div>

        <PurchaseConfirmModal
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => { setConfirmOpen(false); setPinOpen(true); }}
        details={canProceed ? {
          type:    "Airtime Purchase",
          network: network?.toUpperCase(),
          phone,
          amount,
        } : null}
      />
      <PinModal open={pinOpen} onClose={() => setPinOpen(false)} onSubmit={verifyPin} />
        <BottomNav active="home" />
      </div>
    </>
  );
};

export default Airtime;
