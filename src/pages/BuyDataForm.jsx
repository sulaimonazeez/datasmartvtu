import SEO from "../components/ui/seo.jsx";
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Clock, RefreshCw, CheckCircle2, UserPlus, Users, Trash2, X, BookUser } from "lucide-react";
import axiosInstance from "../api/utilities.jsx";
import PinModal from "../components/ui/pinModal.jsx";
import TransactionModal from "../components/ui/transactionResponse.jsx";
import PurchaseConfirmModal from "../components/ui/PurchaseConfirmModal.jsx";
import { BottomNav } from "../components/dashboard/BottomNav.jsx";
import { emitBalanceUpdate } from "../context/balanceEvents.js";
import { useToast } from "../context/ToastContext.jsx";
import { getErrorMessage } from "../utils/getErrorMessage.js";

const NETWORKS = [
  { id: "mtn",     label: "MTN",     logo: "https://ella.ng/assets/images/icons/mtn.png",     color: "#FFCC00" },
  { id: "airtel",  label: "Airtel",  logo: "https://ella.ng/assets/images/icons/airtel.png",  color: "#FF0000" },
  { id: "glo",     label: "Glo",     logo: "https://ella.ng/assets/images/icons/glo.png",     color: "#00A86B" },
  { id: "mobile9", label: "9mobile", logo: "https://ella.ng/assets/images/icons/9mobile.png", color: "#006600" },
];

const PREFIX_MAP = {
  "0803":"mtn","0703":"mtn","0813":"mtn","0816":"mtn","0906":"mtn","0913":"mtn",
  "0805":"glo","0705":"glo","0807":"glo","0811":"glo","0815":"glo",
  "0802":"airtel","0708":"airtel","0812":"airtel","0701":"airtel","0902":"airtel",
  "0809":"mobile9","0817":"mobile9","0818":"mobile9","0908":"mobile9","0909":"mobile9",
};

const DATA_TYPE_LABELS = {
  "data share": "SME Data (Cheapest)",
  "share": "SME Data (Cheapest)",
  "sme":       "SME Data (Cheapest)",
  "corporate": "Corporate Data",
  "gifting":   "Gifting Data (Send to others)",
  "direct":    "Direct Data",
  "default":   "Standard Data",
};

const SCHEDULE_OPTIONS = [
  { id:"daily",   label:"Daily",   icon:"🔁", desc:"Every day" },
  { id:"weekly",  label:"Weekly",  icon:"📅", desc:"Every week" },
  { id:"monthly", label:"Monthly", icon:"📆", desc:"Every month" },
];

// ── Recipients (localStorage) ─────────────────────────────────────────────────
const RECIPIENTS_KEY = "paystar_data_recipients";
const MAX_RECIPIENTS = 10;

function loadRecipients() {
  try { return JSON.parse(localStorage.getItem(RECIPIENTS_KEY) || "[]"); }
  catch { return []; }
}
function persistRecipients(list) {
  try { localStorage.setItem(RECIPIENTS_KEY, JSON.stringify(list)); } catch {}
}

// ── Last used plan per recipient (Quick Buy) ────────────────────────────────
const LAST_PLAN_KEY = "paystar_last_plans"; // { [phone]: { network, dataType, planCode, planLabel, price } }

function loadLastPlans() {
  try { return JSON.parse(localStorage.getItem(LAST_PLAN_KEY) || "{}"); } catch { return {}; }
}
function saveLastPlan(phone, data) {
  try {
    const plans = loadLastPlans();
    plans[phone] = data;
    localStorage.setItem(LAST_PLAN_KEY, JSON.stringify(plans));
  } catch {}
}

// ── Sub-components ────────────────────────────────────────────────────────────

const Skeleton = ({ className }) => <div className={`skeleton ${className}`} />;

// Bottom sheet — lists saved recipients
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
        {/* drag handle */}
        <div style={{ display:"flex", justifyContent:"center", padding:"0.75rem 0 0" }}>
          <div style={{ width:36, height:4, borderRadius:999, background:"var(--border)" }} />
        </div>

        {/* header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0.75rem 1.25rem 0.5rem" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem" }}>
            <BookUser size={17} style={{ color:"var(--primary)" }} />
            <p style={{ fontFamily:"var(--font-display)", fontWeight:700, fontSize:"1rem", color:"var(--text)" }}>Saved Recipients</p>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text3)", padding:4 }}>
            <X size={18} />
          </button>
        </div>

        {/* list */}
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
              {/* avatar */}
              <div style={{
                width:40, height:40, borderRadius:"50%", flexShrink:0,
                background:"var(--primary-dim)", display:"flex", alignItems:"center", justifyContent:"center",
                fontFamily:"var(--font-display)", fontWeight:800, fontSize:"0.9rem", color:"var(--primary-dark)",
              }}>
                {r.name.charAt(0).toUpperCase()}
              </div>

              {/* info */}
              <div style={{ flex:1, minWidth:0 }}>
                <p style={{ fontWeight:700, fontSize:"0.88rem", color:"var(--text)", marginBottom:"0.1rem" }}>{r.name}</p>
                <p style={{ fontSize:"0.78rem", color:"var(--text3)" }}>{r.phone}</p>
                {r.network && (
                  <p style={{ fontSize:"0.68rem", color:"var(--primary-dark)", fontWeight:600, marginTop:"0.1rem", textTransform:"uppercase" }}>
                    {r.network}
                  </p>
                )}
              </div>

              {/* delete */}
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

// Bottom sheet — name a new recipient before saving
const SaveRecipientModal = ({ open, onClose, phone, network, onSave }) => {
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
          Saving <strong style={{ color:"var(--text2)" }}>{phone}</strong>
          {network ? ` (${network.toUpperCase()})` : ""} — give them a name.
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

const BuyDataForm = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [plansData, setPlansData]       = useState({});
  const [network, setNetwork]           = useState("");
  const [dataType, setDataType]         = useState("");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [pendingPlanCode, setPendingPlanCode] = useState(null);
  const [phone, setPhone]               = useState("");
  const [search, setSearch]             = useState("");
  const [fetching, setFetching]         = useState(true);
  const [loading, setLoading]           = useState(false);
  const [pinOpen, setPinOpen]           = useState(false);
  const [confirmOpen, setConfirmOpen]   = useState(false);
  const [transaction, setTransaction]   = useState(null);
  const [modalOpen, setModalOpen]       = useState(false);

  // Auto-schedule state
  const [autoMode, setAutoMode]         = useState(false);
  const [schedule, setSchedule]         = useState("");
  const [scheduleTime, setScheduleTime] = useState("08:00");
  const [scheduleSaved, setScheduleSaved] = useState(false);

  // Recipients state
  const [recipients, setRecipients]       = useState(loadRecipients);
  const [sheetOpen, setSheetOpen]         = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);

  // Is this number already in the saved list?
  const isAlreadySaved = useMemo(
    () => phone.length >= 10 && recipients.some(r => r.phone === phone),
    [phone, recipients]
  );

  // Idempotency key — unchanged from original
  const idempotencyKeyRef = useRef(null);
  const getIdempotencyKey = () => {
    if (!idempotencyKeyRef.current) idempotencyKeyRef.current = crypto.randomUUID();
    return idempotencyKeyRef.current;
  };
  const resetIdempotencyKey = () => { idempotencyKeyRef.current = null; };

  // Fetch plans
  useEffect(() => {
    axiosInstance.get("/api/dataplan").then(res => {
      if (res.data?.status === 200) {
        const structured = {};
        res.data.data.forEach(plan => {
          const net  = plan.network?.toLowerCase() || "unknown";
          const type = plan.dataType?.toLowerCase() || "default";
          if (!structured[net]) structured[net] = {};
          if (!structured[net][type]) structured[net][type] = [];
          structured[net][type].push({ plan: plan.dataPlan, price: plan.amount, code: plan.serviceID, validity: plan.validity });
        });
        setPlansData(structured);
      }
    }).catch(console.error).finally(() => setFetching(false));
  }, []);

  // Auto-detect network from phone prefix
  useEffect(() => {
    if (phone.length >= 4) {
      const detected = PREFIX_MAP[phone.slice(0, 4)];
      if (detected && detected !== network) { setNetwork(detected); setDataType(""); setSelectedPlan(null); }
    }
  }, [phone]);

  const dataTypes     = useMemo(() => network ? Object.keys(plansData[network] || {}) : [], [network, plansData]);
  const allPlans      = useMemo(() => (network && dataType) ? (plansData[network]?.[dataType] || []) : [], [network, dataType, plansData]);

  // Quick Buy — apply pending plan once plans for this network/type have loaded
  useEffect(() => {
    if (!pendingPlanCode || !allPlans.length) return;
    const match = allPlans.find(p => p.code === pendingPlanCode);
    if (match) {
      setSelectedPlan(match);
      setPendingPlanCode(null);
    }
  }, [allPlans, pendingPlanCode]);
  const filteredPlans = useMemo(() => search ? allPlans.filter(p => p.plan.toLowerCase().includes(search.toLowerCase()) || String(p.price).includes(search)) : allPlans, [allPlans, search]);

  const canProceed = network && dataType && selectedPlan && phone.length >= 10;

  useEffect(() => { resetIdempotencyKey(); }, [network, selectedPlan, phone]);

  // ── Recipient actions ─────────────────────────────────────────────────────

  const handleSelectRecipient = useCallback((r) => {
    setPhone(r.phone);
    if (r.network) { setNetwork(r.network); setDataType(""); setSelectedPlan(null); }

    // Quick Buy — pre-select last used plan for this recipient
    const last = loadLastPlans()[r.phone];
    if (last) {
      setNetwork(last.network);
      setDataType(last.dataType);
      setPendingPlanCode(last.planCode);
    }
  }, []);

  const handleSaveRecipient = useCallback((name) => {
    if (recipients.length >= MAX_RECIPIENTS) {
      alert(`You can save up to ${MAX_RECIPIENTS} recipients. Remove one first.`);
      return;
    }
    const updated = [
      { id: crypto.randomUUID(), name, phone, network: PREFIX_MAP[phone.slice(0, 4)] || "", savedAt: Date.now() },
      ...recipients,
    ];
    setRecipients(updated);
    persistRecipients(updated);
  }, [phone, recipients]);

  const handleDeleteRecipient = useCallback((id) => {
    const updated = recipients.filter(r => r.id !== id);
    setRecipients(updated);
    persistRecipients(updated);
  }, [recipients]);

  // ── Purchase flow — unchanged from original ───────────────────────────────

  const handleBuyData = async (pinToken) => {
    setLoading(true);
    try {
      const res = await axiosInstance.post(
        "/api/data/purchase",
        { network, dataType, serviceId: selectedPlan.code, phoneNumber: phone, pinToken },
        { headers: { "Idempotency-Key": getIdempotencyKey() } }
      );
      setTransaction({
        status: res.status,
        message: res.data?.message || "Purchase successful",
        reference: res.data?.data?.reference,
        transactionId: res.data?.data?.transactionId,
        amount: res.data?.data?.amount,
      });
      setModalOpen(true);
      emitBalanceUpdate(res.data?.data?.newBalance);
      if (res.status === 200) {
        saveLastPlan(phone, {
          network,
          dataType,
          planCode:  selectedPlan.code,
          planLabel: selectedPlan.plan,
          price:     selectedPlan.price,
        });
      }
      if (res.status === 200) {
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
      if (res.status === 200 && res.data.valid) { await handleBuyData(res.data.pinToken); setPinOpen(false); return true; }
      alert("Incorrect PIN"); return false;
    } catch (err) { alert(err.message); return false; }
  };

  const saveSchedule = async () => {
    console.log("DEBUG:", { schedule, phone, selectedPlan });
    if (!schedule)              { alert("Select schedule"); return; }
    if (!phone)                 { alert("Enter phone number"); return; }
    if (!selectedPlan?.code)   { alert("Select a data plan first"); return; }
    try {
      setLoading(true);
      const payload = { serviceType:"data", phone, planId:selectedPlan.code, schedule, time:scheduleTime };
      console.log("SENDING:", payload);
      const res = await axiosInstance.post("/api/auto-purchase", payload);
      if (res.data?.success) {
        setScheduleSaved(true);
        setTimeout(() => setScheduleSaved(false), 3000);
        alert("✅ Schedule saved!");
      }
    } catch (err) {
      console.error("FRONTEND ERROR:", err);
      alert(err.response?.data?.message || err.message || "Failed to save schedule");
    } finally { setLoading(false); }
  };

  // ── Loading skeleton — identical to original ──────────────────────────────

  if (fetching) return (
    <>
      <SEO
        title="Buy Cheap Data Bundles Nigeria | MTN, Airtel, Glo, 9mobile SME Data – PayStar"
        description="Buy the cheapest MTN, Airtel, Glo and 9mobile data bundles in Nigeria. SME data 500MB for ₦130, 1GB for ₦270, 2GB for ₦490. Corporate and Direct Gifting data. Instant delivery to any number, 24/7."
        canonical="https://paystar.com.ng/data"
        keywords="buy cheap data Nigeria, MTN data bundle price, Airtel data plans cheapest, Glo SME data, 9mobile data bundle, 500MB data Nigeria, 1GB MTN cheap, 2GB Airtel data, buy SME data online Nigeria, instant data delivery Nigeria, PayStar data, cheap internet Nigeria 2025"
        schema={[
          {
            "@context":"https://schema.org","@type":"WebPage",
            name:"Buy Cheap Data Bundles Nigeria – PayStar",url:"https://paystar.com.ng/data",
            description:"Cheapest data bundles for all Nigerian networks. MTN 1GB ₦270, Airtel 2GB ₦520. SME and corporate data instantly delivered.",
            breadcrumb:{"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:"https://paystar.com.ng"},{"@type":"ListItem",position:2,name:"Buy Data",item:"https://paystar.com.ng/data"}]}
          },
          {
            "@context":"https://schema.org","@type":"Service",
            name:"Cheap Data Bundle Nigeria",
            provider:{"@type":"Organization",name:"PayStar",url:"https://paystar.com.ng"},
            serviceType:"Mobile Data Top-Up",
            areaServed:{"@type":"Country",name:"Nigeria"},
            description:"Nigeria's cheapest data bundles for MTN, Airtel, Glo, 9mobile. Instant delivery 24/7.",
            hasOfferCatalog:{
              "@type":"OfferCatalog",name:"Data Bundles",
              itemListElement:[
                {"@type":"Offer",name:"MTN 500MB SME Data",price:"130",priceCurrency:"NGN",description:"MTN 500MB SME data – 30 days validity"},
                {"@type":"Offer",name:"MTN 1GB SME Data",price:"270",priceCurrency:"NGN",description:"MTN 1GB SME data – 30 days validity"},
                {"@type":"Offer",name:"MTN 2GB SME Data",price:"490",priceCurrency:"NGN",description:"MTN 2GB SME data – 30 days validity"},
                {"@type":"Offer",name:"Airtel 1GB Data",price:"280",priceCurrency:"NGN",description:"Airtel 1GB data bundle – 30 days"},
                {"@type":"Offer",name:"Glo 2GB Data",price:"470",priceCurrency:"NGN",description:"Glo 2GB data bundle – 30 days"},
              ]
            }
          }
        ]}
      />
      <div style={{ minHeight:"100vh", background:"var(--bg)", padding:"1.25rem" }}>
        <Skeleton className="h-8 w-40 mb-6" />
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"0.75rem",marginBottom:"1.5rem"}}>
          {[1,2,3,4].map(i=><Skeleton key={i} className="h-20 rounded-xl"/>)}
        </div>
        {Array.from({length:6}).map((_,i)=><Skeleton key={i} className="h-16 mb-3 rounded-xl"/>)}
      </div>
    </>
  );

  // ── Main render ───────────────────────────────────────────────────────────

  return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", paddingBottom:80 }}>

      {/* Header */}
      <div className="page-header">
        <button onClick={() => navigate(-1)} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text2)", padding:4 }}>
          <ArrowLeft size={20}/>
        </button>
        <div>
          <p style={{ fontFamily:"var(--font-display)", fontWeight:700, fontSize:"1rem", color:"var(--text)" }}>Buy Data</p>
          <p style={{ fontSize:"0.72rem", color:"var(--text3)" }}>Fast & Reliable</p>
        </div>
        <div style={{ marginLeft:"auto", display:"flex", gap:"0.5rem" }}>

          {/* ── Saved recipients button (with count badge) ── */}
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

          <button
            onClick={() => setAutoMode(!autoMode)}
            style={{ background: autoMode ? "var(--primary-dim)" : "var(--bg3)", border: autoMode ? "1px solid var(--border2)" : "1px solid var(--border)", borderRadius:"var(--r-sm)", padding:"0.4rem 0.8rem", cursor:"pointer", fontSize:"0.72rem", fontWeight:600, color: autoMode ? "var(--primary-dark)" : "var(--text2)", display:"flex", alignItems:"center", gap:"0.3rem" }}
          >
            <RefreshCw size={13}/> Schedule
          </button>
        </div>
      </div>

      <div style={{ maxWidth:480, margin:"0 auto", padding:"1.25rem" }}>

        {/* ── Network Selection — unchanged ── */}
        <div style={{ marginBottom:"1.5rem" }}>
          <p className="input-label">Select Network</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"0.6rem" }}>
            {NETWORKS.map(n => (
              <button key={n.id} className={`network-btn ${network===n.id?"selected":""}`}
                onClick={() => { setNetwork(n.id); setDataType(""); setSelectedPlan(null); }}>
                <img src={n.logo} alt={n.label} style={{ width:36, height:36, objectFit:"contain", borderRadius:"50%" }} />
                <span>{n.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Phone Number + recipient shortcuts ── */}
        <div style={{ marginBottom:"1.25rem" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"0.4rem" }}>
            <label className="input-label" style={{ margin:0 }}>Phone Number</label>
            {/* Quick-pick link shown only when saved list is non-empty */}
            {recipients.length > 0 && (
              <button
                onClick={() => setSheetOpen(true)}
                style={{ background:"none", border:"none", cursor:"pointer", fontSize:"0.72rem", color:"var(--primary)", fontWeight:600, display:"flex", alignItems:"center", gap:"0.3rem", padding:0 }}
              >
                <BookUser size={12}/> Pick saved
              </button>
            )}
          </div>

          <input
            className="input"
            type="tel"
            placeholder="08012345678"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            maxLength={11}
          />

          {/* Network auto-detect hint — unchanged */}
          {phone.length >= 4 && PREFIX_MAP[phone.slice(0,4)] && (
            <p style={{ fontSize:"0.72rem", color:"var(--success)", marginTop:"0.3rem", display:"flex", alignItems:"center", gap:"0.3rem" }}>
              <CheckCircle2 size={12}/> Detected: {PREFIX_MAP[phone.slice(0,4)]?.toUpperCase()}
            </p>
          )}

          {/* Save / Already-saved row — appears once number is 10+ digits */}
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

        {/* ── Data Type Tabs — unchanged ── */}
        {network && dataTypes.length > 0 && (
          <div style={{ marginBottom:"1.25rem" }}>
            <p className="input-label">Data Type</p>
            <div style={{ display:"flex", gap:"0.5rem", flexWrap:"wrap" }}>
              {dataTypes.map(t => (
                <button key={DATA_TYPE_LABELS[t?.toLowerCase()] || t} onClick={() => { setDataType(t); setSelectedPlan(null); setSearch(""); }}
                  style={{ padding:"0.5rem 1rem", borderRadius:"var(--r-sm)", border: dataType===t ? "2px solid var(--primary)" : "1.5px solid var(--border)", background: dataType===t ? "var(--primary-dim)" : "var(--bg2)", color: dataType===t ? "var(--primary-dark)" : "var(--text2)", fontWeight: dataType===t ? 700 : 400, fontSize:"0.78rem", cursor:"pointer", textTransform:"capitalize", transition:"all 0.2s" }}>
                  {DATA_TYPE_LABELS[t?.toLowerCase()] || t}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Plan Cards — unchanged ── */}
        {dataType && allPlans.length > 0 && (
          <div style={{ marginBottom:"1.5rem" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"0.75rem" }}>
              <p className="input-label" style={{ margin:0 }}>Select Plan</p>
              <div style={{ position:"relative" }}>
                <Search size={13} style={{ position:"absolute", left:8, top:"50%", transform:"translateY(-50%)", color:"var(--text3)" }}/>
                <input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)}
                  style={{ paddingLeft:26, paddingRight:8, paddingTop:6, paddingBottom:6, fontSize:"0.75rem", border:"1.5px solid var(--border)", borderRadius:"var(--r-sm)", background:"var(--bg)", color:"var(--text)", outline:"none", width:120 }}/>
              </div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.6rem", maxHeight:320, overflowY:"auto", paddingRight:2 }}>
              {(() => { const lastPlanCode = loadLastPlans()[phone]?.planCode; return filteredPlans.map((p, i) => (
                <div key={i} className={`plan-card ${selectedPlan?.code===p.code?"selected":""}`}
                  onClick={() => setSelectedPlan(p)}>
                  <div className="plan-size">
                    {p.plan}
                    {p.code === lastPlanCode && (
                      <span style={{ fontSize:"0.6rem", fontWeight:700, color:"var(--primary)", background:"var(--primary-dim)", borderRadius:100, padding:"0.1rem 0.4rem", marginLeft:"0.35rem" }}>
                        Last used
                      </span>
                    )}
                  </div>
                  <div className="plan-price">₦{Number(p.price).toLocaleString()}</div>
                  <div className="plan-validity">{p.validity}</div>
                  {selectedPlan?.code===p.code && <CheckCircle2 size={14} style={{color:"var(--primary)",margin:"0.3rem auto 0"}}/>}
                </div>
              )); })()}
              {filteredPlans.length === 0 && <p style={{gridColumn:"1/-1",textAlign:"center",color:"var(--text3)",fontSize:"0.82rem",padding:"1rem 0"}}>No plans found</p>}
            </div>

            {selectedPlan && (
              <div style={{ background:"var(--primary-dim)", border:"1px solid var(--border2)", borderRadius:"var(--r)", padding:"0.75rem 1rem", marginTop:"0.75rem", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <p style={{ fontWeight:700, color:"var(--primary-dark)", fontSize:"0.88rem" }}>{selectedPlan.plan}</p>
                  <p style={{ fontSize:"0.72rem", color:"var(--text3)" }}>{selectedPlan.validity}</p>
                </div>
                <p style={{ fontFamily:"var(--font-display)", fontWeight:800, color:"var(--primary-dark)", fontSize:"1.1rem" }}>₦{Number(selectedPlan.price).toLocaleString()}</p>
              </div>
            )}
          </div>
        )}

        {/* ── Auto-Schedule — unchanged ── */}
        {autoMode && (
          <div style={{ marginBottom:"1.5rem", background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:"var(--r-lg)", padding:"1.25rem" }}>
            <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1rem" }}>
              <RefreshCw size={16} style={{color:"var(--primary)"}}/>
              <p style={{ fontWeight:700, fontSize:"0.9rem", color:"var(--text)", fontFamily:"var(--font-display)" }}>Auto-Purchase Schedule</p>
            </div>
            <p style={{ fontSize:"0.78rem", color:"var(--text3)", marginBottom:"1rem" }}>Automatically buy this data plan on your preferred schedule.</p>

            <p className="input-label">Frequency</p>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.6rem", marginBottom:"1rem" }}>
              {SCHEDULE_OPTIONS.map(o => (
                <div key={o.id} className={`schedule-card ${schedule===o.id?"active":""}`} onClick={() => setSchedule(o.id)}>
                  <div style={{ fontSize:"1.4rem", marginBottom:"0.25rem" }}>{o.icon}</div>
                  <div style={{ fontWeight:700, fontSize:"0.78rem", color: schedule===o.id ? "var(--primary-dark)" : "var(--text)" }}>{o.label}</div>
                  <div style={{ fontSize:"0.65rem", color:"var(--text3)" }}>{o.desc}</div>
                </div>
              ))}
            </div>

            <label className="input-label">Purchase Time</label>
            <div style={{ display:"flex", alignItems:"center", gap:"0.5rem" }}>
              <Clock size={16} style={{color:"var(--text3)"}}/>
              <input type="time" value={scheduleTime} onChange={e=>setScheduleTime(e.target.value)} className="input" style={{ flex:1 }}/>
            </div>

            <button
              onClick={saveSchedule}
              disabled={loading}
              className="btn btn-secondary"
              style={{ width:"100%", marginTop:"1rem", justifyContent:"center" }}
            >
              {loading ? <>Saving...</> : scheduleSaved ? <><CheckCircle2 size={16}/> Schedule Saved!</> : <><RefreshCw size={16}/> Save Schedule</>}
            </button>
          </div>
        )}

        {/* ── Buy Button — unchanged ── */}
        <button
          onClick={() => { if (!canProceed) { alert("Please fill all fields"); return; } setConfirmOpen(true); }}
          disabled={loading || !canProceed}
          className="btn btn-primary btn-lg"
          style={{ width:"100%", justifyContent:"center" }}
        >
          {loading ? <><span className="spinner"/> Processing...</> : `Buy ${selectedPlan ? selectedPlan.plan : "Data"} — ₦${selectedPlan ? Number(selectedPlan.price).toLocaleString() : "0"}`}
        </button>
      </div>

      {/* ── Overlays ── */}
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
        network={PREFIX_MAP[phone.slice(0, 4)] || ""}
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
          type:    "Data Purchase",
          network: network?.toUpperCase(),
          phone,
          plan:    selectedPlan?.plan,
          amount:  selectedPlan?.price,
        } : null}
      />
      <PinModal open={pinOpen} onClose={() => setPinOpen(false)} onSubmit={verifyPin} />
      <BottomNav active="home" />
    </div>
  );
};

export default BuyDataForm;
