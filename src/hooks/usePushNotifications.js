// src/hooks/usePushNotifications.js
//
// Reusable hook that manages the full push notification lifecycle:
//   1. Check current browser permission status
//   2. Request permission + subscribe with VAPID key
//   3. Save subscription to backend (POST /api/push/subscribe)
//   4. Unsubscribe (browser + backend)
//
// Used by:
//   - NotificationPrompt (auto-prompt after 60s)
//   - NotificationPreferences page (toggle switch in Settings)
//   - Any future location that needs push state

import { useState, useEffect, useCallback } from "react";
import { usePWA } from "../context/PWAContext.jsx";
import axiosInstance from "../api/utilities.jsx";

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;

export function usePushNotifications() {
  const { push } = usePWA();
  const { permission, requestPermission, subscribe, unsubscribe, subscription } = push;

  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  // Derived state
  const isSupported  = "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
  const isGranted    = permission === "granted";
  const isDenied     = permission === "denied";
  const isSubscribed = isGranted && !!subscription;

  // ── Enable push ──────────────────────────────────────────────────────────

  const enablePush = useCallback(async () => {
    setError(null);

    if (!isSupported) {
      setError("Push notifications are not supported in this browser.");
      return { success: false };
    }

    if (!VAPID_PUBLIC_KEY) {
      console.error("[PUSH] VITE_VAPID_PUBLIC_KEY is not set.");
      setError("Push is not configured. Please contact support.");
      return { success: false };
    }

    setLoading(true);
    try {
      // 1. Request browser permission
      const result = await requestPermission();
      if (result !== "granted") {
        setError(
          result === "denied"
            ? "You blocked notifications. Enable them in your browser settings."
            : "Notification permission was not granted."
        );
        return { success: false };
      }

      // 2. Subscribe with VAPID key
      const sub = await subscribe(VAPID_PUBLIC_KEY);
      if (!sub) {
        setError("Failed to create push subscription. Please try again.");
        return { success: false };
      }

      // 3. Save to backend
      await axiosInstance.post("/api/push/subscribe", sub.toJSON());

      return { success: true };
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Failed to enable push notifications.";
      setError(msg);
      console.error("[PUSH] enablePush error:", err);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, [isSupported, requestPermission, subscribe]);

  // ── Disable push ─────────────────────────────────────────────────────────

  const disablePush = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      // 1. Get current subscription endpoint before unsubscribing
      const currentSub = subscription;
      const endpoint   = currentSub?.endpoint;

      // 2. Unsubscribe in browser
      await unsubscribe();

      // 3. Notify backend to mark it inactive
      if (endpoint) {
        await axiosInstance.post("/api/push/unsubscribe", { endpoint }).catch((e) => {
          // Non-fatal — subscription was already removed in browser
          console.warn("[PUSH] Failed to notify backend of unsubscribe:", e.message);
        });
      }

      return { success: true };
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Failed to disable push notifications.";
      setError(msg);
      console.error("[PUSH] disablePush error:", err);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, [subscription, unsubscribe]);

  return {
    // State
    isSupported,
    isGranted,
    isDenied,
    isSubscribed,
    permission,
    loading,
    error,
    // Actions
    enablePush,
    disablePush,
  };
}
