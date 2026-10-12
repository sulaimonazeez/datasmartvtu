import { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import { setLogoutHandler } from "./authEvents";
import { setAuthToken, clearAuthToken, getAuthToken } from "../api/utilities";
import { clearBalanceListeners } from "./balanceEvents";

export const AuthContext = createContext();
const API_BASE_URL = import.meta.env.VITE_API_URL;

const USER_STORAGE_KEYS = ["datasmart_token", "datasmart-sync-queue"];

function clearAllUserStorage() {
  USER_STORAGE_KEYS.forEach((k) => {
    try { localStorage.removeItem(k); } catch {}
    try { sessionStorage.removeItem(k); } catch {}
  });
  try { sessionStorage.clear(); } catch {}
}

export const AuthProvider = ({ children }) => {
  const [user, setUser]                     = useState(null);
  const [loading, setLoading]               = useState(true);
  const [sessionVersion, setSessionVersion] = useState(0);

  useEffect(() => {
    const restore = async () => {
      const token = getAuthToken();
      if (!token) { setLoading(false); return; }
      try {
        const res = await axios.get(`${API_BASE_URL}/api/check`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        if (res.data?.user) {
          setUser(res.data.user);
          setSessionVersion((v) => v + 1);
        } else {
          clearAuthToken();
        }
      } catch {
        clearAuthToken();
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const login = useCallback((userData, token) => {
    clearAllUserStorage();
    clearBalanceListeners();
    if (token) setAuthToken(token);
    setUser(userData);
    setSessionVersion((v) => v + 1);
  }, []);

  const logout = useCallback(async () => {
    const token = getAuthToken();
    setUser(null);
    setSessionVersion((v) => v + 1);
    clearBalanceListeners();
    clearAllUserStorage();
    clearAuthToken();

    // Purge the service worker API cache immediately so no stale per-user
    // data (balance, profile, etc.) can be served to the next user.
    // Belt-and-suspenders: CACHEABLE_API_PATTERNS is now empty so nothing
    // new gets cached, but this also clears entries from any older SW version
    // still installed in users' browsers.
    try {
      if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: "CLEAR_API_CACHE" });
      }
    } catch {}

    try {
      await axios.post(
        `${API_BASE_URL}/api/logout`,
        {},
        { headers: token ? { Authorization: `Bearer ${token}` } : {}, withCredentials: true }
      );
    } catch {}
    window.location.href = "/login";
  }, []);

  useEffect(() => {
    setLogoutHandler(logout);
  }, [logout]);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAuthenticated: !!user,
      login,
      logout,
      sessionVersion,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
