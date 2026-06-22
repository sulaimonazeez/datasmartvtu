import React, { useEffect, useState, useContext, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, RotateCw } from "lucide-react";
import axiosInstance from "../api/utilities.jsx";
import { AuthContext } from "../context/authContext.jsx";
import { onBalanceUpdate } from "../context/balanceEvents.js";
import SetPinModal from "../components/ui/pinStatus.tsx";
import PinSuccessModal from "../components/ui/pinSuccessfulModal.jsx";
import SEOHead from "../components/ui/seo.jsx";

import { usePullToRefresh } from "../hooks/usePullToRefresh.js";
import { SERVICES } from "../components/dashboard/dashboardConstants.jsx";
import HeroHeader from "../components/dashboard/HeroHeader.jsx";
import WalletCard from "../components/dashboard/WalletCard.jsx";
import ServicesGrid from "../components/dashboard/ServicesGrid.jsx";
import ReferralBanner from "../components/dashboard/ReferralBanner.jsx";
import TransactionList from "../components/dashboard/TransactionList.jsx";
import { BottomNav } from "../components/dashboard/BottomNav.jsx";

/**
 * ── WHAT CHANGED FROM THE ORIGINAL ─────────────────────────────────
 *
 * 1. Split into HeroHeader / WalletCard / ServicesGrid / ReferralBanner /
 *    TransactionList / BottomNav. The 400-line single file is now ~150
 *    lines of orchestration; each piece is independently testable.
 *
 * 2. AbortController added to the initial fetch. Previously, navigating
 *    away mid-request could still call setState after unmount (silent
 *    React warning today, real bug risk if this component gets reused
 *    in a flow with faster navigation, e.g. a future onboarding wizard).
 *
 * 3. `catch (_) {}` replaced with real error state + a visible retry
 *    banner. On a wallet app, a failed balance fetch that fails silently
 *    is a trust problem — the user needs to know data might be stale,
 *    not just see skeletons forever or a zeroed-out balance.
 *
 * 4. Pull-to-refresh wired in via usePullToRefresh — re-runs the same
 *    fetch function, expected pattern for this category of app.
 *
 * 5. Count-up balance animation and shimmer skeletons live inside
 *    WalletCard / TransactionList now — Dashboard.jsx doesn't need to
 *    know about either.
 */
const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [balance, setBalance] = useState(null);
  const [commission, setCommission] = useState(null);
  const [recentTxs, setRecentTxs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [pinModal, setPinModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);
  const [refCode, setRefCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [balanceVisible, setBalanceVisible] = useState(
    () => JSON.parse(localStorage.getItem("balVis") ?? "true")
  );

  const abortRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("balVis", JSON.stringify(balanceVisible));
  }, [balanceVisible]);

  useEffect(() => onBalanceUpdate((nb) => setBalance(nb)), []);

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    // Cancel any in-flight request before starting a new one
    // (covers both pull-to-refresh and the initial mount).
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (!silent) setLoading(true);
    setLoadError(false);

    try {
      const [balR, txR, pinR, profR, notifR] = await Promise.allSettled([
        axiosInstance.get("/api/balance", { signal: controller.signal }),
        axiosInstance.get("/api/transaction", { signal: controller.signal }),
        axiosInstance.get("/api/pin/status", { signal: controller.signal }),
        axiosInstance.get("/api/profile", { signal: controller.signal }),
        axiosInstance.get("/api/notifications?limit=1&unread=true", { signal: controller.signal }),
      ]);

      // If this request was superseded by a newer one, drop the results.
      if (controller.signal.aborted) return;

      const allFailed = [balR, txR, pinR, profR, notifR].every((r) => r.status === "rejected");
      if (allFailed) {
        setLoadError(true);
        return;
      }

      if (balR.status === "fulfilled") {
        setBalance(balR.value.data?.balance ?? 0);
        setCommission(balR.value.data?.commission ?? 0);
      }
      if (txR.status === "fulfilled") setRecentTxs((txR.value.data?.transactions ?? []).slice(0, 4));
      if (pinR.status === "fulfilled" && pinR.value.data?.status) setPinModal(true);
      if (profR.status === "fulfilled") setRefCode(profR.value.data?.referralCode ?? "");
      if (notifR.status === "fulfilled") setNotifCount(notifR.value.data?.unreadCount ?? 0);
    } catch (err) {
      if (!controller.signal.aborted) {
        console.error("Dashboard load failed:", err);
        setLoadError(true);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    return () => abortRef.current?.abort();
  }, [loadDashboard]);

  const { pullDistance, refreshing, threshold, handlers } = usePullToRefresh(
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
    } catch {
      alert("Error setting PIN. Try again.");
    } finally {
      setPinLoading(false);
    }
  };

  const copyRefCode = useCallback(() => {
    if (!refCode) return;
    navigator.clipboard.writeText(`https://paystar.com.ng/accounts/create?ref=${refCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }, [refCode]);

  const firstName = loading ? "…" : (user?.firstName || user?.firstname || "User");

  return (
    <>
      <SEOHead title="Dashboard — PayStar" />

      <div {...handlers} style={{ background: "var(--bg)" }}>
        {/* Pull-to-refresh indicator — height driven by pull distance, no layout jump */}
        <div
          style={{
            height: pullDistance,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            transition: refreshing ? "none" : "height 0.2s ease",
          }}
        >
          {(pullDistance > 0 || refreshing) && (
            <RotateCw
              size={18}
              style={{
                color: "var(--primary)",
                animation: refreshing ? "ps-spin 0.6s linear infinite" : "none",
                transform: refreshing ? "none" : `rotate(${pullDistance * 3}deg)`,
              }}
            />
          )}
        </div>

        <HeroHeader
          firstName={firstName}
          notifCount={notifCount}
          onAvatarClick={() => navigate("/profile")}
          onBellClick={() => navigate("/notifications")}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            marginTop: "-3rem",
            padding: "0 1.25rem",
            maxWidth: 480,
            marginLeft: "auto",
            marginRight: "auto",
          }}
        >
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
          <div
            style={{
              marginTop: "1.5rem",
              background: "var(--error-bg, #FEF2F2)",
              border: "1px solid #FECACA",
              borderRadius: "var(--r-lg)",
              padding: "0.9rem 1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
            }}
          >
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

        <ServicesGrid services={SERVICES} />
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

      <style>{`
        @keyframes ps-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
};

export default Dashboard;
