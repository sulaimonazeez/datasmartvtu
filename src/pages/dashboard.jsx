import React, { useEffect, useState, useContext, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, RotateCw } from "lucide-react";
import axiosInstance from "../api/utilities.jsx";
import { AuthContext } from "../context/authContext.jsx";
import { onBalanceUpdate } from "../context/balanceEvents.js";
import SetPinModal from "../components/ui/pinStatus.tsx";
import PinSuccessModal from "../components/ui/pinSuccessfulModal.jsx";
import SEOHead from "../components/ui/seo.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { usePullToRefresh } from "../hooks/usePullToRefresh.js";
import { fetchActiveCampaign } from "../api/giveawayApi.js";
import { SERVICES } from "../components/dashboard/dashboardConstants.jsx";
import HeroHeader from "../components/dashboard/HeroHeader.jsx";
import WalletCard from "../components/dashboard/WalletCard.jsx";
import ServicesGrid from "../components/dashboard/ServicesGrid.jsx";
import ReferralBanner from "../components/dashboard/ReferralBanner.jsx";
import StreakWidget from "../components/dashboard/StreakWidget.jsx";
import TransactionList from "../components/dashboard/TransactionList.jsx";
import { BottomNav } from "../components/dashboard/BottomNav.jsx";
import GiveawayModal from "../components/dashboard/GiveawayModal.jsx";

const Dashboard = () => {
  const { user, sessionVersion } = useContext(AuthContext);
  const navigate = useNavigate();
  const toast    = useToast();

  // ── All financial state starts as null/empty ─────────────────────────────
  // null means "not yet loaded" — WalletCard shows a skeleton for null balance.
  // 0 would be a valid balance, so we can't use 0 as "not loaded".
  const [balance, setBalance]           = useState(null);
  const [commission, setCommission]     = useState(null);
  const [recentTxs, setRecentTxs]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [loadError, setLoadError]       = useState(false);
  const [pinModal, setPinModal]         = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [pinLoading, setPinLoading]     = useState(false);
  const [refCode, setRefCode]           = useState("");
  const [copied, setCopied]             = useState(false);
  const [notifCount, setNotifCount]     = useState(0);
  const [activeCampaign, setActiveCampaign] = useState(null);
  const [streak, setStreak] = useState(null);
  const [balanceVisible, setBalanceVisible] = useState(
    () => JSON.parse(localStorage.getItem("balVis") ?? "true")
  );

  const abortRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("balVis", JSON.stringify(balanceVisible));
  }, [balanceVisible]);

  // ── Reset ALL financial state immediately when session changes ───────────
  // This fires synchronously before the new fetch starts — so there is zero
  // window where User A's data could be visible while User B's data loads.
  const resetState = useCallback(() => {
    setBalance(null);
    setCommission(null);
    setRecentTxs([]);
    setRefCode("");
    setNotifCount(0);
    setActiveCampaign(null);
    setStreak(null);
    setPinModal(false);
    setSuccessModal(false);
    setLoadError(false);
    setLoading(true);
  }, []);

  // ── Main data fetch ───────────────────────────────────────────────────────
  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (!silent) setLoading(true);
    setLoadError(false);

    try {
      const [balR, txR, pinR, profR, notifR, giveawayR, streakR] = await Promise.allSettled([
        axiosInstance.get("/api/balance",                           { signal: controller.signal }),
        axiosInstance.get("/api/transaction",                      { signal: controller.signal }),
        axiosInstance.get("/api/pin/status",                       { signal: controller.signal }),
        axiosInstance.get("/api/profile",                          { signal: controller.signal }),
        axiosInstance.get("/api/notifications?limit=1&unread=true",{ signal: controller.signal }),
        fetchActiveCampaign(),
        axiosInstance.get("/api/streak", { signal: controller.signal }),
      ]);

      if (controller.signal.aborted) return;

      const allFailed = [balR, txR, pinR, profR, notifR].every((r) => r.status === "rejected");
      if (allFailed) { setLoadError(true); return; }

      if (balR.status    === "fulfilled") {
        setBalance(balR.value.data?.balance ?? 0);
        setCommission(balR.value.data?.commission ?? 0);
      }
      if (txR.status     === "fulfilled") setRecentTxs((txR.value.data?.transactions ?? []).slice(0, 4));
      if (pinR.status    === "fulfilled" && pinR.value.data?.status) setPinModal(true);
      if (profR.status   === "fulfilled") setRefCode(profR.value.data?.referralCode ?? "");
      if (notifR.status  === "fulfilled") setNotifCount(notifR.value.data?.unreadCount ?? 0);
      if (giveawayR.status === "fulfilled") setActiveCampaign(giveawayR.value?.campaign || null);
      if (streakR.status   === "fulfilled") setStreak(streakR.value.data ?? null);
    } catch (err) {
      if (!controller.signal.aborted) {
        console.error("Dashboard load failed:", err);
        setLoadError(true);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  // ── Re-fetch whenever session changes (new login) ─────────────────────────
  // sessionVersion increments on every login/restore. Using it as a dep
  // ensures loadDashboard re-runs for each new authenticated session,
  // even if the Dashboard component never unmounted (SPA navigation).
  useEffect(() => {
    if (!user) return; // not logged in — nothing to fetch
    resetState();      // wipe stale data synchronously first
    loadDashboard();   // then fetch fresh data for this user
    return () => abortRef.current?.abort();
  }, [sessionVersion, user?.id ?? user?._id]); // re-run on session change OR user switch

  // ── Subscribe to real-time balance updates (purchases, wallet credits) ────
  useEffect(() => {
    // Only update balance if it's for THIS user's session
    const unsub = onBalanceUpdate((nb) => {
      if (nb !== undefined && nb !== null) setBalance(nb);
    });
    return unsub; // always clean up — prevents cross-user updates
  }, [sessionVersion]); // re-subscribe on new session

  const { pullDistance, refreshing, handlers } = usePullToRefresh(
    () => loadDashboard({ silent: true })
  );

  const handlePinSubmit = async (pin) => {
    setPinLoading(true);
    try {
      const res = await axiosInstance.post("/api/pin/set-up", { pin });
      if (res.status === 200 || res.status === 201) {
        setPinModal(false);
        setSuccessModal(true);
      }
    } catch (err) {
      toast.error("PIN setup failed", err?.response?.data?.message || "Please try again.");
    } finally {
      setPinLoading(false);
    }
  };

  const copyRefCode = useCallback(() => {
    if (!refCode) return;
    navigator.clipboard.writeText(`https://datasmart.com.ng/accounts/create?ref=${refCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }, [refCode]);

  const firstName = loading ? "…" : (user?.firstName || user?.firstname || "User");

  return (
    <>
      <SEOHead title="Dashboard — DataSmart" />

      <div {...handlers} style={{ background: "var(--bg)" }}>
        {/* Pull-to-refresh indicator */}
        <div style={{
          height: pullDistance,
          display: "flex", alignItems: "center", justifyContent: "center",
          overflow: "hidden",
          transition: refreshing ? "none" : "height 0.2s ease",
        }}>
          {(pullDistance > 0 || refreshing) && (
            <RotateCw size={18} style={{
              color: "var(--primary)",
              animation: refreshing ? "ps-spin 0.6s linear infinite" : "none",
              transform: refreshing ? "none" : `rotate(${pullDistance * 3}deg)`,
            }} />
          )}
        </div>

        <HeroHeader
          firstName={firstName}
          notifCount={notifCount}
          onAvatarClick={() => navigate("/profile")}
          onBellClick={() => navigate("/notifications")}
        />

        <div style={{
          position: "relative", zIndex: 2, marginTop: "-3rem",
          padding: "0 1.25rem", maxWidth: 480,
          marginLeft: "auto", marginRight: "auto",
        }}>
          <WalletCard
            balance={balance}
            commission={commission}
            loading={loading}
            balanceVisible={balanceVisible}
            onToggleVisible={() => setBalanceVisible((v) => !v)}
            onAddMoney={() => navigate("/account/generate")}
            onHistory={() => navigate("/history")}
          />
        </div>
      </div>


      <div style={{ maxWidth: 480, margin: "0 auto", padding: "0 1.25rem" }}>
        {loadError && (
          <div role="alert" style={{
            marginTop: "1.5rem",
            background: "var(--error-bg, #FEF2F2)",
            border: "1px solid #FECACA",
            borderRadius: "var(--r-lg)",
            padding: "0.9rem 1rem",
            display: "flex", alignItems: "center", gap: "0.75rem",
          }}>
            <AlertTriangle size={18} style={{ color: "var(--error)", flexShrink: 0 }} />
            <p style={{ fontSize: "0.8rem", color: "var(--text2)", flex: 1 }}>
              Couldn't load your latest data. It may be out of date.
            </p>
            <button
              onClick={() => loadDashboard()}
              style={{
                background: "none", border: "1px solid var(--error)",
                color: "var(--error)", borderRadius: "var(--r-sm)",
                padding: "0.4rem 0.75rem", fontSize: "0.78rem", fontWeight: 600,
                cursor: "pointer", flexShrink: 0,
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !loadError && recentTxs.length === 0 && (
          <div style={{
            margin: "2rem 0", padding: "2rem 1.5rem",
            textAlign: "center", background: "var(--bg2)",
            border: "1px dashed var(--border)", borderRadius: "var(--r-lg)",
          }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>💳</div>
            <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "var(--text)", marginBottom: "0.35rem" }}>
              No transactions yet
            </p>
            <p style={{ fontSize: "0.82rem", color: "var(--text3)", lineHeight: 1.5 }}>
              Fund your wallet and make your first purchase to get started.
            </p>
          </div>
        )}

        <ServicesGrid services={SERVICES} />

        <StreakWidget streak={streak} />

        {/* Active Giveaway Banner */}
        {!loading && activeCampaign && (
          <div
            onClick={() => navigate("/giveaway")}
            style={{
              marginTop: "1.25rem",
              background: "linear-gradient(135deg, var(--primary) 0%, #C2410C 100%)",
              borderRadius: "var(--r-xl)",
              padding: "1rem 1.25rem",
              cursor: "pointer",
              display: "flex", alignItems: "center", gap: "0.875rem",
              boxShadow: "0 4px 20px var(--primary-glow)",
              position: "relative", overflow: "hidden",
            }}
          >
            <div style={{
              position: "absolute", top: -20, right: -20,
              width: 100, height: 100, borderRadius: "50%",
              background: "rgba(255,255,255,0.07)",
            }} />
            <div style={{
              width: 44, height: 44, borderRadius: "var(--r)",
              background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, fontSize: "1.4rem",
            }}>
              🎁
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.15rem" }}>
                <span style={{
                  fontSize: "0.62rem", fontWeight: 800, color: "#fff",
                  background: "rgba(255,255,255,0.25)", borderRadius: 100,
                  padding: "0.1rem 0.45rem", textTransform: "uppercase", letterSpacing: "0.06em",
                }}>
                  🔴 Live
                </span>
              </div>
              <p style={{
                fontFamily: "var(--font-display)", fontWeight: 800,
                fontSize: "0.95rem", color: "#fff",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {activeCampaign.title}
              </p>
              <p style={{ fontSize: "0.74rem", color: "rgba(255,255,255,0.8)", marginTop: "0.1rem" }}>
                {Math.max((activeCampaign.total_winners || 0) - (activeCampaign.claimed_count || 0), 0).toLocaleString()} slots left — tap to claim
              </p>
            </div>
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              background: "rgba(255,255,255,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <span style={{ color: "#fff", fontSize: "0.9rem" }}>›</span>
            </div>
          </div>
        )}

        <ReferralBanner refCode={refCode} copied={copied} onCopy={copyRefCode} />
        <TransactionList
          loading={loading}
          transactions={recentTxs}
          onRowClick={() => navigate("/history")}
        />
      </div>

      <BottomNav active="home" />

      {pinModal && <SetPinModal onClose={() => setPinModal(false)} onSubmit={handlePinSubmit} loading={pinLoading} />}
      <PinSuccessModal open={successModal} onClose={() => setSuccessModal(false)} />
      {!loading && <GiveawayModal campaign={activeCampaign} alreadyClaimed={false} />}

      <style>{`
        @keyframes ps-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
};

export default Dashboard;
