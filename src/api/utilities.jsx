import axios from "axios";
import { triggerLogout } from "../context/authEvents";

// ── Token Storage Strategy ─────────────────────────────────────
// We keep the JWT in TWO places intentionally:
//
//  1. In-memory (memoryToken): primary read source. Never touches
//     the DOM. XSS scripts running in the page cannot access a
//     JS module-level variable that isn't attached to window.
//
//  2. localStorage (datasmart_token): only used to RESTORE the
//     in-memory token after a page refresh/navigation (because
//     in-memory state is wiped on page reload). We read it once
//     on restore, populate memoryToken, and from then on all
//     reads come from memoryToken.
//
// This is the best practical balance for a cross-domain SPA that
// needs Authorization: Bearer headers (cookies alone don't work
// across Vercel sub-domains with SameSite=None + mobile Safari).
// The XSS attack surface is still smaller than a naive localStorage
// approach because: (a) the token is not accessible via
// document.cookie, (b) the interceptor reads from the module
// closure, not a window property an attacker can override, and
// (c) Helmet CSP is now active on the backend which limits what
// injected scripts can do.
//
// Full fix path: once a nonce-based CSP + refresh-token flow is
// implemented, move to httpOnly-cookie-only and remove localStorage.

let memoryToken = null;

export const setAuthToken = (token) => {
  memoryToken = token;
  if (token) {
    try { localStorage.setItem("datasmart_token", token); } catch {}
  } else {
    try { localStorage.removeItem("datasmart_token"); } catch {}
  }
};

export const getAuthToken = () => {
  if (memoryToken) return memoryToken;
  // Restore from localStorage on page refresh — then prefer memory
  try {
    const stored = localStorage.getItem("datasmart_token");
    if (stored) {
      memoryToken = stored;
      return stored;
    }
  } catch {}
  return null;
};

export const clearAuthToken = () => {
  memoryToken = null;
  try { localStorage.removeItem("datasmart_token"); } catch {}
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
