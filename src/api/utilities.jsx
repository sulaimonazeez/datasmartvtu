import axios from "axios";
import { triggerLogout } from "../context/authEvents";

// Token stored in memory (survives page within session, not cross-tab)
// Also persisted to localStorage for page refresh
let memoryToken = null;

export const setAuthToken = (token) => {
  memoryToken = token;
  if (token) {
    localStorage.setItem("paystar_token", token);
  } else {
    localStorage.removeItem("paystar_token");
  }
};

export const getAuthToken = () => {
  if (memoryToken) return memoryToken;
  // Try to restore from localStorage on page refresh
  const stored = localStorage.getItem("paystar_token");
  if (stored) {
    memoryToken = stored;
    return stored;
  }
  return null;
};

export const clearAuthToken = () => {
  memoryToken = null;
  localStorage.removeItem("paystar_token");
};

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor — attach token as Authorization header on every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Endpoints where a 401 must NEVER trigger an automatic logout — these are
// purchase/transaction calls, and a failed transaction is not the same
// thing as an expired session. The backend's transaction engine no longer
// returns 401 for business failures (only the auth middleware does, for a
// genuinely missing/invalid token), but this list is a deliberate second
// line of defense: even if a future bug or a different code path ever
// returns 401 from one of these routes, it still won't wrongly log the
// user out mid-purchase.
const NEVER_LOGOUT_ON_401 = [
  "/check", "/login", "/logout",
  "/airtime/purchase", "/data/purchase", "/cable/subscribe",
  "/verify/pin", "/auto-purchase",
];

// Response interceptor — handle 401 (session expired)
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || "";
      const isExempt = NEVER_LOGOUT_ON_401.some((path) => url.includes(path));
      if (!isExempt) {
        console.warn("Session expired — logging out");
        clearAuthToken();
        try {
          await axios.post(
            `${import.meta.env.VITE_API_URL}/api/logout`,
            {},
            { withCredentials: true }
          );
        } catch {}
        triggerLogout();
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
