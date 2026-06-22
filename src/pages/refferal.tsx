import React, { useEffect, useState, useContext, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { AuthContext } from "../context/authContext.jsx";
import axiosInstance from "../api/utilities.jsx";

// ── Inline icons ─────────────────────────────────────────────
const IconCopy   = () => <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>;
const IconCheck  = () => <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>;
const IconShare  = () => <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>;
const IconUsers  = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>;
const IconZap    = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
const IconWallet = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M20 12V8H6a2 2 0 01-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/><path d="M18 12a2 2 0 000 4h4v-4z"/></svg>;
const IconGift   = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z"/></svg>;
const IconStar   = () => <svg width="12" height="12" fill="#F0A500" stroke="#F0A500" strokeWidth="1" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const IconTrend  = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>;

const fmt = (n: any) => `₦${Number(n || 0).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

// ── Floating particle ────────────────────────────────────────
const Particle = ({ delay, x, size, color }: any) => (
  <motion.div
    style={{
      position: "absolute", bottom: -10, left: `${x}%`,
      width: size, height: size, borderRadius: "50%",
      background: color, pointerEvents: "none", zIndex: 0,
    }}
    animate={{ y: [-0, -120, -200], opacity: [0, 0.7, 0], scale: [0.5, 1, 0.3] }}
    transition={{ duration: 4 + Math.random() * 3, delay, repeat: Infinity, ease: "easeOut" }}
  />
);

// ── Animated counter ─────────────────────────────────────────
const Counter = ({ to, prefix = "", suffix = "", decimals = 0 }: any) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const dur = 1600;
    const steps = 60;
    const inc = to / steps;
    let cur = 0;
    const t = setInterval(() => {
      cur = Math.min(cur + inc, to);
      setVal(cur);
      if (cur >= to) clearInterval(t);
    }, dur / steps);
    return () => clearInterval(t);
  }, [to]);
  const display = decimals > 0
    ? val.toLocaleString("en-NG", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : Math.floor(val).toLocaleString("en-NG");
  return <>{prefix}{display}{suffix}</>;
};

// ── Status pill ──────────────────────────────────────────────
const StatusPill = ({ status }: any) => {
  const map: any = {
    pending:  { bg: "rgba(240,165,0,0.1)",   color: "#F0A500",  dot: "#F0A500",  label: "Pending"  },
    active:   { bg: "rgba(0,229,160,0.1)",   color: "#00E5A0",  dot: "#00E5A0",  label: "Active"   },
    rewarded: { bg: "rgba(129,140,248,0.12)", color: "#818cf8", dot: "#818cf8",  label: "Rewarded" },
  };
  const s = map[status] || map.pending;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: s.bg, color: s.color,
      border: `1px solid ${s.color}30`,
      borderRadius: 20, padding: "0.22rem 0.7rem",
      fontSize: "0.68rem", fontWeight: 800, letterSpacing: "0.08em",
      textTransform: "uppercase",
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: s.dot, display: "inline-block" }} />
      {s.label}
    </span>
  );
};

// ── Stat card ────────────────────────────────────────────────
const StatCard = ({ icon, label, value, numericValue, isCurrency, delay }: any) => {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        position: "relative", overflow: "hidden",
        background: "rgba(255,255,255,0.03)",
        border: `1px solid ${hovered ? "rgba(240,165,0,0.25)" : "rgba(255,255,255,0.07)"}`,
        borderRadius: 20, padding: "1.4rem 1.5rem",
        cursor: "default", transition: "border-color 0.3s",
      }}
    >
      {/* Corner glow */}
      <motion.div
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{
          position: "absolute", top: -40, right: -40,
          width: 100, height: 100,
          background: "radial-gradient(circle, rgba(240,165,0,0.15), transparent 70%)",
          borderRadius: "50%", pointerEvents: "none",
        }}
      />
      <div style={{
        width: 38, height: 38, borderRadius: 12, marginBottom: "1rem",
        background: "rgba(240,165,0,0.1)",
        border: "1px solid rgba(240,165,0,0.15)",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "#F0A500",
      }}>
        {icon}
      </div>
      <div style={{
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: "1.8rem", letterSpacing: "0.03em",
        color: "#fff", lineHeight: 1, marginBottom: "0.35rem",
      }}>
        {isCurrency
          ? <Counter to={numericValue} prefix="₦" decimals={2} />
          : <Counter to={numericValue} />
        }
      </div>
      <div style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.4)", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
        {label}
      </div>
    </motion.div>
  );
};

// ── Main ─────────────────────────────────────────────────────
export default function ReferralPage() {
  const { user } = useContext(AuthContext);
  const [data, setData]       = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied]   = useState(false);
  const [tab, setTab]         = useState("referrals");
  const [particles]           = useState(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: i, delay: i * 0.4,
      x: 5 + Math.random() * 90,
      size: 4 + Math.random() * 6,
      color: i % 3 === 0 ? "rgba(240,165,0,0.5)" : i % 3 === 1 ? "rgba(255,209,102,0.4)" : "rgba(255,255,255,0.15)",
    }))
  );

  useEffect(() => {
    axiosInstance.get("/apis/refferal/my")
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const copyLink = () => {
    if (!referralLink) return;
    navigator.clipboard.writeText(referralLink).catch(() => {
      const el = document.createElement("textarea");
      el.value = referralLink;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    });
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const shareLink = () => {
    if (navigator.share && referralLink) {
      navigator.share({ title: "Join PayStar", text: "Use my referral link to sign up on PayStar and we both earn! 🚀", url: referralLink });
    } else copyLink();
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#060810", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
        style={{ width: 40, height: 40, borderRadius: "50%", border: "3px solid rgba(240,165,0,0.2)", borderTop: "3px solid #F0A500" }}
      />
    </div>
  );

  const stats        = data?.stats || {};
  const referrals    = data?.referrals || [];
  const transactions = data?.transactions || [];

  // ── Resolve referral link — covers all possible API field names
  const referralCode = data?.code || data?.referralCode || data?.referral_code || "";
  const referralLink =
    data?.referralLink ||
    data?.referral_link ||
    data?.link ||
    data?.url ||
    (referralCode ? `https://paystar.com.ng/signup?ref=${referralCode}` : "");

  return (
    <div style={{ minHeight: "100vh", background: "#060810", paddingTop: "5.5rem", paddingBottom: "5rem", fontFamily: "'DM Sans', sans-serif", position: "relative", overflow: "hidden" }}>

      {/* ── Background layers ── */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        {/* Radial glow top */}
        <div style={{ position: "absolute", top: "-10%", left: "50%", transform: "translateX(-50%)", width: "80vw", height: "50vh", background: "radial-gradient(ellipse, rgba(240,165,0,0.06) 0%, transparent 70%)" }} />
        {/* Grid overlay */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.03,
          backgroundImage: "linear-gradient(rgba(240,165,0,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(240,165,0,0.8) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />
        {/* Noise texture */}
        <div style={{ position: "absolute", inset: 0, opacity: 0.025, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px" }} />
      </div>

      {/* ── Floating particles (behind hero card only) ── */}
      <div style={{ position: "absolute", top: "5.5rem", left: 0, right: 0, height: 420, overflow: "hidden", pointerEvents: "none", zIndex: 1 }}>
        {particles.map(p => <Particle key={p.id} {...p} />)}
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "0 1.25rem", position: "relative", zIndex: 2 }}>

        {/* ══════════════════════════════════════════
            HERO SECTION
        ══════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ marginBottom: "2.5rem", textAlign: "center" }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(240,165,0,0.08)",
              border: "1px solid rgba(240,165,0,0.2)",
              borderRadius: 99, padding: "0.35rem 1rem 0.35rem 0.6rem",
              marginBottom: "1.25rem",
            }}
          >
            <span style={{ display: "flex", gap: 2 }}>
              {[0,1,2].map(i => <motion.span key={i} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ delay: i * 0.2, repeat: Infinity, duration: 1.5 }}><IconStar /></motion.span>)}
            </span>
            <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#F0A500", letterSpacing: "0.12em", textTransform: "uppercase" }}>
              Referral Program
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(2.8rem, 8vw, 5.5rem)",
              letterSpacing: "0.04em", lineHeight: 0.95,
              color: "#fff", marginBottom: "1rem",
            }}
          >
            SHARE THE{" "}
            <span style={{
              background: "linear-gradient(135deg, #F0A500 0%, #FFD166 50%, #F0A500 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              backgroundClip: "text", backgroundSize: "200%",
            }}>
              WEALTH
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.6 }}
            style={{ fontSize: "0.95rem", color: "rgba(255,255,255,0.45)", maxWidth: 480, margin: "0 auto 2.5rem", lineHeight: 1.75 }}
          >
            Invite friends to PayStar. Earn{" "}
            <strong style={{ color: "#FFD166" }}>₦200</strong> when they join +{" "}
            <strong style={{ color: "#FFD166" }}>2% commission</strong> on every transaction — forever.
          </motion.p>

          {/* ── REFERRAL LINK CARD ── */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: "relative", overflow: "hidden",
              background: "linear-gradient(135deg, rgba(240,165,0,0.1) 0%, rgba(240,165,0,0.04) 50%, rgba(255,255,255,0.02) 100%)",
              border: "1px solid rgba(240,165,0,0.25)",
              borderRadius: 24, padding: "2rem",
              backdropFilter: "blur(20px)",
            }}
          >
            {/* Shine effect */}
            <div style={{
              position: "absolute", top: 0, left: "-100%", right: 0,
              height: "1px", background: "linear-gradient(90deg, transparent, rgba(240,165,0,0.6), transparent)",
              animation: "shine 3s ease-in-out infinite",
            }} />
            <style>{`
              @keyframes shine { 0%,100%{left:-100%} 50%{left:100%} }
              @keyframes pulse-ring { 0%{transform:scale(1);opacity:0.6} 100%{transform:scale(1.4);opacity:0} }
            `}</style>

            {/* Code badge */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.75rem" }}>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: "0.65rem", fontWeight: 800, color: "rgba(240,165,0,0.6)", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 4 }}>Your Referral Code</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{
                    fontFamily: "'JetBrains Mono', 'Courier New', monospace",
                    fontSize: "1.5rem", fontWeight: 900, color: "#F0A500",
                    letterSpacing: "0.15em",
                  }}>
                    {referralCode || "------"}
                  </span>
                  {/* Live indicator */}
                  <span style={{ position: "relative", display: "inline-flex" }}>
                    <span style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#00E5A0", animation: "pulse-ring 2s cubic-bezier(0.215,0.61,0.355,1) infinite" }} />
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#00E5A0", display: "inline-block", position: "relative" }} />
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.6rem" }}>
                {/* Copy button */}
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={copyLink}
                  style={{
                    display: "flex", alignItems: "center", gap: 7,
                    padding: "0.7rem 1.1rem", borderRadius: 12, cursor: "pointer",
                    background: copied ? "rgba(0,229,160,0.15)" : "rgba(240,165,0,0.15)",
                    border: `1px solid ${copied ? "rgba(0,229,160,0.4)" : "rgba(240,165,0,0.35)"}`,
                    color: copied ? "#00E5A0" : "#F0A500",
                    fontSize: "0.8rem", fontWeight: 700, transition: "all 0.25s",
                    whiteSpace: "nowrap",
                  }}
                >
                  <AnimatePresence mode="wait">
                    {copied
                      ? <motion.span key="c" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} style={{ display: "flex", alignItems: "center", gap: 6 }}><IconCheck /> Copied!</motion.span>
                      : <motion.span key="u" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} style={{ display: "flex", alignItems: "center", gap: 6 }}><IconCopy /> Copy Link</motion.span>
                    }
                  </AnimatePresence>
                </motion.button>

                {/* Share button */}
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={shareLink}
                  style={{
                    display: "flex", alignItems: "center", gap: 7,
                    padding: "0.7rem 1.1rem", borderRadius: 12, cursor: "pointer",
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "rgba(255,255,255,0.6)",
                    fontSize: "0.8rem", fontWeight: 700,
                  }}
                >
                  <IconShare /> Share
                </motion.button>
              </div>
            </div>

            {/* Link display */}
            <div style={{
              background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 12, padding: "0.75rem 1rem",
              fontFamily: "'JetBrains Mono', monospace", fontSize: "0.72rem",
              color: "rgba(255,255,255,0.35)", overflow: "hidden",
              textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: "1.5rem",
            }}>
              {referralLink || "Fetching your referral link..."}
            </div>

            {/* How it works — 3 steps */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
              {[
                { n: "01", title: "Share link", desc: "Send to friends via WhatsApp, Telegram or social", icon: <IconShare /> },
                { n: "02", title: "They join", desc: "Friend signs up and funds their wallet", icon: <IconUsers /> },
                { n: "03", title: "You earn", desc: "₦200 instantly + 2% on every transaction forever", icon: <IconWallet /> },
              ].map((step, i) => (
                <motion.div
                  key={step.n}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1, duration: 0.5 }}
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: 14, padding: "0.9rem",
                    textAlign: "left",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "1rem", color: "rgba(240,165,0,0.5)", lineHeight: 1 }}>{step.n}</span>
                    <span style={{ color: "#F0A500", opacity: 0.7 }}>{step.icon}</span>
                  </div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#fff", marginBottom: 4 }}>{step.title}</div>
                  <div style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.35)", lineHeight: 1.55 }}>{step.desc}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* ══════════════════════════════════════════
            STATS GRID
        ══════════════════════════════════════════ */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.85rem", marginBottom: "2.5rem" }}>
          <StatCard icon={<IconUsers />}  label="Total Referrals"   numericValue={stats.totalReferrals || 0}          isCurrency={false} delay={0.35} />
          <StatCard icon={<IconZap />}    label="Active Referrals"  numericValue={stats.activeReferrals || 0}         isCurrency={false} delay={0.42} />
          <StatCard icon={<IconTrend />}  label="Total Earned"      numericValue={stats.totalEarned || 0}             isCurrency={true}  delay={0.49} />
          <StatCard icon={<IconWallet />} label="Commission Wallet"  numericValue={stats.commissionBalance || 0}      isCurrency={true}  delay={0.56} />
        </div>

        {/* ══════════════════════════════════════════
            TABS
        ══════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={{ marginBottom: "1.25rem" }}
        >
          <div style={{
            display: "inline-flex",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 14, padding: "0.3rem", gap: "0.2rem",
          }}>
            {[
              { key: "referrals", label: "Referrals", count: referrals.length },
              { key: "history",   label: "Commission History", count: transactions.length },
            ].map(({ key, label, count }) => {
              const active = tab === key;
              return (
                <motion.button
                  key={key}
                  onClick={() => setTab(key)}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    padding: "0.55rem 1.1rem", borderRadius: 10, border: "none", cursor: "pointer",
                    fontSize: "0.8rem", fontWeight: 700, transition: "all 0.2s",
                    background: active ? "rgba(240,165,0,0.12)" : "transparent",
                    color: active ? "#F0A500" : "rgba(255,255,255,0.35)",
                    outline: active ? "1px solid rgba(240,165,0,0.2)" : "none",
                    display: "flex", alignItems: "center", gap: 7,
                  }}
                >
                  {label}
                  <span style={{
                    fontSize: "0.65rem", fontWeight: 900,
                    padding: "0.15rem 0.5rem", borderRadius: 99,
                    background: active ? "rgba(240,165,0,0.2)" : "rgba(255,255,255,0.07)",
                    color: active ? "#F0A500" : "rgba(255,255,255,0.3)",
                  }}>
                    {count}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* ══════════════════════════════════════════
            TAB CONTENT
        ══════════════════════════════════════════ */}
        <AnimatePresence mode="wait">

          {/* ── Referrals tab ── */}
          {tab === "referrals" && (
            <motion.div
              key="ref"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.3 }}
            >
              {!referrals.length ? (
                <EmptyState
                  icon={<IconUsers />}
                  title="No referrals yet"
                  sub="Share your link and watch your team grow. Every friend you bring earns you money."
                  cta="Share Your Link"
                  onCta={shareLink}
                />
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  {referrals.map((r: any, i: number) => (
                    <ReferralRow key={r.id} r={r} index={i} />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ── History tab ── */}
          {tab === "history" && (
            <motion.div
              key="hist"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3 }}
            >
              {!transactions.length ? (
                <EmptyState
                  icon={<IconWallet />}
                  title="No commission yet"
                  sub="Commission appears here the moment your referred friends make transactions."
                />
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {transactions.map((t: any, i: number) => (
                    <TransactionRow key={t._id} t={t} index={i} />
                  ))}
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Referral row ─────────────────────────────────────────────
function ReferralRow({ r, index }: any) {
  const [hov, setHov] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      onHoverStart={() => setHov(true)}
      onHoverEnd={() => setHov(false)}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: "0.75rem",
        background: hov ? "rgba(240,165,0,0.04)" : "rgba(255,255,255,0.025)",
        border: `1px solid ${hov ? "rgba(240,165,0,0.2)" : "rgba(255,255,255,0.06)"}`,
        borderRadius: 16, padding: "1rem 1.25rem",
        transition: "all 0.2s",
      }}
    >
      {/* Avatar + name */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
        <div style={{
          width: 42, height: 42, borderRadius: 14, flexShrink: 0,
          background: "linear-gradient(135deg, #F0A500, #FFD166)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 900, fontSize: "1rem", color: "#000",
          boxShadow: "0 4px 12px rgba(240,165,0,0.25)",
        }}>
          {(r.user?.firstName?.[0] || "?").toUpperCase()}
        </div>
        <div>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "#e2e8f0", fontWeight: 700, marginBottom: 2 }}>
            {r.user?.firstName} {r.user?.lastName}
          </p>
          <p style={{ margin: 0, fontSize: "0.7rem", color: "rgba(255,255,255,0.3)" }}>
            {r.user?.email}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", alignItems: "center", gap: "1.75rem", flexWrap: "wrap" }}>
        <div>
          <p style={{ margin: "0 0 2px", fontSize: "0.62rem", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>Commission</p>
          <p style={{ margin: 0, fontSize: "0.92rem", fontWeight: 800, color: "#F0A500" }}>{fmt(r.totalCommissionEarned)}</p>
        </div>
        <div>
          <p style={{ margin: "0 0 2px", fontSize: "0.62rem", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>Joined</p>
          <p style={{ margin: 0, fontSize: "0.8rem", color: "rgba(255,255,255,0.6)" }}>
            {new Date(r.joinedAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
        <StatusPill status={r.status} />
      </div>
    </motion.div>
  );
}

// ── Transaction row ──────────────────────────────────────────
function TransactionRow({ t, index }: any) {
  const isBonus = t.type === "signup_bonus";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: "0.75rem",
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: 14, padding: "0.9rem 1.25rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
        <div style={{
          width: 38, height: 38, borderRadius: 11, flexShrink: 0,
          background: isBonus ? "rgba(240,165,0,0.1)" : "rgba(0,229,160,0.08)",
          border: `1px solid ${isBonus ? "rgba(240,165,0,0.2)" : "rgba(0,229,160,0.15)"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: isBonus ? "#F0A500" : "#00E5A0",
        }}>
          {isBonus ? <IconGift /> : <IconZap />}
        </div>
        <div>
          <p style={{ margin: "0 0 2px", fontSize: "0.85rem", color: "#e2e8f0", fontWeight: 600 }}>{t.description}</p>
          <p style={{ margin: 0, fontSize: "0.7rem", color: "rgba(255,255,255,0.3)" }}>
            from {t.referee?.firstName} {t.referee?.lastName} ·{" "}
            {new Date(t.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}
          </p>
        </div>
      </div>
      <span style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontWeight: 800, color: "#00E5A0", fontSize: "0.95rem",
        background: "rgba(0,229,160,0.08)",
        border: "1px solid rgba(0,229,160,0.15)",
        borderRadius: 8, padding: "0.25rem 0.65rem",
      }}>
        +{fmt(t.amount)}
      </span>
    </motion.div>
  );
}

// ── Empty state ──────────────────────────────────────────────
function EmptyState({ icon, title, sub, cta, onCta }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      style={{
        textAlign: "center", padding: "4rem 2rem",
        background: "rgba(255,255,255,0.02)",
        border: "1px dashed rgba(240,165,0,0.12)",
        borderRadius: 20,
      }}
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{
          width: 64, height: 64, borderRadius: 20,
          background: "rgba(240,165,0,0.07)",
          border: "1px solid rgba(240,165,0,0.12)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 1.25rem", color: "rgba(240,165,0,0.5)",
        }}
      >
        {icon}
      </motion.div>
      <p style={{ margin: "0 0 0.5rem", fontSize: "1rem", fontWeight: 700, color: "#e2e8f0" }}>{title}</p>
      <p style={{ margin: "0 0 1.5rem", fontSize: "0.82rem", color: "rgba(255,255,255,0.3)", maxWidth: 300, marginInline: "auto", lineHeight: 1.6 }}>{sub}</p>
      {cta && (
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={onCta}
          style={{
            padding: "0.7rem 1.5rem", borderRadius: 12,
            background: "rgba(240,165,0,0.12)",
            border: "1px solid rgba(240,165,0,0.25)",
            color: "#F0A500", fontSize: "0.82rem", fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {cta}
        </motion.button>
      )}
    </motion.div>
  );
}
