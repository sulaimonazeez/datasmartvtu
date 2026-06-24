// src/api/giveawayApi.js
//
// All giveaway-related API calls go here.
// Uses the same axiosInstance (with auth interceptors) as the rest of the app.

import axiosInstance from "./utilities.jsx";

/**
 * Fetch the currently active campaign.
 * No auth required — works for logged-out visitors too.
 */
export const fetchActiveCampaign = () =>
  axiosInstance.get("/api/giveaway/active").then((r) => r.data);

/**
 * Claim the active campaign.
 * Requires auth. Sends the browser-generated device_id.
 */
export const claimCampaign = (deviceId) =>
  axiosInstance
    .post("/api/giveaway/claim", { device_id: deviceId })
    .then((r) => r.data);

/**
 * Fetch the authenticated user's claim history.
 */
export const fetchClaimHistory = () =>
  axiosInstance.get("/api/giveaway/history").then((r) => r.data);

// ── Admin API calls ────────────────────────────────────────────────────────

export const adminCreateCampaign = (payload) =>
  axiosInstance.post("/api/giveaway/admin/campaign", payload).then((r) => r.data);

export const adminListCampaigns = (page = 1) =>
  axiosInstance.get(`/api/giveaway/admin/campaigns?page=${page}`).then((r) => r.data);

export const adminDeactivateCampaign = (id) =>
  axiosInstance.patch(`/api/giveaway/admin/campaign/${id}/deactivate`).then((r) => r.data);

export const adminGetAnalytics = (id) =>
  axiosInstance.get(`/api/giveaway/admin/campaign/${id}/analytics`).then((r) => r.data);
