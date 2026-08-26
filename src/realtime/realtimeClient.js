// src/realtime/realtimeClient.js
//
// Lazily-created Supabase client used ONLY for Realtime Broadcast.
// No Supabase Auth, no Postgres queries from the frontend — just the
// transport for balance/transaction/notification events.
//
// The anon key alone grants no access to private channels; per-user
// authorization comes from calling supabase.realtime.setAuth(token)
// with the short-lived JWT minted by GET /api/realtime/token.

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.TOKEN_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.TOKEN_SUPABASE_ANON_KEY;
const REALTIME_ENABLED = import.meta.env.TOKEN_REALTIME_ENABLED === "true";

export const realtimeEnabled = Boolean(
  REALTIME_ENABLED && SUPABASE_URL && SUPABASE_ANON_KEY
);

let client = null;

export function getRealtimeClient() {
  if (!realtimeEnabled) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });
  }
  return client;
}
