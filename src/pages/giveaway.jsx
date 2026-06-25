import React, {
  useState, useEffect, useContext, useCallback, useRef,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Gift, Clock, Users, CheckCircle2, AlertCircle,
  Sparkles, ArrowLeft, History, Loader2, Trophy,
  ChevronRight, Lock, Phone, Wifi, Zap, Wallet,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import {
  fetchActiveCampaign,
  claimCampaign,
  fetchClaimHistory,
} from "../api/giveawayApi.js";
import { getDeviceId } from "../utils/deviceId.js";
import SEOHead from "../components/ui/seo.jsx";
import { BottomNav } from "../components/dashboard/BottomNav.jsx";
import { emitBalanceUpdate } from "../context/balanceEvents.js";

// ── Constants ─────────────────────────────────────────────────────────────

const NETWORKS = [
  { id: "mtn",     label: "MTN",     logo: "https://ella.ng/assets/images/icons/mtn.png",     color: "#FFCC00" },
  { id: "airtel",  label: "Airtel",  logo: "https://ella.ng/assets/images/icons/airtel.png",  color: "#FF0000" },
  { id: "glo",     label: "Glo",     logo: "https://ella.ng/assets/images/icons/glo.png",     color: "#00A86B" },
  { id: "mobile9", label: "9mobile", logo: "https://ella.ng/assets/images/icons/9mobile.png", color: "#006600" },
];

// ── Helpers ───────────────────────────────────────────────────────────────

const fmt = (n) =>
  `₦${Number(n || 0).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

const timeLeft = (endTime) => {
  const diff = new Date(endTime).getTime() - Date.now();
  if (diff <= 0) return null;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  if (h > 48) return `${Math.floor(h / 24)}d left`;
  if (h > 0)  return `${h}h ${m}m left`;
  if (m > 0)  return `${m}m ${s}s left`;
  return `${s}s left`;
};

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-NG", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

const rewardTypeLabel = (type) => {
  if (type === "AIRTIME")       return "Airtime";
  if (type === "DATA")          return "Data Bundle";
  if (type === "WALLET_CREDIT") return "Wallet Credit";
  return "Reward";
};

const rewardTypeIcon = (type) => {
  if (type === "AIRTIME") return <Phone size={18} color="#fff" />;
  if (type === "DATA")    return <Wifi size={18} color="#fff" />;
  return <Wallet size={18} color="#fff" />;
};

const fulfillmentBadge = (status) => {
  if (status === "delivered") return { label: "Delivered", color: "var(--success)", bg: "var(--success-bg)" };
  if (status === "pending")   return { label: "Pending",   color: "#F59E0B",        bg: "rgba(245,158,11,0.12)" };
  return                              { label: "Failed",   color: "var(--error)",   bg: "rgba(239,68,68,0.1)" };
};

// ── Skeleton loader ───────────────────────────────────────────────────────
const CampaignSkeleton = () => (
  <div style={{
    background: "var(--bg2)", borderRadius: "var(--r-xl)",
    padding: "2rem 1.5rem", border: "1px solid var(--border)",
  }}>
    <div className="skeleton" style={{ height: 20, width: "40%", marginBottom: 16, borderRadius: "var(--r-sm)" }} />
    <div className="skeleton" style={{ height: 56, width: "65%", marginBottom: 12, borderRadius: "var(--r)" }} />
    <div className="skeleton" style={{ height: 14, width: "90%", marginBottom: 8, borderRadius: "var(--r-sm)" }} />
    <div className="skeleton" style={{ height: 14, width: "75%", marginBottom: 28, borderRadius: "var(--r-sm)" }} />
    <div className="skeleton" style={{ height: 52, borderRadius: "var(--r-lg)" }} />
  </div>
);

// ── Progress bar ──────────────────────────────────────────────────────────
const ClaimProgress = ({ claimed, total }) => {
  const pct = total > 0 ? Math.min((claimed / total) * 100, 100) : 0;
  const remaining = Math.max(total - claimed, 0);
  return (
    <div style={{ marginTop: "1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
        <span style={{ fontSize: "0.78rem", color: "var(--text3)", fontWeight: 500 }}>
          {claimed.toLocaleString()} claimed
        </span>
        <span style={{
          fontSize: "0.78rem", fontWeight: 700,
          color: remaining <= 10 ? "var(--error)" : "var(--primary)",
        }}>
          {remaining.toLocaleString()} left
        </span>
      </div>
      <div style={{ height: 8, background: "var(--bg3)", borderRadius: 100, overflow: "hidden" }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          style={{
            height: "100%", borderRadius: 100,
            background: remaining <= 10
              ? "linear-gradient(90deg, var(--error), #FF6B6B)"
              : "linear-gradient(90deg, var(--primary), #FB923C)",
          }}
        />
      </div>
    </div>
  );
};

// ── Confetti burst ────────────────────────────────────────────────────────
const Confetti = () => {
  const items = Array.from({ length: 18 }, (_, i) => i);
  const colors = ["#F97316", "#FB923C", "#FCD34D", "#34D399", "#60A5FA", "#A78BFA"];
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {items.map((i) => (
        <motion.div
          key={i}
          initial={{ x: "50%", y: "50%", opacity: 1, scale: 0 }}
          animate={{
            x: `${Math.random() * 200 - 50}%`,
            y: `${Math.random() * -150 - 20}%`,
            opacity: 0,
            scale: Math.random() * 1.5 + 0.5,
            rotate: Math.random() * 720 - 360,
          }}
          transition={{ duration: 1.4 + Math.random() * 0.6, ease: "easeOut" }}
          style={{
            position: "absolute", width: 8, height: 8,
            borderRadius: Math.random() > 0.5 ? "50%" : 2,
            background: colors[i % colors.length],
            top: "50%", left: "50%",
          }}
        />
      ))}
    </div>
  );
};

// ── Network selector ──────────────────────────────────────────────────────
const NetworkSelector = ({ value, onChange, disabled }) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.5rem", marginBottom: "1rem" }}>
    {NETWORKS.map((net) => {
      const selected = value === net.id;
      return (
        <button
          key={net.id}
          onClick={() => onChange(net.id)}
          disabled={disabled}
          style={{
            border: selected ? `2px solid ${net.color}` : "1.5px solid var(--border)",
            borderRadius: "var(--r)",
            padding: "0.5rem 0.25rem",
            background: selected ? `${net.color}15` : "var(--bg3)",
            cursor: disabled ? "not-allowed" : "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "0.3rem",
            transition: "all 0.15s",
            opacity: disabled ? 0.5 : 1,
          }}
        >
          <img src={net.logo} alt={net.label} style={{ width: 28, height: 28, objectFit: "contain" }} />
          <span style={{ fontSize: "0.65rem", fontWeight: 700, color: selected ? net.color : "var(--text3)" }}>
            {net.label}
          </span>
        </button>
      );
    })}
  </div>
);

// ── Phone input ───────────────────────────────────────────────────────────
const PhoneInput = ({ value, onChange, disabled, label }) => (
  <div style={{ marginBottom: "1rem" }}>
    <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text2)", display: "block", marginBottom: "0.4rem" }}>
      {label || "Recipient Phone Number"}
    </label>
    <div style={{
      display: "flex", alignItems: "center", gap: "0.5rem",
      background: "var(--bg3)", borderRadius: "var(--r)",
      border: "1.5px solid var(--border)", padding: "0 0.75rem",
    }}>
      <Phone size={15} style={{ color: "var(--text3)", flexShrink: 0 }} />
      <input
        type="tel"
        inputMode="numeric"
        placeholder="e.g. 08012345678"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 11))}
        disabled={disabled}
        style={{
          flex: 1, background: "none", border: "none", outline: "none",
          padding: "0.75rem 0", fontSize: "0.9rem", color: "var(--text)",
          fontFamily: "var(--font-body)", opacity: disabled ? 0.5 : 1,
        }}
      />
    </div>
  </div>
);

// ── Reward-type-aware claim form ──────────────────────────────────────────
const ClaimForm = ({
  campaign,
  phone, setPhone,
  network, setNetwork,
  disabled,
}) => {
  const type = campaign?.reward_type;

  if (type === "WALLET_CREDIT") {
    return (
      <div style={{
        background: "var(--primary-dim)", borderRadius: "var(--r)",
        border: "1px solid var(--border2)",
        padding: "0.875rem 1rem",
        display: "flex", alignItems: "center", gap: "0.75rem",
        marginBottom: "1.25rem",
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: "var(--r-sm)", flexShrink: 0,
          background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Wallet size={18} color="#fff" />
        </div>
        <div>
          <p style={{ fontSize: "0.72rem", color: "var(--text3)", fontWeight: 500, marginBottom: 2 }}>
            You will receive
          </p>
          <p style={{
            fontSize: "1.4rem", fontWeight: 800, color: "var(--primary)",
            fontFamily: "var(--font-display)", lineHeight: 1,
          }}>
            {fmt(campaign.reward_amount)}
          </p>
          <p style={{ fontSize: "0.72rem", color: "var(--text3)", marginTop: 2 }}>
            Credited instantly to your PayStar wallet
          </p>
        </div>
      </div>
    );
  }

  if (type === "AIRTIME") {
    return (
      <div style={{ marginBottom: "0.25rem" }}>
        <div style={{
          background: "var(--primary-dim)", borderRadius: "var(--r)",
          border: "1px solid var(--border2)", padding: "0.75rem 1rem",
          display: "flex", alignItems: "center", gap: "0.75rem",
          marginBottom: "1rem",
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: "var(--r-sm)", flexShrink: 0,
            background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Phone size={16} color="#fff" />
          </div>
          <div>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)", fontWeight: 500, marginBottom: 2 }}>
              Free Airtime — {fmt(campaign.reward_amount)}
            </p>
            <p style={{ fontSize: "0.78rem", color: "var(--text2)", fontWeight: 600 }}>
              Enter the phone number you want the airtime sent to
            </p>
          </div>
        </div>

        <p style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text2)", marginBottom: "0.5rem" }}>
          Select Network
        </p>
        <NetworkSelector value={network} onChange={setNetwork} disabled={disabled} />

        <PhoneInput value={phone} onChange={setPhone} disabled={disabled} />
      </div>
    );
  }

  if (type === "DATA") {
    const planLabel   = campaign.data_plan?.label   || "Data Bundle";
    const planNetwork = campaign.data_plan?.network || "";
    return (
      <div style={{ marginBottom: "0.25rem" }}>
        <div style={{
          background: "var(--primary-dim)", borderRadius: "var(--r)",
          border: "1px solid var(--border2)", padding: "0.75rem 1rem",
          display: "flex", alignItems: "center", gap: "0.75rem",
          marginBottom: "1rem",
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: "var(--r-sm)", flexShrink: 0,
            background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Wifi size={16} color="#fff" />
          </div>
          <div>
            <p style={{ fontSize: "0.72rem", color: "var(--text3)", fontWeight: 500, marginBottom: 2 }}>
              Free Data Bundle
            </p>
            <p style={{ fontSize: "0.88rem", color: "var(--primary)", fontWeight: 700, fontFamily: "var(--font-display)" }}>
              {planLabel} {planNetwork ? `(${planNetwork})` : ""}
            </p>
          </div>
        </div>

        <p style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text2)", marginBottom: "0.5rem" }}>
          Select Network
        </p>
        <NetworkSelector value={network} onChange={setNetwork} disabled={disabled} />

        <PhoneInput value={phone} onChange={setPhone} disabled={disabled} label="Recipient Phone Number" />
      </div>
    );
  }

  return null;
};

// ── Claim history row ─────────────────────────────────────────────────────
const ClaimRow = ({ claim }) => {
  const badge = fulfillmentBadge(claim.fulfillment_status || "delivered");
  return (
    <div style={{
      display: "flex", gap: "0.875rem", padding: "0.875rem 1rem",
      background: "var(--bg2)", borderRadius: "var(--r)",
      border: "1px solid var(--border)", marginBottom: "0.5rem",
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: "var(--r-sm)", flexShrink: 0,
        background: "var(--primary-dim)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Trophy size={16} style={{ color: "var(--primary)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontWeight: 700, fontSize: "0.83rem", color: "var(--text)",
          marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>
          {claim.campaign?.title || "Giveaway"}
        </p>
        <p style={{ fontSize: "0.73rem", color: "var(--text3)" }}>
          {formatDate(claim.createdAt)}
        </p>
        {claim.phone_number && (
          <p style={{ fontSize: "0.72rem", color: "var(--text3)", marginTop: 2 }}>
            → {claim.phone_number}
          </p>
        )}
        <span style={{
          display: "inline-block", marginTop: 4,
          fontSize: "0.65rem", fontWeight: 700,
          color: badge.color, background: badge.bg,
          borderRadius: 100, padding: "0.15rem 0.5rem",
        }}>
          {rewardTypeLabel(claim.reward_type || "WALLET_CREDIT")} · {badge.label}
        </span>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0, alignSelf: "center" }}>
        <p style={{ fontSize: "0.88rem", fontWeight: 800, color: "var(--primary)", fontFamily: "var(--font-display)" }}>
          +{fmt(claim.amount_credited)}
        </p>
      </div>
    </div>
  );
};

// ── How It Works — dynamic by reward type ────────────────────────────────
const HowItWorks = ({ rewardType }) => {
  const steps = {
    WALLET_CREDIT: [
      { emoji: "🔐", text: "Log in to your PayStar account" },
      { emoji: "🎁", text: 'Hit "Claim Your Reward" while slots remain' },
      { emoji: "⚡", text: "Wallet is credited instantly" },
      { emoji: "🛍️", text: "Use your balance for data, airtime, or cable" },
    ],
    AIRTIME: [
      { emoji: "🔐", text: "Log in to your PayStar account" },
      { emoji: "📱", text: "Select your network and enter a phone number" },
      { emoji: "🎁", text: 'Hit "Claim Your Reward"' },
      { emoji: "⚡", text: "Airtime is delivered automatically" },
    ],
    DATA: [
      { emoji: "🔐", text: "Log in to your PayStar account" },
      { emoji: "📱", text: "Enter the phone number you want the data sent to" },
      { emoji: "🎁", text: 'Hit "Claim Your Reward"' },
      { emoji: "🌐", text: "Data bundle is delivered automatically" },
    ],
  };

  const activeSteps = steps[rewardType] || steps.WALLET_CREDIT;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      style={{
        marginTop: "1.25rem",
        background: "var(--bg2)", borderRadius: "var(--r-xl)",
        padding: "1.25rem 1.5rem", border: "1px solid var(--border)",
      }}
    >
      <h3 style={{
        fontFamily: "var(--font-display)", fontWeight: 700,
        fontSize: "0.9rem", color: "var(--text)", marginBottom: "1rem",
      }}>
        How It Works
      </h3>
      {activeSteps.map(({ emoji, text }, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: "0.75rem",
          marginBottom: i < activeSteps.length - 1 ? "0.6rem" : 0,
        }}>
          <span style={{ fontSize: "1.1rem", width: 24, textAlign: "center", flexShrink: 0 }}>
            {emoji}
          </span>
          <p style={{ fontSize: "0.82rem", color: "var(--text2)", lineHeight: 1.4 }}>
            {text}
          </p>
        </div>
      ))}
    </motion.div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────
const GiveawayPage = () => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const toast    = useToast();

  const [campaign, setCampaign]       = useState(null);
  const [loading, setLoading]         = useState(true);
  const [claiming, setClaiming]       = useState(false);
  const [claimed, setClaimed]         = useState(false);
  const [claimedMsg, setClaimedMsg]   = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory]         = useState([]);
  const [histLoading, setHistLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [timer, setTimer]             = useState("");
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);

  // Reward-type-specific form state
  const [phone, setPhone]     = useState("");
  const [network, setNetwork] = useState("");

  const claimRef    = useRef(false);
  const intervalRef = useRef(null);

  // ── Load active campaign ─────────────────────────────────────────────────
  const loadCampaign = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchActiveCampaign();
      setCampaign(data.campaign || null);
      // Reset form state when campaign changes
      setPhone("");
      setNetwork("");
      setClaimed(false);
      setAlreadyClaimed(false);
    } catch {
      setCampaign(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCampaign(); }, [loadCampaign]);

  // ── Countdown timer ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!campaign?.end_time) return;
    const tick = () => setTimer(timeLeft(campaign.end_time) || "Ended");
    tick();
    intervalRef.current = setInterval(tick, 1000);
    return () => clearInterval(intervalRef.current);
  }, [campaign?.end_time]);

  // ── Check if user already claimed ───────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated || !campaign) return;
    fetchClaimHistory()
      .then(({ claims }) => {
        const already = claims.some(
          (c) => c.campaign?._id === campaign._id || c.campaign === campaign._id
        );
        setAlreadyClaimed(already);
      })
      .catch(() => {});
  }, [isAuthenticated, campaign]);

  // ── Validate form before claim ──────────────────────────────────────────
  const validateForm = () => {
    const type = campaign?.reward_type;
    if (type === "AIRTIME" || type === "DATA") {
      if (!phone || phone.length < 10) {
        toast.error("Phone Required", "Please enter a valid phone number.");
        return false;
      }
      if (!network) {
        toast.error("Network Required", "Please select a network.");
        return false;
      }
    }
    return true;
  };

  // ── Claim handler ────────────────────────────────────────────────────────
  const handleClaim = async () => {
    if (claimRef.current || claiming || claimed || alreadyClaimed) return;

    if (!isAuthenticated) {
      toast.info("Login required", "Please log in to claim your reward.");
      navigate("/login");
      return;
    }

    if (!validateForm()) return;

    claimRef.current = true;
    setClaiming(true);

    try {
      const deviceId = getDeviceId();
      const payload  = { device_id: deviceId };

      const type = campaign?.reward_type;
      if (type === "AIRTIME" || type === "DATA") {
        payload.phone_number = phone;
        payload.network      = network;
      }

      const data = await claimCampaign(payload);

      setClaimed(true);
      setAlreadyClaimed(true);
      setClaimedMsg(data.message);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2000);

      // Update slots on local campaign state
      if (campaign) {
        setCampaign((prev) => ({
          ...prev,
          claimed_count:   (prev.claimed_count || 0) + 1,
          slots_remaining: data.slots_remaining,
        }));
      }

      // If wallet was credited, emit balance update
      if (type === "WALLET_CREDIT") {
        // balance will be updated server-side; trigger a refresh via event
        emitBalanceUpdate();
      }

      toast.success("🎉 Reward Claimed!", data.message);
    } catch (err) {
      const msg = err?.response?.data?.message || "Something went wrong. Please try again.";
      toast.error("Claim Failed", msg);
      if (err?.response?.status === 409) setAlreadyClaimed(true);
    } finally {
      setClaiming(false);
      claimRef.current = false;
    }
  };

  // ── Load history ─────────────────────────────────────────────────────────
  const loadHistory = async () => {
    if (!isAuthenticated) {
      toast.info("Login required", "Please log in to view your history.");
      return;
    }
    setShowHistory((prev) => {
      if (prev) return false; // toggle off
      return true;
    });
    if (history.length > 0) return;
    setHistLoading(true);
    try {
      const data = await fetchClaimHistory();
      setHistory(data.claims || []);
    } catch {
      toast.error("Error", "Couldn't load your claim history.");
    } finally {
      setHistLoading(false);
    }
  };

  // ── Derive button/form state ─────────────────────────────────────────────
  const type = campaign?.reward_type;
  const formReady = type === "WALLET_CREDIT"
    ? true
    : phone.length >= 10 && network;

  const isDisabled = claiming || claimed || alreadyClaimed ||
    !campaign || campaign.slots_remaining === 0;

  const buttonLabel = () => {
    if (claiming)               return <><Loader2 size={16} style={{ animation: "ps-spin 0.7s linear infinite" }} /> Claiming…</>;
    if (claimed || alreadyClaimed) return <><CheckCircle2 size={16} /> Already Claimed</>;
    if (!campaign || campaign.slots_remaining === 0) return "All Slots Taken";
    if (!isAuthenticated)       return <><Lock size={14} /> Login to Claim</>;
    if (!formReady)             return "Fill in details to claim";
    return <><Sparkles size={15} /> Claim Your Reward</>;
  };

  // ── Success banner message ───────────────────────────────────────────────
  const successBannerText = () => {
    if (claimed && claimedMsg) return claimedMsg;
    if (alreadyClaimed)        return "You have already claimed this giveaway.";
    return "";
  };

  // ── Header subtitle by reward type ──────────────────────────────────────
  const headerSubtitle = () => {
    if (!campaign) return "Free rewards — claim before it's gone!";
    if (type === "AIRTIME") return `Free ₦${campaign.reward_amount} airtime — claim yours now!`;
    if (type === "DATA")    return `Free data bundle — ${campaign.data_plan?.label || "claim yours now!"}`;
    return `Free ₦${campaign.reward_amount} wallet credit — claim before it's gone!`;
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <SEOHead title="Giveaway — PayStar" />

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)",
        padding: "3.5rem 1.25rem 5rem",
      }}>
        <div style={{ maxWidth: 480, margin: "0 auto" }}>
          <button
            onClick={() => navigate("/app")}
            style={{
              background: "rgba(255,255,255,0.15)", border: "none",
              borderRadius: "var(--r-sm)", padding: "0.4rem 0.75rem",
              color: "#fff", fontSize: "0.82rem", cursor: "pointer",
              display: "flex", alignItems: "center", gap: "0.4rem",
              marginBottom: "1.5rem",
            }}
          >
            <ArrowLeft size={14} /> Back
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
            <div style={{
              width: 44, height: 44, borderRadius: "var(--r)",
              background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Gift size={22} color="#fff" />
            </div>
            <div>
              <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.75rem", fontWeight: 500 }}>
                PayStar
              </p>
              <h1 style={{
                color: "#fff", fontSize: "1.5rem", fontWeight: 800,
                fontFamily: "var(--font-display)", lineHeight: 1.1,
              }}>
                Giveaway
              </h1>
            </div>
          </div>

          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.85rem", marginTop: "0.5rem" }}>
            {headerSubtitle()}
          </p>
        </div>
      </div>

      {/* Content */}
      <div style={{
        maxWidth: 480, margin: "0 auto",
        padding: "0 1.25rem 2rem",
        position: "relative", zIndex: 2, marginTop: "-3rem",
      }}>

        {/* Campaign card */}
        {loading ? (
          <CampaignSkeleton />
        ) : !campaign ? (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: "var(--bg2)", borderRadius: "var(--r-xl)",
              padding: "2.5rem 1.5rem", border: "1px solid var(--border)",
              textAlign: "center",
            }}
          >
            <div style={{
              width: 60, height: 60, borderRadius: "50%",
              background: "var(--bg3)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 1rem",
            }}>
              <Gift size={26} style={{ color: "var(--text3)" }} />
            </div>
            <p style={{
              fontFamily: "var(--font-display)", fontWeight: 700,
              fontSize: "1.1rem", color: "var(--text)", marginBottom: "0.4rem",
            }}>
              No Active Giveaway
            </p>
            <p style={{ fontSize: "0.83rem", color: "var(--text3)", lineHeight: 1.5 }}>
              Check back soon — the next giveaway campaign will appear here when it launches.
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "relative",
              background: "var(--bg2)", borderRadius: "var(--r-xl)",
              border: "1px solid var(--border)",
              boxShadow: "var(--shadow-lg)",
              overflow: "hidden",
            }}
          >
            {/* Top accent line */}
            <div style={{
              height: 4,
              background: "linear-gradient(90deg, var(--primary), #FB923C, var(--primary))",
            }} />

            <div style={{ padding: "1.5rem" }}>
              {/* Status & timer */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <span style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  background: "var(--success-bg)", color: "var(--success)",
                  borderRadius: 100, padding: "0.2rem 0.6rem",
                  fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em",
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)", display: "inline-block", animation: "pulse-ring 2s infinite" }} />
                  Live
                </span>

                {/* Reward type badge */}
                <span style={{
                  display: "inline-flex", alignItems: "center", gap: 4,
                  background: "var(--primary-dim)", color: "var(--primary)",
                  borderRadius: 100, padding: "0.2rem 0.6rem",
                  fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.04em",
                }}>
                  {rewardTypeLabel(type)}
                </span>

                {timer && (
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: 4,
                    fontSize: "0.75rem", color: "var(--text3)", fontWeight: 500,
                    marginLeft: "auto",
                  }}>
                    <Clock size={12} /> {timer}
                  </span>
                )}
              </div>

              {/* Title + description */}
              <h2 style={{
                fontFamily: "var(--font-display)", fontWeight: 800,
                fontSize: "1.3rem", color: "var(--text)",
                lineHeight: 1.25, marginBottom: "0.5rem",
              }}>
                {campaign.title}
              </h2>

              <p style={{
                fontSize: "0.83rem", color: "var(--text2)", lineHeight: 1.55,
                marginBottom: "1.25rem",
              }}>
                {campaign.description}
              </p>

              {/* Slots progress */}
              <ClaimProgress
                claimed={campaign.claimed_count}
                total={campaign.total_winners}
              />

              <div style={{
                display: "flex", alignItems: "center", gap: "0.35rem",
                marginTop: "0.5rem", marginBottom: "1.5rem",
              }}>
                <Users size={13} style={{ color: "var(--text3)" }} />
                <span style={{ fontSize: "0.75rem", color: "var(--text3)" }}>
                  {campaign.total_winners.toLocaleString()} total winners
                </span>
              </div>

              {/* Reward-type-aware claim form */}
              {!alreadyClaimed && !claimed && (
                <ClaimForm
                  campaign={campaign}
                  phone={phone}
                  setPhone={setPhone}
                  network={network}
                  setNetwork={setNetwork}
                  disabled={claiming || !isAuthenticated}
                />
              )}

              {/* Claim button */}
              <div style={{ position: "relative" }}>
                <AnimatePresence>
                  {showConfetti && <Confetti />}
                </AnimatePresence>

                <motion.button
                  whileTap={isDisabled || !formReady ? {} : { scale: 0.97 }}
                  onClick={handleClaim}
                  disabled={isDisabled || !formReady}
                  style={{
                    width: "100%",
                    padding: "0.9rem 1rem",
                    borderRadius: "var(--r-lg)",
                    border: "none",
                    fontSize: "0.92rem",
                    fontWeight: 700,
                    fontFamily: "var(--font-display)",
                    cursor: (isDisabled || !formReady) ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                    transition: "background 0.2s, opacity 0.2s",
                    background: (claimed || alreadyClaimed)
                      ? "var(--success-bg)"
                      : (isDisabled || !formReady)
                        ? "var(--bg3)"
                        : "linear-gradient(135deg, var(--primary), var(--primary-dark))",
                    color: (claimed || alreadyClaimed)
                      ? "var(--success)"
                      : (isDisabled || !formReady)
                        ? "var(--text3)"
                        : "#fff",
                    boxShadow: (isDisabled || !formReady) ? "none" : "var(--shadow-orange)",
                  }}
                >
                  {buttonLabel()}
                </motion.button>
              </div>

              {/* Fine print */}
              <p style={{
                fontSize: "0.72rem", color: "var(--text3)", textAlign: "center",
                marginTop: "0.875rem", lineHeight: 1.5,
              }}>
                {type === "WALLET_CREDIT"
                  ? "One claim per account, per phone number, and per device. Credited instantly to your wallet."
                  : "One claim per account and per device. The phone number you enter will receive the reward."}
              </p>
            </div>

            {/* Success / already claimed banner */}
            <AnimatePresence>
              {(claimed || alreadyClaimed) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{
                    padding: "0.875rem 1.5rem 1.25rem",
                    borderTop: "1px solid var(--border)",
                    background: "var(--success-bg)",
                    display: "flex", alignItems: "flex-start", gap: "0.75rem",
                  }}
                >
                  <CheckCircle2 size={18} style={{ color: "var(--success)", flexShrink: 0, marginTop: 1 }} />
                  <p style={{ fontSize: "0.82rem", color: "var(--success)", fontWeight: 600, lineHeight: 1.5 }}>
                    {successBannerText()}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* How It Works */}
        <HowItWorks rewardType={type || "WALLET_CREDIT"} />

        {/* History section */}
        {isAuthenticated && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ marginTop: "1.25rem" }}
          >
            <button
              onClick={loadHistory}
              style={{
                width: "100%",
                background: "var(--bg2)", borderRadius: "var(--r-xl)",
                border: "1px solid var(--border)",
                padding: "1rem 1.5rem",
                display: "flex", alignItems: "center", gap: "0.75rem",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div style={{
                width: 38, height: 38, borderRadius: "var(--r-sm)", flexShrink: 0,
                background: "var(--primary-dim)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <History size={16} style={{ color: "var(--primary)" }} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{
                  fontFamily: "var(--font-display)", fontWeight: 700,
                  fontSize: "0.88rem", color: "var(--text)",
                }}>
                  My Claim History
                </p>
                <p style={{ fontSize: "0.76rem", color: "var(--text3)", marginTop: 2 }}>
                  View all your past giveaway rewards
                </p>
              </div>
              <ChevronRight
                size={16}
                style={{
                  color: "var(--text3)", flexShrink: 0,
                  transform: showHistory ? "rotate(90deg)" : "rotate(0deg)",
                  transition: "transform 0.2s",
                }}
              />
            </button>

            <AnimatePresence>
              {showHistory && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ marginTop: "0.75rem", overflow: "hidden" }}
                >
                  {histLoading ? (
                    [1, 2].map((k) => (
                      <div key={k} style={{
                        display: "flex", gap: "0.875rem", padding: "0.875rem 1rem",
                        background: "var(--bg2)", borderRadius: "var(--r)",
                        border: "1px solid var(--border)", marginBottom: "0.5rem",
                      }}>
                        <div className="skeleton" style={{ width: 40, height: 40, borderRadius: "var(--r-sm)", flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <div className="skeleton" style={{ height: 13, width: "55%", marginBottom: 8, borderRadius: 6 }} />
                          <div className="skeleton" style={{ height: 11, width: "35%", borderRadius: 6 }} />
                        </div>
                        <div className="skeleton" style={{ width: 60, height: 13, borderRadius: 6, alignSelf: "center" }} />
                      </div>
                    ))
                  ) : history.length === 0 ? (
                    <div style={{
                      textAlign: "center", padding: "1.5rem",
                      background: "var(--bg2)", borderRadius: "var(--r)",
                      border: "1px solid var(--border)",
                    }}>
                      <AlertCircle size={24} style={{ color: "var(--text3)", marginBottom: 8 }} />
                      <p style={{ fontSize: "0.82rem", color: "var(--text3)" }}>
                        No claims yet — be the first!
                      </p>
                    </div>
                  ) : (
                    history.map((c) => <ClaimRow key={c._id} claim={c} />)
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <BottomNav active="giveaway" />

      <style>{`
        @keyframes ps-spin { to { transform: rotate(360deg); } }
        @keyframes pulse-ring {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }
      `}</style>
    </>
  );
};

export default GiveawayPage;
