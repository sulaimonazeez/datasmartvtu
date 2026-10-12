// ═══════════════════════════════════════════════════════════
// DataSmart Reseller — API Client
// Auth: email/password (JWT stored in httpOnly cookie + localStorage)
// API calls: HMAC-signed for reseller's own app integrations
// All functions return { data, error } — never throws
// ═══════════════════════════════════════════════════════════

const BASE = import.meta.env.VITE_API_URL || "";

// ── Session storage (JWT + reseller info) ────────────────────
const SESSION_KEY = "ps_reseller_session";

export function saveSession(data) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch {}
}

export function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
}

// ── JWT authenticated fetch (for dashboard API calls) ────────
async function authFetch(path, options = {}) {
  const session = loadSession();

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (session?.token) {
    headers["Authorization"] = `Bearer ${session.token}`;
  }

  try {
    const res = await fetch(`${BASE}${path}`, {
      ...options,
      headers,
      credentials: "include"
    });

    const json = await res.json().catch(() => ({}));

    if (res.ok) {
      return { data: json, error: null };
    }

    if (res.status === 401) {
      clearSession();
      window.location.href = "/reseller/dashboard";
      return { data: null, error: "Session expired.", status: 401 };
    }

    return {
      data: null,
      error: json.message || `Error ${res.status}`,
      status: res.status
    };
  } catch (err) {
    return {
      data: null,
      error: "Network error. Check your connection."
    };
  }
}

// ── HMAC signing (for API integration — used in developer docs) ──
async function sha256hex(msg) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(msg)
  );

  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmacSha256(key, msg) {
  const k = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const s = await crypto.subtle.sign(
    "HMAC",
    k,
    new TextEncoder().encode(msg)
  );

  return Array.from(new Uint8Array(s))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

async function buildSignedHeaders(apiKey, apiSecret, body = {}) {
  const ts = Math.floor(Date.now() / 1000).toString();
  const bh = await sha256hex(JSON.stringify(body));
  const pl = `${apiKey}:${ts}:${bh}`;
  const sh = await sha256hex(apiSecret);
  const sig = await hmacSha256(sh, pl);

  return {
    "Content-Type": "application/json",
    "x-api-key": apiKey,
    "x-timestamp": ts,
    "x-datasmart-signature": sig
  };
}

// ── UUID ─────────────────────────────────────────────────────
export const uuid =
  () =>
    crypto.randomUUID?.() ||
    "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });

// ── HMAC API fetch (for developer integration use) ───────────
async function apiFetch(path, options = {}, retries = 2) {
  const session = loadSession();

  if (!session?.apiKey) {
    return {
      data: null,
      error: "No API credentials found. Generate them from your dashboard."
    };
  }

  const body = options.body ? JSON.parse(options.body) : undefined;

  const headers = await buildSignedHeaders(
    session.apiKey,
    session.apiSecret,
    body || {}
  );

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(`${BASE}${path}`, {
        ...options,
        headers
      });

      const json = await res.json().catch(() => ({}));

      if (res.ok) return { data: json, error: null };

      if ([401, 402, 403, 404, 409].includes(res.status)) {
        return {
          data: null,
          error: json.message || `Error ${res.status}`,
          status: res.status
        };
      }

      if (res.status === 429) {
        return { data: null, error: "Rate limit exceeded.", status: 429 };
      }

      if (attempt === retries) {
        return {
          data: null,
          error: json.message || `Server error (${res.status})`
        };
      }

      await new Promise(r =>
        setTimeout(r, 300 * Math.pow(2, attempt))
      );
    } catch (err) {
      if (attempt === retries) {
        return {
          data: null,
          error:
            err.message === "Failed to fetch"
              ? "Network error."
              : err.message
        };
      }

      await new Promise(r =>
        setTimeout(r, 300 * Math.pow(2, attempt))
      );
    }
  }
}

// ══════════════════════════════════════════════════════════════
// AUTH ENDPOINTS (email/password)
// ══════════════════════════════════════════════════════════════

export async function resellerRegister(payload) {
  return authFetch("/api/reseller/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function resellerLogin(email, password) {
  return authFetch("/api/reseller/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export async function resellerLogout() {
  await authFetch("/api/reseller/auth/logout", {
    method: "POST"
  });

  clearSession();
  return { data: null, error: null };
}

export async function resellerForgotPassword(email) {
  return authFetch("/api/reseller/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email })
  });
}

export async function resellerResetPassword(email, otp, newPassword) {
  return authFetch("/api/reseller/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ email, otp, newPassword })
  });
}

export async function getMe() {
  return authFetch("/api/reseller/auth/me");
}

export async function getApiKeys() {
  return authFetch("/api/reseller/auth/keys");
}

export async function rotateApiKey() {
  return authFetch("/api/reseller/auth/rotate-key", {
    method: "POST"
  });
}

// ══════════════════════════════════════════════════════════════
// DASHBOARD ENDPOINTS
// ══════════════════════════════════════════════════════════════

export const fetchDashboard = () =>
  authFetch("/api/reseller/dash/dashboard");

export const fetchBalance = () =>
  authFetch("/api/reseller/dash/balance");

export const fetchTransactions = (params = {}) =>
  authFetch(
    `/api/reseller/dash/transactions${
      Object.keys(params).length
        ? "?" + new URLSearchParams(params)
        : ""
    }`
  );

export const fetchPlans = (type, network) =>
  authFetch(
    `/api/reseller/dash/plans?${new URLSearchParams({
      type,
      ...(network ? { network } : {})
    })}`
  );

export const updatePricing = (rules) =>
  authFetch("/api/reseller/dash/pricing", {
    method: "PUT",
    body: JSON.stringify({ rules })
  });

// ══════════════════════════════════════════════════════════════
// TRANSACTION ENDPOINTS
// ══════════════════════════════════════════════════════════════

export const buyData = (payload) =>
  authFetch("/api/reseller/dash/data", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      idempotencyKey: payload.idempotencyKey || uuid()
    })
  });

export const buyAirtime = (payload) =>
  authFetch("/api/reseller/dash/airtime", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      idempotencyKey: payload.idempotencyKey || uuid()
    })
  });

export const buyCable = (payload) =>
  authFetch("/api/reseller/dash/cable", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      idempotencyKey: payload.idempotencyKey || uuid()
    })
  });