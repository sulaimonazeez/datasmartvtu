// src/realtime/RealtimeProvider.jsx
//
// Mounts ONE realtime connection per authenticated session. Feeds
// balance updates into the existing balanceEvents bus so the dashboard
// and purchase pages need zero changes — they already subscribe to it.

import { useEffect, useRef, useContext } from "react";
import { getRealtimeClient, realtimeEnabled } from "./realtimeClient.js";
import { emitBalanceUpdate } from "../context/balanceEvents.js";
import { getAuthToken } from "../api/utilities.jsx";
import axiosInstance from "../api/utilities.jsx";
import { AuthContext } from "../context/authContext.jsx";

export default function RealtimeProvider({ children }) {
  const { user } = useContext(AuthContext);
  const isAuthenticated = Boolean(user);
  const channelRef = useRef(null);
  const disconnectedRef = useRef(false);

  useEffect(() => {
    if (!realtimeEnabled) return;
    if (!isAuthenticated || !user) return;

    const supabase = getRealtimeClient();
    if (!supabase) return;

    let cancelled = false;

    async function connect() {
      try {
        const token = getAuthToken();
        if (!token) return;

        const res = await axiosInstance.get("/api/realtime/token", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (cancelled) return;

        const { token: realtimeToken, channel: channelName } = res.data;
        if (!realtimeToken || !channelName) return;

        supabase.realtime.setAuth(realtimeToken);

        const channel = supabase
          .channel(channelName)
          .on("broadcast", { event: "balance" }, ({ payload }) => {
            if (payload?.balance !== undefined) {
              emitBalanceUpdate(payload.balance);
            }
          })
          .subscribe((status) => {
            if (status === "SUBSCRIBED") {
              console.log("[REALTIME] connected:", channelName);
              disconnectedRef.current = false;
            } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
              console.error("[REALTIME] connection issue:", status);
            } else if (status === "CLOSED") {
              if (!disconnectedRef.current) {
                disconnectedRef.current = true;
                console.warn("[REALTIME] disconnected — relying on polling until reconnect");
              }
            }
          });

        channelRef.current = channel;
      } catch (err) {
        console.error("[REALTIME] setup_failed", err?.message);
      }
    }

    connect();

    return () => {
      cancelled = true;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.id]);

  return children;
}
