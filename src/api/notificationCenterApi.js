// src/api/notificationCenterApi.js
//
// Thin wrapper around the Notification Center backend routes. Uses the
// existing axiosInstance (auth header / 401 handling already wired up).

import axiosInstance from "./utilities.jsx";

const BASE = "/api/admin/notifications";

export const listCampaigns = (params = {}) =>
  axiosInstance.get(BASE, { params }).then((r) => r.data);

export const getCampaign = (id) =>
  axiosInstance.get(`${BASE}/${id}`).then((r) => r.data);

export const createCampaign = (payload) =>
  axiosInstance.post(BASE, payload).then((r) => r.data);

export const updateCampaign = (id, payload) =>
  axiosInstance.put(`${BASE}/${id}`, payload).then((r) => r.data);

export const deleteCampaign = (id) =>
  axiosInstance.delete(`${BASE}/${id}`).then((r) => r.data);

export const duplicateCampaign = (id) =>
  axiosInstance.post(`${BASE}/${id}/duplicate`).then((r) => r.data);

export const previewCampaign = (id, draft) =>
  id
    ? axiosInstance.get(`${BASE}/${id}/preview`).then((r) => r.data)
    : axiosInstance.post(`${BASE}/preview`, draft).then((r) => r.data);

export const sendCampaignNow = (id) =>
  axiosInstance.post(`${BASE}/${id}/send`).then((r) => r.data);

export const scheduleCampaign = (id, scheduledAt) =>
  axiosInstance.post(`${BASE}/${id}/schedule`, { scheduledAt }).then((r) => r.data);

export const cancelCampaign = (id) =>
  axiosInstance.post(`${BASE}/${id}/cancel`).then((r) => r.data);

export const toggleRecurrence = (id, enabled) =>
  axiosInstance.patch(`${BASE}/${id}/recurrence`, { enabled }).then((r) => r.data);

// ── User-facing preferences (different base path) ────────────────
export const getMyPreferences = () =>
  axiosInstance.get("/api/preferences").then((r) => r.data);

export const updateMyPreferences = (payload) =>
  axiosInstance.patch("/api/preferences", payload).then((r) => r.data);
