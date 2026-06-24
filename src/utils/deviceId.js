// src/utils/deviceId.js
//
// Generates a stable, browser-persistent device identifier.
//
// Strategy:
//   1. Try to read an existing UUID from localStorage (survives page reloads,
//      tab closes, and most navigations).
//   2. If absent (first visit, cleared storage), generate a new UUID and store it.
//   3. Mix in a hash of the user-agent string so that the same physical device
//      with different browsers produces different IDs (raising the bar for
//      abuse via browser-switching).
//
// Limitations (intentionally accepted):
//   - Clearing localStorage / using private/incognito mode creates a new ID.
//   - Does NOT try to fingerprint canvas/WebGL — that's overkill for this use
//     case and creates legal/privacy concerns.
//   - The device_id is NOT a cryptographic secret. It's a deterrent, not a lock.
//     The real guarantee comes from the server-side unique indexes on
//     (user_id, campaign_id), (phone_number, campaign_id), and
//     (device_id, campaign_id) in MongoDB.
//
// This is the right balance for a fintech giveaway: meaningfully harder to
// abuse than "one account per user" alone, without being so invasive that it
// raises privacy red flags.

const STORAGE_KEY = "ps_device_id";

function hashString(str) {
  // djb2 — fast, simple, good enough for a non-security hash
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  // Convert to unsigned 32-bit hex
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function generateDeviceId() {
  const uuid =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random()
          .toString(36)
          .slice(2)}`;

  const uaHash = hashString(navigator.userAgent || "unknown");
  return `${uuid}-${uaHash}`;
}

export function getDeviceId() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored.length >= 20) return stored;

    const fresh = generateDeviceId();
    localStorage.setItem(STORAGE_KEY, fresh);
    return fresh;
  } catch {
    // localStorage blocked (e.g. some privacy extensions) — fall back to a
    // session-scoped ID. Not ideal, but better than crashing.
    return generateDeviceId();
  }
}
