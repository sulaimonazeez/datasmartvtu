import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { saveSession, loadSession, clearSession, getMe } from "../api/resellerApi.js";

const Ctx = createContext(null);

export function ResellerAuthProvider({ children }) {
  const [reseller, setReseller] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const session = loadSession();

        if (!session?.token) {
          if (mounted) setLoading(false);
          return;
        }

        const res = await getMe();

        if (!mounted) return;

        if (res?.data?.reseller) {
          setReseller(res.data.reseller);
          setToken(session.token);
          saveSession({ ...session, reseller: res.data.reseller });
        } else {
          clearSession();
          setReseller(null);
          setToken(null);
        }
      } catch (err) {
        console.error("💥 Auth Provider Error:", err);
        clearSession();
        setReseller(null);
        setToken(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback((resellerData, tok) => {
    const session = { reseller: resellerData, token: tok };
    saveSession(session);
    setReseller(resellerData);
    setToken(tok);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setReseller(null);
    setToken(null);
  }, []);

  const refreshReseller = useCallback(async () => {
    try {
      const res = await getMe();
      if (res?.data?.reseller) {
        const session = loadSession();
        saveSession({ ...session, reseller: res.data.reseller });
        setReseller(res.data.reseller);
      }
    } catch (err) {
      console.error("Refresh failed:", err);
    }
  }, []);

  return (
    <Ctx.Provider value={{
      reseller,
      token,
      loading,
      isAuthenticated: !!reseller,
      login,
      logout,
      refreshReseller
    }}>
      {children}
    </Ctx.Provider>
  );
}

export const useResellerAuth = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useResellerAuth must be inside ResellerAuthProvider");
  return ctx;
};