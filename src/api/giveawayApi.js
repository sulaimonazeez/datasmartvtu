// src/api/giveawayApi.js
//
// All giveaway-related API calls.
// Uses the same axiosInstance (with auth interceptors) as the rest of the app.

import axiosInstance from "./utilities.jsx";

// ── Public / user ─────────────────────────────────────────────────────────

/** Fetch the currently active campaign. No auth required. */
export const fetchActiveCampaign = () =>
  axiosInstance.get("/api/giveaway/active").then((r) => r.data);

/**
 * Claim the active campaign.
 * Requires auth. Payload varies by reward type:
 *   WALLET_CREDIT: { device_id }
 *   AIRTIME:       { device_id, phone_number, network }
 *   DATA:          { device_id, phone_number, network }
 */
export const claimCampaign = (payload) =>
  axiosInstance.post("/api/giveaway/claim", payload).then((r) => r.data);

/** Fetch the authenticated user's claim history. */
export const fetchClaimHistory = () =>
  axiosInstance.get("/api/giveaway/history").then((r) => r.data);

// ── Admin ─────────────────────────────────────────────────────────────────

export const adminCreateCampaign = (payload) =>
  axiosInstance.post("/api/giveaway/admin/campaign", payload).then((r) => r.data);

export const adminEditCampaign = (id, payload) =>
  axiosInstance.patch(`/api/giveaway/admin/campaign/${id}`, payload).then((r) => r.data);

export const adminListCampaigns = (page = 1) =>
  axiosInstance.get(`/api/giveaway/admin/campaigns?page=${page}`).then((r) => r.data);

export const adminActivateCampaign = (id) =>
  axiosInstance.patch(`/api/giveaway/admin/campaign/${id}/activate`).then((r) => r.data);

export const adminDeactivateCampaign = (id) =>
  axiosInstance.patch(`/api/giveaway/admin/campaign/${id}/deactivate`).then((r) => r.data);

export const adminGetAnalytics = (id) =>
  axiosInstance.get(`/api/giveaway/admin/campaign/${id}/analytics`).then((r) => r.data);
